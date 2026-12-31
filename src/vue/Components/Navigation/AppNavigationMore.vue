<!--
  - @copyright 2024 Passwords App
  -
  - @author Marius David Wieschollek
  - @license AGPL-3.0
  -
  - This file is part of the Passwords App
  - created by Marius David Wieschollek.
  -->

<template>
    <div class="app-navigation-entry-more" :class="{'large-gap': !hasDonate}">
        <NcButton
                :aria-label="t('Settings')"
                :title="t('Settings')"
                :to="{ name: 'Settings'}">
            <template #icon>
                <cog-outline-icon :size="20"/>
            </template>
        </NcButton>
        <NcButton
                :aria-label="t('Trash')"
                :title="t('Trash')"
                :to="{ name: 'Trash'}"
                data-pw-drop-type="trash" icon="icon-delete">
            <template #icon>
                <delete-outline-icon :size="20"/>
            </template>
        </NcButton>
        <NcButton
                :aria-label="t('Backup and Restore')"
                :title="t('Backup and Restore')"
                :to="{ name: 'Backup'}">
            <template #icon>
                <archive-outline-icon :size="20"/>
            </template>
        </NcButton>
        <NcButton
                :aria-label="t('Apps and Extensions')"
                :title="t('Apps and Extensions')"
                :to="{ name: 'Apps and Extensions'}">
            <template #icon>
                <puzzle-outline-icon :size="20"/>
            </template>
        </NcButton>
        <NcButton
                :aria-label="t('Handbook')"
                :title="t('Handbook')"
                :to="{ name: 'Help'}">
            <template #icon>
                <help-circle-outline-icon :size="20"/>
            </template>
        </NcButton>
        <NcButton
                :aria-label="t('Donate')"
                :title="t('Donate')"
                :href="donateURL"
                target="_blank"
                rel="noreferrer noopener"
                v-if="hasDonate"
        >
            <template #icon>
                <cash-multiple-icon :size="20"/>
            </template>
        </NcButton>
    </div>
</template>

<script>
    import ArchiveOutlineIcon from '@icon/ArchiveOutline';
    import CogOutlineIcon from '@icon/CogOutline';
    import HelpCircleOutlineIcon from '@icon/HelpCircleOutline';
    import PuzzleOutlineIcon from '@icon/PuzzleOutline';
    import CashMultipleIcon from '@icon/CashMultiple';
    import DeleteOutlineIcon from '@icon/DeleteOutline';
    import NcButton from '@nc/NcButton';
    import DeferredActivationService from '@js/Services/DeferredActivationService.js';

    export default {
        components: {CashMultipleIcon, PuzzleOutlineIcon, ArchiveOutlineIcon, CogOutlineIcon, HelpCircleOutlineIcon, DeleteOutlineIcon, NcButton},
        data() {
            return {
                donateURL: 'https://github.com/marius-wieschollek/passwords/blob/master/Donate.md',
                hasDonate: DeferredActivationService.check('donate-button', true, true)
            };
        }
    };
</script>

<style lang="scss">
.app-navigation-entry-more {
    display         : flex;
    padding         : .5rem .5rem;
    gap             : .25rem;
    justify-content : center;

    .button-vue--vue-secondary {
        background-color : rgba(0, 0, 0, 0);
        opacity          : 0.5;

        &.active {
            background-color : var(--color-primary-element-light);
            opacity          : 1;
        }

        &:hover,
        &:focus,
        &:active {
            opacity : 1;
        }
    }

    &.large-gap {
        gap : .75rem;
    }
}
</style>