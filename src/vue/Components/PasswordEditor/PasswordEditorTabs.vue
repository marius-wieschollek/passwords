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
    <nc-radio-group class="passwords-editor-tabs" v-bind="{modelValue: tab}" v-on:update:modelValue="$emit('update:tab', $event)" hide-label>
        <nc-radio-group-button :label="t('PasswordsEditorTabGeneral')" value="general">
            <template #icon>
                <account-key-outline-icon :size="20"/>
            </template>
        </nc-radio-group-button>
        <nc-radio-group-button :label="t('PasswordsEditorTabNotes')" value="notes">
            <template #icon>
                <text-icon :size="20"/>
            </template>
        </nc-radio-group-button>
        <nc-radio-group-button :label="t('PasswordsEditorTabAdvanced')" value="advanced">
            <template #icon>
                <tune-variant-icon :size="20"/>
            </template>
        </nc-radio-group-button>
    </nc-radio-group>
</template>

<script>
    import NcRadioGroup from '@nc/NcRadioGroup';
    import NcRadioGroupButton from '@nc/NcRadioGroupButton';
    import TextIcon from "@icon/Text";
    import TuneVariantIcon from "@icon/TuneVariant";
    import AccountKeyOutlineIcon from "@icon/AccountKeyOutline";

    export default {
        components: {
            TextIcon,
            TuneVariantIcon,
            AccountKeyOutlineIcon,
            NcRadioGroup,
            NcRadioGroupButton
        },

        emits: ['update:tab'],

        props: {
            tab: {
                type     : String,
                'default': 'general'
            }
        }
    };
</script>

<style scoped lang="scss">
.passwords-editor-tabs {
    background-color : var(--color-main-background);
    position         : sticky;
    top              : 2.55rem;
    padding          : .5rem 5rem;
    z-index          : 1;
}
</style>