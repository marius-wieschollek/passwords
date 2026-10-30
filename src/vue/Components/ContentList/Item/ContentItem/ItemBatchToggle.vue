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
    <nc-checkbox-radio-switch
        v-model="isSelected"
        :loading="batchActionActive"
        :aria-label="t('BatchActionSelectToggleAriaLabel', {item: item.label})"
        data-pw-role="batch-toggle"
    />
</template>

<script>
    import NcCheckboxRadioSwitch from "@nc/NcCheckboxRadioSwitch";
    import BatchActionManager from "@js/Manager/BatchActionManager";

    export default {
        components: {
            NcCheckboxRadioSwitch
        },

        emits: ['update:modelValue'],

        props: {
            item: {
                type: Object
            },
            modelValue: {
                type: Boolean
            }
        },

        data() {
            return {
                isSelected: false
            };
        },

        computed: {
            batchActionSelected() {
                return false;
            },
            batchActionActive() {
                return BatchActionManager.isItemBeingProcessed(this.item);
            }
        },

        methods: {
            toggleSelection(state = null) {}
        },

        watch: {
            isSelected(value) {
                if(this.batchActionSelected !== value) {
                    this.toggleSelection(value);
                }
                this.$emit('update:modelValue', value);
            },
            batchActionSelected(value) {
                if(this.isSelected !== value) {
                    this.isSelected = value;
                }
            }
        }
    };
</script>