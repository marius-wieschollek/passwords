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
    <div class="password-edit-property-text">
        <nc-input-field
                :label="t('Folder')"
                v-model="displayValue"
                type="button"
                @click="selectFolder"
        />
    </div>
</template>

<script>
    import NcInputField from '@nc/NcInputField';
    import FolderManager from "@js/Manager/FolderManager";

    export default {
        components: {
            NcInputField
        },
        emits     : ['update:modelValue'],
        props     : {
            modelValue: [String, Object]
        },
        data() {
            return {
                value: this.modelValue
            };
        },
        computed: {
            displayValue() {
                if(typeof this.value === "string") {
                    return this.value;
                }

                return this.value.label;
            }
        },
        methods : {
            async selectFolder() {
                let result = await FolderManager.selectFolder(this.value?.id ?? this.value);
                if(result) this.value = result;
            }
        },
        watch   : {
            value(value) {
                if(value !== this.modelValue) {
                    this.$emit('update:modelValue', value);
                }
            },
            modelValue(value) {
                this.value = value;
            }
        }
    };
</script>