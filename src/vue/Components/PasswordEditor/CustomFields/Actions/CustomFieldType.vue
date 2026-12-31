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

    <nc-action-input
            v-model="value"
            :input-label="t('CustomFieldTypeLabel')"
            :placeholder="t('CustomFieldTypePlaceholder')"
            :clearable="false"
            :options="options"
            :append-to-body="true"
            :reduce="o => o.id"
            type="multiselect"
            uid="custom-field-type"
    >
        <template #icon>
            <cog-outline-icon :size="20"/>
        </template>
    </nc-action-input>
</template>

<script>
    import NcActionInput from '@nc/NcActionInput';
    import CogOutlineIcon from "@icon/CogOutline";
    import {options} from "@js/Vue/PasswordEditor/Mixins/CustomFieldType";

    export default {
        name      : "NcActionCustomFieldType",
        components: {
            NcActionInput,
            CogOutlineIcon
        },
        emits     : ['update:modelValue'],
        props     : {
            modelValue: String
        },

        data() {
            return {
                value: this.modelValue
            };
        },

        computed: {
            options
        },

        watch: {
            value(value) {
                if(value !== null && value !== this.modelValue) {
                    this.$emit('update:modelValue', value);
                }
            },
            modelValue(value) {
                this.value = value;
            }
        }
    };
</script>

<style lang="scss">
#vs-custom-field-type__listbox {
    z-index : 100001;
}
</style>