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
    <nc-modal
            class="pw-batch-share-dialog"
            ref="window"
            size="normal"
            :inlineActions="0"
            v-on:close="close"
            :container="container"
            :name="t('BatchActionShareDialogTitle')">
        <template #default>
            <div class="pw-batch-share">
                <nc-note-card type="warning" :text="t('BatchActionShareDialogPasswordsOnlyWarning')" v-if="passwordsOnlyWarning"/>
                <nc-note-card type="warning" :text="t('BatchActionShareDialogCseDisableWarning')" v-if="cseDisableWarning"/>
                <nc-note-card type="info" :text="t('ShareGroupShareWarning')" v-if="groupShareWarning"/>

                <div class="select-users">
                    <nc-select-users :input-label="t('BatchActionShareSelectUsersLabel')"
                                     :multiple="true"
                                     :options="availableUsers"
                                     :placeholder="t('BatchActionShareSelectUsersPlaceholder')"
                                     v-model="selectedUsers"
                                     @search="fetchShareSuggestions"
                                     :disabled="initializing"
                                     class="wide"
                                     keep-open
                    />
                </div>

                <share-options-form :with-delete="true" :disabled="!hasUsersSelected" v-on:options="setOptions"/>

                <div class="buttons">
                    <nc-button @click="submit" variant="primary" :disabled="!hasUsersSelected">
                        {{ t(options.action !== 'delete' ? 'BatchActionShareSubmit':'BatchActionShareSubmitRevoke') }}
                    </nc-button>
                </div>
            </div>
        </template>
    </nc-modal>
</template>

<script>
    import NcModal from '@nc/NcModal';
    import NcButton from '@nc/NcButton';
    import NcNoteCard from '@nc/NcNoteCard';
    import NcSelectUsers from '@nc/NcSelectUsers';
    import API from "@js/Helper/api";
    import LoggingService from "@js/Services/LoggingService";
    import LocalisationService from "@js/Services/LocalisationService";
    import ShareOptionsForm from "@vc/Sharing/ShareOptionsForm.vue";

    export default {
        components: {
            ShareOptionsForm,
            NcSelectUsers,
            NcNoteCard,
            NcButton,
            NcModal,
        },
        emits: ['configuring', 'close'],
        props     : {
            resolve             : Function,
            passwordsOnlyWarning: Boolean,
            cseDisableWarning   : Boolean,
            container   : {
                type: Object,
                default: null
            }
        },
        data() {
            return {
                selectedUsers : null,
                availableUsers: [],
                options       : {action: 'create'},
                initializing  : true
            };
        },
        mounted() {
            this.fetchShareSuggestions('')
                .catch(LoggingService.catch);
        },
        computed: {
            hasUsersSelected() {
                return this.selectedUsers !== null && (!Array.isArray(this.selectedUsers) || this.selectedUsers.length > 0);
            },
            groupShareWarning() {
                return this.selectedUsers && this.selectedUsers.some(item => item.isNoUser);
            }
        },
        methods : {
            async fetchShareSuggestions(query) {
                let matches      = await API.findShareRecipients(query, 25),
                    groupSubname = LocalisationService.translate('BatchShareSubnameGroup'),
                    users        = [];

                for(let match of matches) {
                    if(this.selectedUsers !== null && this.selectedUsers.indexOf(match) !== -1) {
                        continue;
                    }

                    users.push(
                        {
                            id         : match.id,
                            displayName: match.name,
                            isNoUser   : match.type === 'group',
                            subname    : match.type === 'group' ? groupSubname:match.context
                        });
                }

                this.availableUsers = users;
                this.initializing = false;
            },
            setOptions(d) {
                this.options = d;

                this.$emit('configuring', true);
            },
            close() {
                this.resolve(null);
                this.$emit('close');
            },
            submit() {
                let shareSettings = this.options;
                shareSettings.recipients = this.selectedUsers;

                this.resolve(shareSettings);
                this.$emit('close');
            }
        }
    };
</script>

<style lang="scss">
.pw-batch-share-dialog {
    .pw-batch-share {
        overflow-x    : hidden;
        border-radius : var(--border-radius-container);
        padding       : 1rem;

        .select-users {
            display       : flex;
            margin-bottom : 2rem;

            .wide {
                width : 100%;
            }
        }

        .buttons {
            margin-top      : 2rem;
            display         : flex;
            justify-content : end;
        }
    }

    .button-vue.modal-container__close {
        z-index : 1;
    }
}
</style>