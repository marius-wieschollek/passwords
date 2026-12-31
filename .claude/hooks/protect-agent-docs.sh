#!/usr/bin/env bash
#
# Enforces two rules from AGENTS.md against agent file writes:
#
#   Rule zero   AGENTS.md and CLAUDE.md may only be modified when the git signing
#               key configured in this working copy is the key that signed commit
#               81dd558c.
#   Section 1   No agent may create or modify anything under src/ or .patches/, or
#               run rector. Unconditional — there is no key that unlocks these.
#
# PreToolUse hook on Edit|Write|NotebookEdit|Bash. Reads the tool call as JSON on stdin.
# Exit 0 = allow. Exit 2 = block, with the reason on stderr handed to the agent.
#
# Fails closed: if a call cannot be checked, it is blocked. For Bash, the write targets
# are found by shell-write-targets.awk. That is a best-effort check, not a sandbox.
#
set -uo pipefail

GUARDED_COMMIT=81dd558c

# Any exit code other than 0 and 2 would let the call through, so turn it into a block.
trap 'rc=$?; if [ "$rc" -ne 0 ] && [ "$rc" -ne 2 ]; then echo "Blocked: protect-agent-docs.sh failed unexpectedly (exit $rc)." >&2; exit 2; fi' EXIT

cannot_check() {
    echo "Blocked: .claude/hooks/protect-agent-docs.sh cannot check this call against AGENTS.md ($1). Do not work around this — report it to the user." >&2
    exit 2
}

input=$(cat)

command -v jq >/dev/null 2>&1 || cannot_check "jq is not installed; the user needs to install it"
command -v awk >/dev/null 2>&1 || cannot_check "awk is not installed; the user needs to install it"

tool=$(printf '%s' "$input" | jq -er '.tool_name' 2>/dev/null) || cannot_check "unreadable hook input"

repo="${CLAUDE_PROJECT_DIR:-$(git rev-parse --show-toplevel 2>/dev/null)}"
[ -n "$repo" ] || cannot_check "project directory unknown"

# Resolve "..", "." and symlinks so a guarded file cannot be reached by an
# alternate spelling of its path. -m tolerates paths that do not exist yet.
resolve() {
    realpath -m -- "$1" 2>/dev/null || printf '%s\n' "$1"
}
repo=$(resolve "$repo")

block_src() {
    echo "Blocked by section 1 of AGENTS.md: agents may not create or modify anything under src/ or .patches/ (attempted: $1). This is unconditional. There is no diff fallback for these paths — do not hand the user a patch, a full-file listing or copy-paste-ready code for them, and do not reach them by another route. Complete the parts of the task that are allowed and state plainly what was left out and why." >&2
    exit 2
}

require_key() {
    local key fpr
    key=$(git -C "$repo" config --get user.signingkey 2>/dev/null | tr -d ' ' | tr 'a-f' 'A-F')
    fpr=$(git -C "$repo" log -1 --format=%GF "$GUARDED_COMMIT" 2>/dev/null | tr -d ' ' | tr 'a-f' 'A-F')

    if [ -n "$key" ] && [ -n "$fpr" ] && [ "${fpr%"$key"}" != "$fpr" ]; then
        return 0
    fi

    echo "Blocked by rule zero in AGENTS.md: $1 may only be edited when this working copy's git signing key matches the key that signed commit ${GUARDED_COMMIT}. Do not retry — show the user the proposed change as a diff instead." >&2
    exit 2
}

# check_path <absolute path>
check_path() {
    local path
    path=$(resolve "$1")
    case "$path" in
        "$repo/src" | "$repo/src"/* | "$repo/.patches" | "$repo/.patches"/*) block_src "${path#"$repo/"}" ;;
        "$repo/AGENTS.md" | "$repo/CLAUDE.md") require_key "${path##*/}" ;;
    esac
}

# contains_repo <absolute path>: is it the project directory or a parent of it?
contains_repo() {
    local path
    path=$(resolve "$1")
    case "$repo/" in "${path%/}"/*) return 0 ;; esac
    return 1
}

if [ "$tool" != "Bash" ]; then
    path=$(printf '%s' "$input" | jq -er '.tool_input.file_path // .tool_input.notebook_path' 2>/dev/null) \
        || cannot_check "no file path in the $tool call"
    case "$path" in
        /*) ;;
        *) path="$repo/$path" ;;
    esac
    check_path "$path"
    exit 0
fi

command=$(printf '%s' "$input" | jq -er '.tool_input.command' 2>/dev/null) || cannot_check "no command in the Bash call"
cwd=$(printf '%s' "$input" | jq -r '.cwd // empty' 2>/dev/null)
[ -n "$cwd" ] || cwd="$repo"

targets=$(printf '%s\n' "$command" | HOOK_CWD="$cwd" LC_ALL=C awk -f "${BASH_SOURCE[0]%/*}/shell-write-targets.awk") \
    || cannot_check "the shell command could not be parsed"

while IFS=$'\t' read -r kind dir path; do
    [ -n "$kind" ] || continue
    case "$path" in
        /*) ;;
        *) path="$dir/$path" ;;
    esac

    case "$kind" in
        PATCH)
            case "$(resolve "$dir")/" in
                "$repo"/*) block_src "applying a patch, whose targets this hook cannot check; for files outside src/ and .patches/ use the edit tools" ;;
            esac
            continue
            ;;
        RECTOR)
            case "$(resolve "$dir")/" in
                "$repo"/*)
                    echo "Blocked by section 1 of AGENTS.md: rector is CI-only, agents must never run it." >&2
                    exit 2
                    ;;
            esac
            continue
            ;;
        TREE)
            contains_repo "$path" && block_src "the whole project directory, which includes src/"
            ;;
    esac

    check_path "$path"

    # Wildcards: check what they currently match as well.
    case "$path" in
        *[*?[]*)
            while IFS= read -r match; do
                [ -n "$match" ] && check_path "$match"
            done < <(compgen -G "$path" | head -n 200)
            ;;
    esac
done <<< "$targets"

exit 0
