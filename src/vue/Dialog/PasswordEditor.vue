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
    <nc-modal id="passwords-editor-dialog"
              :name="t(title)"
              :size="size"
              :closeOnClickOutside="false"
              v-on:keydown.ctrl.s.prevent.stop="promptSubmit"
              v-on:close="closeWindow"
    >
        <password-editor-actions
                v-model:favorite="password.favorite"
                v-model:size="size"
                v-on:submit="submitAction"
                v-on:restore="password = $event"
                :can-save="saveEnabled"
        />
        <password-editor-tabs v-model:tab="tab"/>
        <div class="passwords-editor-tab-content">
            <password-editor-tab-general v-model="password" ref="general" v-on:validity="setValidity" v-on:submit="promptSubmit" v-show="tab === 'general'"/>
            <password-editor-tab-notes v-model="password" v-show="tab === 'notes'"/>
            <password-editor-tab-advanced v-model="password" v-on:submit="promptSubmit" v-show="tab === 'advanced'"/>
        </div>
        <div class="passwords-editor-buttons">
            <nc-button variant="primary" type="button" wide @click="submitAction" :disabled="!saveEnabled">
                {{ t('Save') }}
            </nc-button>
        </div>
    </nc-modal>
</template>

<script>
    import API from '@js/Helper/api';
    import CustomFieldsDragService from '@js/Vue/PasswordEditor/Services/CustomFieldsDragService';
    import NcModal from '@nc/NcModal';
    import NcButton from '@nc/NcButton';
    import MessageService from "@js/Services/MessageService";
    import UtilityService from "@js/Services/UtilityService";
    import LoggingService from "@js/Services/LoggingService";
    import PasswordEditorTabs from "@vc/PasswordEditor/PasswordEditorTabs.vue";
    import PasswordEditorActions from "@vc/PasswordEditor/PasswordEditorActions.vue";
    import PasswordEditorTabGeneral from "@vc/PasswordEditor/Tabs/PasswordEditorTabGeneral.vue";
    import PasswordEditorTabLoading from "@vc/PasswordEditor/Tabs/PasswordEditorTabLoading.vue";
    import {defineAsyncComponent, markRaw} from "vue";
    import EditHistoryService from "@js/Vue/PasswordEditor/Services/EditHistoryService";
    import DeveloperToolsService from "@js/Services/DeveloperToolsService";
    import ToastService from "@js/Services/ToastService";

    export default {
        components: {
            PasswordEditorTabGeneral,
            'password-editor-tab-notes'   : defineAsyncComponent(
                {
                    loader          : () => import(/* webpackChunkName: "PasswordEditTabNotes" */ '@vc/PasswordEditor/Tabs/PasswordEditorTabNotes.vue'),
                    loadingComponent: PasswordEditorTabLoading,
                    delay           : 0
                }
            ),
            'password-editor-tab-advanced': defineAsyncComponent(
                {
                    loader          : () => import(/* webpackChunkName: "PasswordEditTabAdvanced" */ '@vc/PasswordEditor/Tabs/PasswordEditorTabAdvanced.vue'),
                    loadingComponent: PasswordEditorTabLoading,
                    delay           : 0
                }
            ),
            NcModal,
            NcButton,
            PasswordEditorTabs,
            PasswordEditorActions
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
                historyService = markRaw(new EditHistoryService(this.properties));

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
                        this.password.shared = missingFields.shared ?? false;
                        this.password.shares = missingFields.shares ?? {};
                    } else {
                        let folderId = this.properties.folder.hasOwnProperty('id') ? this.properties.folder.id:this.properties.folder,
                            folder   = await API.showFolder(folderId);
                        this.password.folder = folder;
                        this.password.share = null;
                        this.password.shared = false;
                        this.password.shares = {};
                    }
                    this.historyService.record(this.password, true);
                    this.historyService.clear();
                    this.loading = false;
                } catch(e) {
                    LoggingService.error(e);
                    ToastService.error(e.message);
                }
            },
            promptSubmit() {
                if(!this.canSave()) return;

                MessageService.confirm('PasswordEditorSubmitText', 'PasswordEditorSubmitTitle', true)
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
#passwords-editor-dialog {
    box-sizing : border-box;

    .passwords-editor-tab-content {
        padding : 1rem .5rem 2rem;
    }

    .passwords-editor-buttons {
        padding : .5rem;
    }

}
</style>