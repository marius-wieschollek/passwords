<!--
  - @copyright 2026 Passwords App
  -
  - @author Marius David Wieschollek
  - @license AGPL-3.0
  -
  - This file is part of the Passwords App
  - created by Marius David Wieschollek.
  -->

<template>
    <div class="password-notes-editor-container">
        <nc-note-card type="error" text="You have reached the maximum length of 4096 characters" v-if="isOverMaxlength"/>
        <div ref="editor"></div>
        <div class="status" :class="{error:isOverMaxlength}">{{ statusText }}</div>
    </div>
</template>

<script>
    import {markRaw} from "vue";
    import NcNoteCard from "@nc/NcNoteCard";
    import MilkdownEditor from "@js/Vue/PasswordEditor/Components/MilkdownEditor";

    const MaxNotesLength = 4096;

    export default {
        components: {NcNoteCard},

        emits: ['update:modelValue'],

        props: {
            modelValue: String
        },

        data() {
            return {
                editor: markRaw(new MilkdownEditor()),
                value : this.modelValue
            };
        },

        mounted() {
            this.createEditor();
        },

        beforeUnmount() {
            this.editor.destroy();
        },

        computed: {
            statusText() {
                return `${this.value.length}/${MaxNotesLength}`;
            },
            isOverMaxlength() {
                return this.value.length >= MaxNotesLength;
            }
        },

        methods: {
            async createEditor() {
                this.editor.create(
                    this.$refs.editor,
                    this.value,
                    value => {this.value = value;}
                );
            }
        },

        watch: {
            value(value) {
                if(value !== this.modelValue) {
                    if(value.length > MaxNotesLength) {
                        value = value.substring(0, MaxNotesLength - 1);
                        this.editor.setText(value);
                    }

                    this.$emit('update:modelValue', value);
                }
            },
            modelValue(value) {
                if(value !== this.value) {
                    this.value = value;
                    this.editor.setText(value);
                }
            }
        }
    };
</script>

<style lang="scss">
@import "@milkdown/crepe/theme/common/style.css";

.password-notes-editor-container {
    .milkdown {
        --crepe-color-background         : var(--color-main-background);
        --crepe-color-on-background      : var(--color-main-text);
        --crepe-color-surface            : var(--color-main-background);
        --crepe-color-surface-low        : var(--color-background-dark);
        --crepe-color-on-surface         : var(--color-main-text);
        --crepe-color-on-surface-variant : var(--color-text-maxcontrast);
        --crepe-color-outline            : var(--color-text-maxcontrast);
        --crepe-color-primary            : var(--color-primary-element);
        --crepe-color-secondary          : var(--color-primary-element-light);
        --crepe-color-on-secondary       : var(--color-primary-element-light-text);
        --crepe-color-inverse            : var(--color-main-text);
        --crepe-color-on-inverse         : var(--color-main-background);
        --crepe-color-inline-code        : var(--color-main-text);
        --crepe-color-error              : var(--color-element-error);
        --crepe-color-hover              : var(--color-background-hover);
        --crepe-color-selected           : var(--color-primary-element-light);
        --crepe-color-inline-area        : var(--color-background-dark);

        --crepe-base-font-size           : var(--default-font-size);
        --crepe-font-title               : var(--font-face);
        --crepe-font-default             : var(--font-face);
        --crepe-font-code                : ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;

        --crepe-shadow-1                 : 0 1px 10px var(--color-box-shadow);
        --crepe-shadow-2                 : 0 2px 16px var(--color-box-shadow);

        .milkdown-code-block {
            --crepe-color-surface     : var(--color-background-dark);
            --crepe-color-surface-low : var(--color-background-darker);
            width                     : auto;

            .search-box .search-input {
                margin     : 0;
                padding    : 0;
                box-shadow : none;
                min-height : 0;
                height     : auto;
            }

            .language-list {
                height : 10rem;
            }
        }

        .milkdown-link-edit > .link-edit > .input-area {
            margin     : 0;
            padding    : 0;
            box-shadow : none;
            min-height : 0;
            height     : auto;
        }

        .milkdown-top-bar {
            border-bottom : none;
            position      : sticky;
            top           : 5.75rem;

            .top-bar-heading-button {
                border-radius : var(--border-radius-element);
            }

            .top-bar-item {
                border-radius : var(--border-radius-element);
                margin        : 5px;
            }
        }

        .cm-content {
            &[contenteditable] {
                padding       : 0;
                border        : none;
                background    : initial;
                border-radius : 0;
            }
        }

        .ProseMirror {
            &[contenteditable] {
                padding    : 1rem;
                width      : auto;
                min-height : 25rem;
            }

            div[contenteditable="false"] {
                margin              : initial;
                margin-inline-start : 0;
                padding             : initial;
                font-size           : inherit;
                border              : none;
                outline             : none;
                border-radius       : 0;
                background-color    : inherit;
                color               : inherit;
                cursor              : default;
                opacity             : 1;
            }

            .milkdown-table-block {
                .handle[data-show="false"] {
                    opacity : 0;
                }

                .line-handle[data-role="y-line-drag-handle"] .add-button {
                    min-height : 0;
                }

                .cell-handle {
                    min-height       : 0;
                    text-align       : center;
                    cursor           : grab;
                    background-color : var(--crepe-color-surface);
                    color            : var(--crepe-color-outline);
                    border-radius    : 100px;

                    &[data-role="row-drag-handle"] {
                        padding : 6px 0;
                    }

                    .milkdown-icon {
                        cursor : grab;
                    }
                }
            }

            .milkdown-image-block {
                width : auto;
            }

            .milkdown-image-block .image-edit .link-importer .placeholder .uploader,
            .milkdown-image-inline .empty-image-inline .link-importer .placeholder .uploader {
                display : none;
            }


            div.prosemirror-virtual-cursor[contenteditable] {
                width            : auto;
                min-height       : 0;
                margin           : 0;
                padding          : 0;
                box-sizing       : content-box;
                font-size        : inherit;
                background-color : transparent;
                border           : none;
                border-left      : 2px solid var(--prosemirror-virtual-cursor-color);
                border-radius    : 0;
                outline          : none;
                cursor           : text;

                &.prosemirror-virtual-cursor-left,
                &.prosemirror-virtual-cursor-right {
                    width         : 1ch;
                    border-bottom : 2px solid var(--prosemirror-virtual-cursor-color);
                }

                &.prosemirror-virtual-cursor-left {
                    border-left  : none;
                    border-right : 2px solid var(--prosemirror-virtual-cursor-color);
                }
            }
        }
    }

    .status {
        text-align : right;

        &.error {
            font-weight : bold;
            color       : var(--color-error-text);
        }
    }
}
</style>