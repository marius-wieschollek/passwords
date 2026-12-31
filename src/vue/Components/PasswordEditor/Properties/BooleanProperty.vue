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
    <nc-checkbox-radio-switch type="switch" :description="description" :disabled="disabled" v-model="value">{{ label }}</nc-checkbox-radio-switch>
</template>

<script>
    import NcCheckboxRadioSwitch from '@nc/NcCheckboxRadioSwitch';

    export default {
        components: {
            NcCheckboxRadioSwitch
        },
        emits     : ['update:modelValue'],
        props     : {
            modelValue : Boolean,
            disabled   : {
                type   : Boolean,
                default: false
            },
            label      : String,
            description: {
                type   : String,
                default: null
            }
        },
        data() {
            return {
                value: this.modelValue
            };
        },
        watch: {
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