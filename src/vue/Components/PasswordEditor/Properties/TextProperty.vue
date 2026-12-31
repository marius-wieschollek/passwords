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
                :label="t(label)"
                :placeholder="t(placeholder)"
                v-model="value"
                minlength="1"
                :maxlength="maxlength"
        >
            <template #icon>
                <slot name="icon"/>
            </template>
        </nc-input-field>
    </div>
</template>

<script>
    import NcInputField from '@nc/NcInputField';

    export default {
        components: {
            NcInputField
        },
        emits     : ['update:modelValue'],
        props     : {
            modelValue : String,
            label      : String,
            placeholder: String,
            maxlength  : {
                type   : [Number, String],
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