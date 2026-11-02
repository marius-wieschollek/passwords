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
                :label="t('PasswordPropertyLabel')"
                :placeholder="t('PasswordPropertyPlaceholder')"
                v-model="value"
                minlength="1"
                :error="isInsecure"
                :success="isSecure"
                :helper-text="helperText"
        />
        <div class="options">
            <nc-button variant="tertiary-no-background">
                <template #icon>
                    <sync-icon :size="20"/>
                </template>
            </nc-button>
            <nc-actions force-menu>
                <nc-action-button>test</nc-action-button>
            </nc-actions>
        </div>
    </div>
</template>

<script>
    import NcButton from '@nc/NcButton';
    import NcActions from '@nc/NcActions';
    import NcInputField from '@nc/NcInputField';
    import NcActionButton from '@nc/NcActionButton';
    import NcPasswordField from '@nc/NcPasswordField';
    import SecurityCheckService from "@js/Services/SecurityCheckService";
    import LoggingService from "@js/Services/LoggingService";
    import LocalisationService from "@js/Services/LocalisationService";
    import SyncIcon from "@icon/Sync";

    export default {
        components: {
            NcButton,
            SyncIcon,
            NcActions,
            NcInputField,
            NcActionButton,
            NcPasswordField
        },
        emits     : ['update:modelValue'],
        props     : {
            modelValue: String
        },
        data() {
            return {
                value  : this.modelValue,
                secure : null,
                timeout: null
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
                return this.secure === false ? LocalisationService.translate('PasswordPropertyBreachedHint'):null;
            }
        },
        methods : {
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
                            this.secure = result === false;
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
                    () => {this.securityCheck();},
                    500
                );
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