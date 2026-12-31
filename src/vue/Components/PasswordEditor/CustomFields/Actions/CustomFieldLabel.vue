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
            :label="t('CustomFieldNameLabel')"
            :placeholder="t('CustomFieldNamePlaceholder')"
            v-model="value"
            minlength="1"
            maxlength="48"
            required
    >
        <template #icon>
            <label-outline-icon :size="20"/>
        </template>
    </nc-action-input>
</template>

<script>
    import NcActionInput from '@nc/NcActionInput';
    import LabelOutlineIcon from "@icon/LabelOutline";

    export default {
        name      : "NcActionCustomFieldLabel",
        components: {
            NcActionInput,
            LabelOutlineIcon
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

        watch: {
            value(value) {
                if(value !== null && value.length > 0 && value !== this.modelValue) {
                    this.$emit('update:modelValue', value);
                }
            },
            modelValue(value) {
                this.value = value;
            }
        }
    };
</script>

<style scoped lang="scss">

</style>