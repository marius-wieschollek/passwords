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
    <div class="password-edit-property-url">
        <nc-input-field
                :label="t('UrlPropertyLabel')"
                :placeholder="t('UrlPropertyPlaceholder')"
                v-model="value"
                type="url"
                pattern="[\w\-+]+:.+"
                minlength="1"
                maxlength="2048"
                v-on:blur="blur"
        >
            <template #icon>
                <web-icon :size="20" />
            </template>
        </nc-input-field>
    </div>
</template>

<script>
    import WebIcon from '@icon/Web';
    import NcInputField from '@nc/NcInputField';

    export default {
        components: {
            WebIcon,
            NcInputField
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
        methods: {
            blur() {
                let regex = /^[\w\-+]+:.+$/;
                if(this.value.trim().length !== 0 && !regex.test(this.value)) {
                    this.value = 'https://' + this.value.trim();
                }
            }
        },
        watch  : {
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

<style scoped lang="scss">
.password-edit-property {
    display : flex;
    gap     : .25rem;

    .options {
        flex-shrink : 0;
        flex-grow   : 0;
        display     : flex;
        align-items : flex-start;
        padding-top : .35rem;
    }
}
</style>