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
    <div class="password-edit-property">
        <nc-password-field
                :label="label"
                :placeholder="t('PasswordPropertyPlaceholder')"
                v-model="value"
                minlength="1"
                :error="isInsecure"
                :success="isSecure"
                :helper-text="helperText"
                v-model:visible="showPassword"
                ref="input"
                v-bind="inputAttributes"
        >
            <template #icon>
                <key-outline-icon :size="20" />
            </template>
        </nc-password-field>
        <div class="options">
            <password-property-actions v-on:generate="setGenerated">
                <template #extra-actions>
                    <slot name="extra-actions"/>
                </template>
            </password-property-actions>
        </div>
    </div>
</template>

<script>
    import KeyOutlineIcon from '@icon/KeyOutline';
    import NcPasswordField from '@nc/NcPasswordField';
    import SecurityCheckService from "@js/Services/SecurityCheckService";
    import LoggingService from "@js/Services/LoggingService";
    import {translate} from "@js/Services/LocalisationService";
    import PasswordPropertyActions from "@vc/PasswordEditor/Properties/Password/PasswordPropertyActions.vue";

    export default {
        components: {
            KeyOutlineIcon,
            NcPasswordField,
            PasswordPropertyActions
        },
        emits     : ['update:modelValue'],
        props     : {
            modelValue     : String,
            label          : {
                type   : String,
                default: () => translate('PasswordPropertyLabel')
            },
            inputAttributes: {
                type   : Object,
                default: () => {return {required: true, maxlength: 256};}
            }
        },
        data() {
            return {
                value       : this.modelValue,
                secure      : null,
                timeout     : null,
                showPassword: false
            };
        },
        mounted() {
            this.securityCheck();
        },
        computed: {
            isInsecure() {
                return this.secure === false;
            },
            isSecure() {
                return this.secure === true;
            },
            helperText() {
                return this.secure === false ? translate('PasswordPropertyBreachedHint'):null;
            }
        },
        methods : {
            focus() {
                this.$refs.input.focus();
            },
            securityCheck() {
                let valueToCheck = this.value;
                if(!valueToCheck || valueToCheck?.length === 0) {
                    this.secure = null;
                    return;
                }

                SecurityCheckService
                    .check(valueToCheck)
                    .then(result => {
                        if(this.value === valueToCheck) {
                            this.secure = result.breached === false;
                        }
                    })
                    .catch(LoggingService.catch);
            },
            scheduleSecurityCheck() {
                this.secure = null;
                if(this.timeout) {
                    clearTimeout(this.timeout);
                }

                this.timeout = setTimeout(
                    () => {
                        this.securityCheck();
                        this.timeout = null;
                    },
                    500
                );
            },
            setGenerated(value) {
                this.secure = true;
                this.showPassword = true;
                this.value = value;
            }
        },
        watch   : {
            value(value) {
                this.scheduleSecurityCheck();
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