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
    <nc-modal id="passwords-edit-dialog" :name="t(title)" :size="size" :closeOnClickOutside="false" v-on:close="closeWindow">
        <password-edit-actions
                v-model:favorite="password.favorite"
                v-model:size="size"
                v-on:submit="submitAction"
                v-on:restore="password = $event"
        />
        <password-edit-tabs v-model:tab="tab"/>

        <div class="passwords-edit-tab-content">
            <password-edit-tab-general v-model="password" v-on:submit="promptSubmit" v-if="tab === 'general'"/>
            <password-edit-tab-notes v-model="password" v-if="tab === 'notes'"/>
            <password-edit-tab-advanced v-model="password" v-if="tab === 'advanced'"/>
        </div>


        <div class="content" v-if="tab === 'old'">
            <form class="password-form"
                  id="password-edit-form"
                  v-on:keydown.enter.prevent="false"
                  v-on:submit.prevent="submitAction()"
                  v-on:keydown.ctrl.s.prevent.stop="submitAction()"
                  ref="form">
                <div class="password-form-fields">
                    <password-field v-model="password.password" :autofocus="true"/>
                    <text-field v-model="password.username" id="username" label="Username" icon="user" maxlength="64"/>
                    <text-field v-model="password.label" id="label" label="Name" icon="book" maxlength="64"/>
                    <url-field v-model="password.url" id="url" label="Website" icon="globe" maxlength="2048"/>
                    <folder-field v-model="password.folder"/>
                    <tags-field v-model="password.tags"/>
                    <checkbox-field v-model="password.hidden"
                                    id="hidden"
                                    label="Hidden password"
                                    checkbox-label="Don't show this password anywhere"
                                    icon="eye-slash"
                                    v-if="showHidden"/>

                    <custom-field v-model="password.customFields[i]" v-on:delete="removeCustomField(i)" v-for="(customField, i) in password.customFields" :key="i"/>
                    <new-custom-field @create="addCustomField" v-if="canAddField"/>
                </div>
                <encryption-options class="encryption-options" :password="password"/>
            </form>
        </div>
        <div class="passwords-edit-buttons">
            <nc-button variant="primary" type="submit" wide>
                {{ t('Save') }}
            </nc-button>
        </div>
    </nc-modal>
</template>

<script>
    import API from '@js/Helper/api';
    import Translate from '@vc/Translate';
    import SettingsService from '@js/Services/SettingsService';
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
            let cseType        = SettingsService.get('user.encryption.cse') === 1 ? 'CSEv1r1':'none',
                password       = Object.assign({cseType, notes: '', favorite: false, customFields: [], tags: [], hidden: false}, this.properties),
                dragService    = markRaw(new CustomFieldsDragService(password)),
                historyService = markRaw(new PasswordEditHistory(password));

            DeveloperToolsService.addComponent('historyService', historyService);
            DeveloperToolsService.addComponent('dragService', dragService);

            return {password, dragService, historyService, size: 'large', tab: 'general'};
        },

        computed: {
            canAddField() {
                return this.password.customFields.length < 20;
            },
            showHidden() {
                return this.properties && this.properties.hidden;
            },
            isFolderHidden() {
                return this.password?.folder?.hidden === true;
            }
        },

        methods: {
            promptSubmit() {
                MessageService.confirm('Submit?', null, true)
                              .then(res => {if(res) this.submit();});
            },
            addCustomField($event) {
                this.password.customFields.push($event);
            },
            removeCustomField(index) {
                this.password.customFields.splice(index, 1);
            },
            async submitAction() {
                if(!this.$refs.form.checkValidity()) {
                    return;
                }

                let password = UtilityService.cloneObject(this.password);
                password = API.flattenPassword(password);
                password = API.validatePassword(password);

                if(
                    password.hidden &&
                    !this.isFolderHidden &&
                    !await MessageService.confirm('PwdSaveHiddenMessage', 'PwdSaveHiddenTitle', true)
                ) {
                    return;
                }

                if(this._success) {
                    try {
                        this._success(password);
                        this.closeWindow(false);
                    } catch(e) {
                        LoggingService.error(e);
                    }
                }
            },
            dragDrop($event) {
                this.dragService.end($event);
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
                    if(typeof password.customFields === 'string') password.customFields = JSON.parse(password.customFields);
                    if(password.customFields === null) password.customFields = [];
                    this.historyService.record(password);
                    this.dragService.setPassword(password);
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