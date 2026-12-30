<!--
  - @copyright 2023 Passwords App
  -
  - @author Marius David Wieschollek
  - @license AGPL-3.0
  -
  - This file is part of the Passwords App
  - created by Marius David Wieschollek.
  -->

<template>
    <nc-modal id="passwords-edit-dialog"
              :name="t(title)"
              :size="size"
              :closeOnClickOutside="false"
              v-on:keydown.ctrl.s.prevent.stop="promptSubmit"
              v-on:close="closeWindow"
    >
        <password-edit-actions
                v-model:favorite="password.favorite"
                v-model:size="size"
                v-on:submit="submitAction"
                v-on:restore="password = $event"
                :can-save="saveEnabled"
        />
        <password-edit-tabs v-model:tab="tab"/>

        <div class="passwords-edit-tab-content">
            <password-edit-tab-general v-model="password" ref="general" v-on:validity="setValidity" v-on:submit="promptSubmit" v-show="tab === 'general'"/>
            <password-edit-tab-notes v-model="password" v-show="tab === 'notes'"/>
            <password-edit-tab-advanced v-model="password" v-show="tab === 'advanced'"/>
        </div>
        <div class="passwords-edit-buttons">
            <nc-button variant="primary" type="button" wide @click="submitAction" :disabled="!saveEnabled">
                {{ t('Save') }}
            </nc-button>
        </div>
    </nc-modal>
</template>

<script>
    import API from '@js/Helper/api';
    import Translate from '@vc/Translate';
    import PasswordField from '@vue/Dialog/CreatePassword/PasswordField';
    import TextField from '@vue/Dialog/CreatePassword/TextField';
    import EncryptionOptions from '@vue/Dialog/CreatePassword/EncryptionOptions';
    import FavoriteField from '@vue/Dialog/CreatePassword/FavoriteField';
    import NewCustomField from '@vue/Dialog/CreatePassword/NewCustomField';
    import CustomField from '@vue/Dialog/CreatePassword/CustomField';
    import UrlField from '@vue/Dialog/CreatePassword/UrlField';
    import CustomFieldsDragService from '@js/PasswordEdit/CustomFieldsDragService';
    import FolderField from '@vue/Dialog/CreatePassword/FolderField';
    import TagsField from '@vue/Dialog/CreatePassword/TagsField';
    import CheckboxField from '@vue/Dialog/CreatePassword/CheckboxField';
    import NcModal from '@nc/NcModal';
    import NcButton from '@nc/NcButton';
    import MessageService from "@js/Services/MessageService";
    import UtilityService from "@js/Services/UtilityService";
    import LoggingService from "@js/Services/LoggingService";
    import PasswordEditTabs from "@vc/PasswordEdit/PasswordEditTabs.vue";
    import PasswordEditActions from "@vc/PasswordEdit/PasswordEditActions.vue";
    import PasswordEditTabGeneral from "@vc/PasswordEdit/Tabs/PasswordEditTabGeneral.vue";
    import PasswordEditTabLoading from "@vc/PasswordEdit/Tabs/PasswordEditTabLoading.vue";
    import {defineAsyncComponent, markRaw} from "vue";
    import PasswordEditHistory from "@js/PasswordEdit/PasswordEditHistory";
    import DeveloperToolsService from "@js/Services/DeveloperToolsService";
    import ToastService from "@js/Services/ToastService";

    export default {
        components: {
            PasswordEditTabGeneral,
            'password-edit-tab-notes'   : defineAsyncComponent(
                {
                    loader          : () => import(/* webpackChunkName: "PasswordEditTabNotes" */ '@vc/PasswordEdit/Tabs/PasswordEditTabNotes.vue'),
                    loadingComponent: PasswordEditTabLoading,
                    delay           : 0
                }
            ),
            'password-edit-tab-advanced': defineAsyncComponent(
                {
                    loader          : () => import(/* webpackChunkName: "PasswordEditTabAdvanced" */ '@vc/PasswordEdit/Tabs/PasswordEditTabAdvanced.vue'),
                    loadingComponent: PasswordEditTabLoading,
                    delay           : 0
                }
            ),
            CheckboxField,
            TagsField,
            FolderField,
            UrlField,
            CustomField,
            NewCustomField,
            FavoriteField,
            EncryptionOptions,
            TextField,
            PasswordField,
            Translate,
            NcModal,
            NcButton,
            PasswordEditTabs,
            PasswordEditActions
        },

        emits: ['close'],

        provide() {
            return {
                dragService   : this.dragService,
                historyService: this.historyService
            };
        },

        props: {
            title     : {
                type     : String,
                'default': 'Create password'
            },
            properties: {
                type: Object
            },
            _success  : {
                type: Function
            },
            _fail     : {
                type   : Function,
                default: null
            }
        },

        data() {
            let dragService    = markRaw(new CustomFieldsDragService()),
                historyService = markRaw(new PasswordEditHistory(this.properties));

            DeveloperToolsService.addComponent('historyService', historyService);
            DeveloperToolsService.addComponent('dragService', dragService);

            return {password: this.properties, dragService, historyService, size: 'large', tab: 'general', valid: false, saving: false, loading: true};
        },

        mounted() {
            this.loadMissingFields();
        },

        computed: {
            saveEnabled() {
                return this.valid && !this.saving && !this.loading;
            }
        },

        methods: {
            setValidity(data) {
                this.valid = data;
            },
            canSave() {
                return !this.saving && !this.loading && this.valid && this.$refs.general.reportValidity();
            },
            async loadMissingFields() {
                try {
                    if(this.properties.id) {
                        let missingFields = await API.showPassword(this.properties.id, 'shares+folder+tag-ids');
                        this.password.tags = missingFields.tags ?? [];
                        this.password.folder = missingFields.folder;
                        this.password.share = missingFields.share ?? null;
                        this.password.shares = missingFields.shares ?? [];
                    } else {
                        let folderId = this.properties.folder.hasOwnProperty('id') ? this.properties.folder.id:this.properties.folder;
                        this.password.folder = await API.showFolder(folderId);
                        this.password.share = null;
                        this.password.shares = [];
                    }
                    this.loading = false;
                } catch(e) {
                    LoggingService.error(e);
                    ToastService.error(e.message);
                }
            },
            promptSubmit() {
                if(!this.canSave()) return;

                MessageService.confirm('PasswordEditSubmitText', 'PasswordEditSubmitTitle', true)
                              .then(res => {if(res) this.submitAction();});
            },
            async submitAction() {
                if(!this.canSave()) return;
                this.saving = true;

                try {
                    let password = API.validatePassword(API.flattenPassword(UtilityService.cloneObject(this.password)), true);

                    if(password.hidden && this.password?.folder?.hidden === false &&
                       !await MessageService.confirm('PwdSaveHiddenMessage', 'PwdSaveHiddenTitle', true)
                    ) {
                        this.saving = false;
                        return;
                    }

                    if(password.tags.length === 0) password.tags = [''];

                    await this._success(password);
                    this.closeWindow(false);
                } catch(e) {
                    LoggingService.error(e);
                    ToastService.error('Saving password failed');
                }
                this.saving = false;
            },
            closeWindow(fail = true) {
                if(fail && this._fail) {
                    this._fail();
                }
                this.$emit('close');
            }
        },

        watch: {
            password: {
                deep: true,
                handler(password) {
                    this.historyService.record(password);
                }
            }
        }
    };
</script>

<style lang="scss">
#passwords-edit-dialog {
    box-sizing : border-box;

    .passwords-edit-tab-content {
        padding : 1rem .5rem 2rem;
    }

    .passwords-edit-buttons {
        padding : .5rem;
    }

    .content {
        margin    : 1rem .5rem .5rem;
        flex-grow : 1;

        .password-form {
            display        : flex;
            flex-direction : column;
            overflow-x     : auto;
            height         : 100%;

            .password-form-fields {
                display               : grid;
                grid-template-columns : 1fr 1fr;
                grid-column-gap       : 2rem;
                grid-row-gap          : 1rem;
                margin-bottom         : 2rem;

                @media all and (max-width : $width-small) {
                    grid-template-columns : 1fr;
                }
            }

            .encryption-options {
                display : none;
            }
        }

        @media (max-width : $width-extra-small) {
            .password-form {
                .encryption-options {
                    display     : flex;
                    align-items : center;
                    margin-top  : .5rem;

                    label {
                        flex-grow : 1;
                    }
                }
            }
        }
    }

}
</style>