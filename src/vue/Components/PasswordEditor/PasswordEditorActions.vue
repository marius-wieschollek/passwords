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
    <div class="passwords-editor-actions">
        <nc-button variant="tertiary" :ariaLabel="t('Save')" :title="t('Save')" @click="$emit('submit')" :disabled="!canSave">
            <template #icon>
                <content-save-outline-icon :size="20"/>
            </template>
        </nc-button>
        <history-action v-on:restore="$emit('restore', $event)"/>
        <nc-button variant="tertiary" :ariaLabel="favoriteLabel" :title="favoriteLabel" @click="toggleFavorite">
            <template #icon>
                <star-icon :size="20" fill-color="var(--color-element-warning)" v-if="favorite"/>
                <star-outline-icon :size="20" v-else/>
            </template>
        </nc-button>
        <nc-button variant="tertiary" :ariaLabel="t('PasswordEditorActionExpand')" :title="t('PasswordEditorActionExpand')" @click="changeSize">
            <template #icon>
                <arrow-expand-icon :size="20" v-if="size !== 'full'"/>
                <arrow-collapse-icon :size="20" v-else/>
            </template>
        </nc-button>
    </div>
</template>

<script>
    import NcButton from '@nc/NcButton';
    import HistoryAction from '@vc/PasswordEditor/Actions/HistoryAction';
    import ArrowExpandIcon from '@icon/ArrowExpand';
    import ArrowCollapseIcon from '@icon/ArrowCollapse';
    import StarIcon from "@icon/Star";
    import StarOutlineIcon from "@icon/StarOutline";
    import ContentSaveOutlineIcon from "@icon/ContentSaveOutline";
    import {translate} from "@js/Services/LocalisationService";

    export default {
        components: {
            NcButton,
            StarIcon,
            HistoryAction,
            StarOutlineIcon,
            ArrowExpandIcon,
            ArrowCollapseIcon,
            ContentSaveOutlineIcon
        },

        emits: ['update:favorite', 'update:size', 'submit', 'restore'],

        props: {
            favorite: {
                type     : Boolean,
                'default': false
            },
            size    : {
                type     : String,
                'default': 'large'
            },
            canSave : Boolean
        },

        computed: {
            favoriteLabel() {
                return this.favorite ? translate('BatchActionRemoveFavorites'):translate('BatchActionAddFavorites');
            }
        },

        methods: {
            toggleFavorite() {
                this.$emit('update:favorite', !this.favorite);
            },
            changeSize() {
                this.$emit('update:size', this.size === 'large' ? 'full':'large');
            }
        }
    };
</script>

<style scoped lang="scss">
.passwords-editor-actions {
    background-color : var(--color-main-background);
    justify-content  : end;
    padding-top      : 4px;
    padding-right    : 2.5rem;
    position         : sticky;
    display          : flex;
    top              : 0;
    z-index          : 1;
}
</style>