<template>
    <dialog-window id="passwords-revision-details">
        <template #title>
            <span>{{ revision.label }}</span>
        </template>
        <template #content>
            <div class="details">
                <detail-field v-for="(field, index) in getFields"
                              :key="index"
                              :label="field.label"
                              :type="field.type"
                              :value="field.value"/>
            </div>
        </template>
        <template #controls>
            <div class="buttons" v-if="canRestore">
                <translate tag="button" type="submit" say="Restore" @click="restoreAction()"/>
            </div>
        </template>
    </dialog-window>
</template>

<script>
    import Translate from '@vc/Translate';
    import SettingsService from '@js/Services/SettingsService';
    import PasswordManager from '@js/Manager/PasswordManager';
    import DetailField from '@vc/Sidebar/PasswordSidebar/Details/DetailField';
    import DialogWindow from "@vue/Dialog/DialogWindow";
    import LocalisationService from "@js/Services/LocalisationService";
    import LoggingService from "@js/Services/LoggingService";

    export default {
        components: {DialogWindow, DetailField, Translate},
        props     : {
            password: {
                type: Object
            },
            revision: {
                type: Object
            }
        },
        computed  : {
            getFields() {
                let fields           = [],
                    customFields     = this.revision.customFields,
                    showHiddenFields = SettingsService.get('client.ui.custom.fields.show.hidden');

                fields.push({label: LocalisationService.translate('Name'), value: this.revision.label});
                fields.push({label: LocalisationService.translate('Id'), value: this.revision.id});
                fields.push({
                                label: LocalisationService.translate('Created on'),
                                value: LocalisationService.formatDateTime(this.revision.created)
                            });

                let favorite = this.revision.favorite ? 'yes':'no';
                fields.push({label: LocalisationService.translate('Favorite'), value: LocalisationService.translate(favorite)});

                if(this.revision.username) {
                    fields.push({
                                    label: LocalisationService.translate('Username'),
                                    value: this.revision.username
                                });
                }
                fields.push({label: LocalisationService.translate('Password'), value: this.revision.password, type: 'secret'});
                if(this.revision.url) {
                    fields.push({
                                    label: LocalisationService.translate('Website'),
                                    value: this.revision.url,
                                    type : 'url'
                                });
                }

                for(let i = 0; i < customFields.length; i++) {
                    if(showHiddenFields || customFields[i].type !== 'data') fields.push(customFields[i]);
                }

                let status = ['secure', 'weak', 'breached', 'unknown'][this.revision.status].capitalize();
                if(this.revision.status === 1) status = `Weak (${this.revision.statusCode.toLowerCase().capitalize()})`;
                if(this.revision.status === 3) status = `Unknown (${this.revision.statusCode.toLowerCase().capitalize()})`;
                fields.push({label: LocalisationService.translate('Status'), value: LocalisationService.translate(status)});

                fields.push({label: LocalisationService.translate('Encryption on server'), value: this.sseTypeLabel});
                let cseType = 'No encryption';
                if(this.revision.cseType === 'CSEv1r1') cseType = 'Encryption with libsodium';
                fields.push({label: LocalisationService.translate('Encryption on client'), value: LocalisationService.translate(cseType)});
                fields.push({label: LocalisationService.translate('Created by'), value: this.getClientLabel(this.revision.client)});

                return fields;
            },
            canRestore() {
                return this.password.revision !== this.revision.id;
            },
            sseTypeLabel() {
                let encryption = 'Encryption'+this.revision.sseType;
                switch(this.revision.sseType) {
                    case 'none':
                        encryption = 'No encryption';
                        break;
                    case 'SSEv1r1':
                        encryption = 'Simple encryption (Gen. 1)';
                        break;
                    case 'SSEv1r2':
                        encryption = 'Simple encryption (Gen. 2)';
                        break;
                    case 'SSEv2r1':
                        encryption = 'Advanced encryption (SSE V2)';
                        break;
                }

                return LocalisationService.translate(encryption)
            },
        },
        methods   : {
            restoreAction() {
                PasswordManager.restoreRevision(this.password, this.revision)
                               .then(() => {this.closeWindow();})
                               .catch(LoggingService.catch);
            },
            getClientLabel(client) {
                if(client.substr(0, 8) === 'CLIENT::') {
                    return LocalisationService.translate(client);
                }

                return client;
            }
        }
    };
</script>

<style lang="scss">
#passwords-revision-details.background .window {
    width      : 100%;
    max-width  : 450px;
    max-height : 88%;
    overflow   : auto;

    .title {
        span {
            white-space   : nowrap;
            display       : block;
            text-overflow : ellipsis;
            overflow      : hidden;
        }
    }

    .content {
        padding : 0.5rem 0;

        .details {
            div {
                font-size     : 1.15em;
                font-style    : italic;
                margin-bottom : 5px;
                color         : var(--color-text-maxcontrast);
                padding       : 0.25rem 0.5rem;

                a,
                span {
                    display    : block;
                    font-style : normal;
                    color      : var(--color-text-maxcontrast);
                    text-align : right;
                    cursor     : text;
                    word-wrap  : break-word;

                    &.secret {
                        cursor : pointer;

                        &.visible {
                            font-family : var(--pw-mono-font-face);
                        }
                    }

                    &.secure {color : var(--color-element-success);}

                    &.weak {color : var(--color-element-warning);}

                    &.breached {color : var(--color-element-error);}
                }

                a {
                    cursor : pointer;

                    &:hover {
                        text-decoration : underline;
                    }
                }

                &:hover {
                    background-color : var(--color-background-dark);
                }
            }
        }
    }

    .controls {
        display          : flex;
        align-items      : end;
        padding          : 0.5rem;
        background-color : var(--color-main-background);
        position         : sticky;
        bottom           : 0;
    }

    @media (max-width : $width-extra-small) {
        max-height : 100%;
    }
}
</style>