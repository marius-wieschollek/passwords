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
    <nc-app-sidebar
            :name="sidebar.title"
            :subtitle="subtitle"
            :subtitleTooltip="subtitleTooltip"
            :compact="compact"
            :active="activeTab"
            v-on:close="close()"
            class="passwords-sidebar-password"
            v-on:opened="opened"
            v-on:closed="closed"
    >
        <template #secondary-actions>
            <nc-action-button close-after-click @click="actions.edit()" class="passwords-password-edit" v-if="isEditable">
                <template #icon>
                    <pencil-outline-icon :size="20"/>
                </template>
                {{ t('Edit password') }}
            </nc-action-button>
            <nc-action-button close-after-click @click="actions.clone()" class="passwords-password-clone">
                <template #icon>
                    <content-copy-icon :size="20"/>
                </template>
                {{ t('Edit as new') }}
            </nc-action-button>
            <nc-action-button close-after-click @click="actions.move()" class="passwords-password-move">
                <template #icon>
                    <folder-move-outline-icon :size="20"/>
                </template>
                {{ t('Move') }}
            </nc-action-button>
            <nc-action-button close-after-click @click="actions.openChangePasswordPage()" class="passwords-password-change-page">
                <template #icon>
                    <lock-reset-icon :size="20"/>
                </template>
                {{ t('PasswordActionChangePwPage') }}
            </nc-action-button>
            <nc-action-button close-after-click @click="actions.qrcode()" class="passwords-password-qrcode">
                <template #icon>
                    <qrcode-icon :size="20"/>
                </template>
                {{ t('PasswordActionQrcode') }}
            </nc-action-button>
            <nc-action-button close-after-click @click="actions.print()" v-if="hasPrinting" class="passwords-password-print">
                <template #icon>
                    <printer-icon :size="20"/>
                </template>
                {{ t('PasswordActionPrint') }}
            </nc-action-button>
            <nc-action-button close-after-click @click="deleteAction" class="passwords-password-delete">
                <template #icon>
                    <delete-outline-icon :size="20"/>
                </template>
                {{ t('Delete') }}
            </nc-action-button>
        </template>
        <template #tertiary-actions>
            <favicon class="icon" :domain="password.website"/>
            <nc-button class="password-details-favorite" :aria-label="t(password.favorite ? 'Remove from favorites':'Mark as favorite')" variant="tertiary" @click.prevent="actions.favorite()">
                <template #icon>
                    <star-icon fill-color="var(--color-element-warning)" v-if="password.favorite" :size="20"/>
                    <star-outline-icon v-else :size="20"/>
                </template>
            </nc-button>
        </template>
        <template v-if="!compact" #header>
            <div>
                <preview :image="password.preview" :icon="password.icon" :link="password.url" :host="password.website"/>
            </div>
        </template>
        <template #description>
            <tags v-model="password"/>
        </template>

        <nc-app-sidebar-tab :name="t('Details')" id="details-tab">
            <template #icon>
                <information-outline-icon/>
            </template>
            <pw-details :password="password" :key="password.id"/>
        </nc-app-sidebar-tab>
        <nc-app-sidebar-tab :name="t('Notes')" id="notes-tab" v-if="password.notes">
            <template #icon>
                <text-icon/>
            </template>
            <notes :password="password" :key="password.id"/>
        </nc-app-sidebar-tab>
        <nc-app-sidebar-tab :name="t('Share')" id="share-tab" v-if="hasSharing">
            <share :password="password" :key="password.id" />
            <template #icon>
                <share-variant-icon/>
            </template>
        </nc-app-sidebar-tab>
        <nc-app-sidebar-tab :name="t('Revisions')" id="revisions-tab" v-if="password.revisions">
            <template #icon>
                <history-icon/>
            </template>
            <revisions :password="password" :key="password.id"/>
        </nc-app-sidebar-tab>
    </nc-app-sidebar>
</template>


<script>
    import API from '@js/Helper/api';
    import PasswordActions from '@js/Actions/Password/PasswordActions';
    import Application from '@js/Init/Application';
    import SettingsService from '@js/Services/SettingsService';
    import {emit} from '@nextcloud/event-bus';
    import Sidebar from "@js/Models/Sidebar/Sidebar";
    import NcAppSidebar from '@nc/NcAppSidebar';
    import NcAppSidebarTab from '@nc/NcAppSidebarTab';
    import Preview from '@vc/Sidebar/PasswordSidebar/Preview';
    import Tags from '@vc/Tags';
    import PwDetails from '@vc/Sidebar/PasswordSidebar/Tabs/Details';
    import NcButton from '@nc/NcButton';
    import NcActionButton from '@nc/NcActionButton';
    import PencilOutlineIcon from '@icon/PencilOutline';
    import Favicon from '@vc/Favicon';
    import StarIcon from '@icon/Star';
    import StarOutlineIcon from '@icon/StarOutline';
    import QrcodeIcon from '@icon/Qrcode';
    import DeleteOutlineIcon from '@icon/DeleteOutline';
    import FolderMoveOutlineIcon from '@icon/FolderMoveOutline';
    import ContentCopyIcon from '@icon/ContentCopy';
    import LockResetIcon from '@icon/LockReset';
    import HistoryIcon from '@icon/History';
    import TextIcon from '@icon/Text';
    import InformationOutlineIcon from "@icon/InformationOutline";
    import LocalisationService from "@js/Services/LocalisationService";
    import Revisions from '@vc/Sidebar/PasswordSidebar/Tabs/Revisions';
    import Share from '@vc/Sidebar/PasswordSidebar/Tabs/Share';
    import LoggingService from "@js/Services/LoggingService";
    import DeferredActivationService from "@js/Services/DeferredActivationService";
    import ShareVariantIcon from "@icon/ShareVariant.vue";
    import {defineAsyncComponent, markRaw} from "vue";

    export default {
        components: {
            ContentCopyIcon,
            FolderMoveOutlineIcon,
            DeleteOutlineIcon,
            QrcodeIcon,
            StarOutlineIcon,
            StarIcon,
            Favicon,
            PencilOutlineIcon,
            LockResetIcon,
            ShareVariantIcon,
            TextIcon,
            HistoryIcon,
            InformationOutlineIcon,
            'printer-icon': defineAsyncComponent(() => import(/* webpackChunkName: "PrinterIcon" */ '@icon/Printer')),
            Share,
            'notes'       : defineAsyncComponent(() => import(/* webpackChunkName: "PasswordNotes" */ '@vc/Sidebar/PasswordSidebar/Tabs/Notes')),
            Revisions,
            Tags,
            Preview,
            PwDetails,
            NcAppSidebar,
            NcActionButton,
            NcAppSidebarTab,
            NcButton
        },

        props: {
            sidebar: {
                type: Sidebar
            }
        },

        data() {
            return {
                password: this.sidebar.item,
                actions : markRaw(new PasswordActions(this.sidebar.item))
            };
        },

        mounted() {
            this.loadPassword().catch(LoggingService.catch);
        },

        beforeUnmount() {
            this.actions.destroyAction();
        },

        computed: {
            subtitle() {
                return LocalisationService.formatDate(this.password.edited);
            },
            subtitleTooltip() {
                return LocalisationService.formatDateTime(this.password.edited);
            },
            compact() {
                return window.innerWidth <= 640 ||
                       window.innerHeight <= 640 ||
                       !SettingsService.get('client.ui.password.details.preview') ||
                       !DeferredActivationService.check('website-preview', true, true);
            },
            hasSharing() {
                return SettingsService.get('server.sharing.enabled');
            },
            hasPrinting() {
                return SettingsService.get('client.ui.password.print');
            },
            activeTab() {
                return `${this.sidebar.tab}-tab`;
            },
            isEditable() {
                return this.password.editable;
            }
        },

        methods: {
            async loadPassword() {
                this.password = await API.showPassword(this.sidebar.item.id, 'model+folder+shares+tags+revisions');
                this.actions.destroyAction();
                this.actions = markRaw(new PasswordActions(this.password));
                emit('passwords:sidebar:updated', this.sidebar);
            },
            close() {
                Application.sidebar = null;
            },
            opened() {
                emit('passwords:sidebar:opened', this.sidebar);
            },
            closed() {
                emit('passwords:sidebar:closed', this.sidebar);
            },
            deleteAction() {
                this.actions.delete()
                    .then(() => {
                        this.close();
                    });
            }
        },

        watch: {
            sidebar: {
                handler(value) {
                    if(value) {
                        this.loadPassword().catch(LoggingService.catch);
                    } else {

                    }
                },
                deep: true
            }
        }
    };
</script>

<style lang="scss">
.passwords-sidebar-password.app-sidebar {
    overflow-y : hidden;

    .app-sidebar-header__tertiary-actions {
        position : relative;

        .password-details-favorite {
            position : absolute !important;
            right    : -15px;
            bottom   : -10px;
        }
    }

    .app-sidebar-header__description {
        margin-bottom : .5rem !important;

        div.passwords-tags-field.select {
            border-color : transparent;

            &:focus,
            &:active {
                border-color : var(--color-border-dark);
            }

            &:hover,
            &.vs--open {
                border-color : var(--color-primary-element);
            }
        }
    }

    .app-sidebar-tabs__content {
        min-height : 0;
    }
}
</style>