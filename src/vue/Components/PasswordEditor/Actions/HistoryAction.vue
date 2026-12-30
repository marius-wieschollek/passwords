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
    <nc-actions force-menu :aria-label="t('PasswordsEditHistory')" :disabled="historyEntries.length <= 0">
        <template #icon>
            <history-icon :size="20"/>
        </template>
        <nc-action-button
                :name="formatRelativeTime(historyEntry.time)"
                :key="historyEntry.id" v-for="historyEntry in historyEntries"
                :disabled="historyEntry.id === current"
                @click="restoreRevision(historyEntry)"
        >
            <template #icon>
                <history-icon :size="20"/>
            </template>
            {{ changesText(historyEntry) }}
        </nc-action-button>
    </nc-actions>
</template>

<script>
    import NcActions from '@nc/NcActions';
    import NcActionButton from '@nc/NcActionButton';
    import NcDateTime from '@nc/NcDateTime';
    import HistoryIcon from "@icon/History.vue";
    import {formatRelativeTime} from "@nextcloud/l10n";
    import LocalisationService from "@js/Services/LocalisationService";
    import MessageService from "@js/Services/MessageService";

    export default {
        components: {
            NcActions,
            NcDateTime,
            HistoryIcon,
            NcActionButton
        },
        emits     : ['restore'],
        inject    : ['historyService'],
        computed  : {
            historyEntries() {
                return [...this.historyService.history.values()].reverse();
            },
            current() {
                return this.historyEntries[0].id;
            }
        },
        methods   : {
            formatRelativeTime,
            changesText(historyEntry) {
                if(historyEntry.changes.length === 0) {
                    return LocalisationService.translate('HistoryActionChangedNothing');
                }

                let fields = historyEntry.changes.map(text => text.capitalize()).join(', '),
                    text   = historyEntry.restored ? 'HistoryActionRestored':'HistoryActionChanged';
                return LocalisationService.translate(text, {fields});
            },
            restoreRevision(historyEntry) {
                MessageService.confirm(
                    ['HistoryActionRestoreConfirm', {time: LocalisationService.formatDateTime(historyEntry.time)}]
                ).then(() => {
                    let revision = this.historyService.rollback(historyEntry.id);
                    if(revision) {
                        this.$emit('restore', revision);
                    }
                });
            }
        }
    };
</script>

<style scoped lang="scss">

</style>