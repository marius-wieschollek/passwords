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
    <div class="actions">
        <nc-actions
                :inline="hasCustomAction ? 1:0"
                :boundaries-element="getBoundariesElement"
                container=".app-content .item-list"
                v-model:open="menuOpen"
                @opened="emitOpened"
                @closed="emitClosed"
                variant="tertiary"
                @click.stop.prevent
                data-pw-role="context-menu"
        >
            <slot name="custom-action">
                <nc-action-button @click.stop.prevent="runCustomAction" v-if="hasCustomAction" close-after-click>
                    <template #icon>
                        <information-outline-icon :size="20" v-if="customAction === 'details'"/>
                        <account-plus-outline-icon :size="20" v-else-if="customAction === 'share'"/>
                        <pencil-outline-icon :size="20" v-else-if="customAction === 'edit'"/>
                        <printer-icon :size="20" v-else-if="customAction === 'print'"/>
                        <open-in-new-icon :size="20" v-else-if="customAction === 'open-url'"/>
                        <qrcode-icon :size="20" v-else-if="customAction === 'qrcode'"/>
                        <clipboard-arrow-left-outline-icon :size="20" v-else/>
                    </template>
                </nc-action-button>
            </slot>
            <nc-action-button @click="actions.favorite()" data-pw-action="favorite" close-after-click>
                <template #icon>
                    <star-icon :size="20" fill-color="var(--color-element-warning)" v-if="password.favorite"/>
                    <star-outline-icon :size="20" fill-color="var(--color-placeholder-dark)" v-else/>
                </template>
                {{ password.favorite ? t('BatchActionRemoveFavorites'):t('BatchActionAddFavorites') }}
            </nc-action-button>
            <nc-action-button @click="$emit('details-action', null)" data-pw-action="details" close-after-click>
                <template #icon>
                    <information-outline-icon :size="20"/>
                </template>
                {{ t('Details') }}
            </nc-action-button>
            <nc-action-button @click="$emit('details-action', 'share')" data-pw-action="share" close-after-click>
                <template #icon>
                    <account-plus-outline-icon :size="20"/>
                </template>
                {{ t('Share') }}
            </nc-action-button>
            <nc-action-separator/>
            <nc-action-button @click="$emit('edit-action')" v-if="password.editable" data-pw-action="edit" close-after-click>
                <template #icon>
                    <pencil-outline-icon :size="20"/>
                </template>
                {{ t('Edit') }}
            </nc-action-button>
            <nc-action-button @click="actions.clone()" v-if="password.editable" data-pw-action="clone" close-after-click>
                <template #icon>
                    <content-copy-icon :size="20"/>
                </template>
                {{ t('Edit as new') }}
            </nc-action-button>
            <nc-action-button @click="actions.move()" data-pw-action="move">
                <template #icon>
                    <folder-move-outline-icon :size="20"/>
                </template>
                {{ t('Move') }}
            </nc-action-button>
            <nc-action-separator/>
            <nc-action-button @click="$emit('copy-action', 'password')" data-pw-action="copy-password" v-if="showCopyOptions" close-after-click>
                <template #icon>
                    <clipboard-arrow-left-outline-icon :size="20"/>
                </template>
                {{ t('Copy Password') }}
            </nc-action-button>
            <nc-action-button @click="$emit('copy-action', 'username')" data-pw-action="copy-username" v-if="showCopyOptions" close-after-click>
                <template #icon>
                    <clipboard-arrow-left-outline-icon :size="20"/>
                </template>
                {{ t('Copy User') }}
            </nc-action-button>
            <nc-action-button @click="$emit('copy-action', 'url')" data-pw-action="url" v-if="password.url" close-after-click>
                <template #icon>
                    <clipboard-arrow-left-outline-icon :size="20"/>
                </template>
                {{ t('Copy Url') }}
            </nc-action-button>
            <nc-action-link :href="password.url" target="_blank" data-pw-action="url-open" close-after-click>
                <template #icon>
                    <open-in-new-icon :size="20"/>
                </template>
                {{ t('Open Url') }}
            </nc-action-link>
            <nc-action-separator/>
            <nc-action-button @click="actions.openChangePasswordPage()" data-pw-action="change-password" v-if="password.url" close-after-click>
                <template #icon>
                    <lock-reset-icon :size="20"/>
                </template>
                {{ t('PasswordActionChangePwPage') }}
            </nc-action-button>
            <nc-action-button @click="actions.qrcode()" data-pw-action="qrcode" close-after-click>
                <template #icon>
                    <qrcode-icon :size="20"/>
                </template>
                {{ t('PasswordActionQrcode') }}
            </nc-action-button>
            <nc-action-button @click="actions.print()" data-pw-action="print" v-if="isPrintEnabled" close-after-click>
                <template #icon>
                    <printer-icon :size="20"/>
                </template>
                {{ t('PasswordActionPrint') }}
            </nc-action-button>
            <nc-action-separator/>
            <slot name="restore-action" />
            <nc-action-button @click="deleteAction" data-pw-action="delete" close-after-click>
                <template #icon>
                    <trash-can-outline-icon :size="20"/>
                </template>
                {{ t('Delete') }}
            </nc-action-button>
        </nc-actions>
    </div>
</template>

<script>
    import OpenInNewIcon from "@icon/OpenInNew";
    import FolderMoveOutlineIcon from "@icon/FolderMoveOutline";
    import ContentCopyIcon from "@icon/ContentCopy";
    import TrashCanOutlineIcon from "@icon/TrashCanOutline";
    import PencilOutlineIcon from "@icon/PencilOutline";
    import AccountPlusOutlineIcon from "@icon/AccountPlusOutline.vue";
    import InformationOutlineIcon from "@icon/InformationOutline";
    import ClipboardArrowLeftOutlineIcon from "@icon/ClipboardArrowLeftOutline";
    import StarIcon from "@icon/Star";
    import StarOutlineIcon from "@icon/StarOutline";
    import QrcodeIcon from "@icon/Qrcode";
    import LockResetIcon from "@icon/LockReset";
    import NcActions from '@nc/NcActions';
    import NcActionButton from '@nc/NcActionButton';
    import NcActionLink from '@nc/NcActionLink';
    import NcActionSeparator from '@nc/NcActionSeparator';
    import PasswordActions from "@js/Actions/Password/PasswordActions";
    import SettingsService from "@js/Services/SettingsService";
    import {emit, subscribe, unsubscribe} from "@js/Helper/event-bus";
    import {defineAsyncComponent} from "vue";

    export default {
        components: {
            LockResetIcon,
            QrcodeIcon,
            StarOutlineIcon,
            StarIcon,
            ClipboardArrowLeftOutlineIcon,
            InformationOutlineIcon,
            AccountPlusOutlineIcon,
            PencilOutlineIcon,
            ContentCopyIcon,
            FolderMoveOutlineIcon,
            OpenInNewIcon,
            'printer-icon': defineAsyncComponent(() => import(/* webpackChunkName: "PrinterIcon" */ '@icon/Printer')),
            TrashCanOutlineIcon,
            NcActions,
            NcActionLink,
            NcActionButton,
            NcActionSeparator
        },

        emits: ['details-action', 'edit-action', 'copy-action', 'click-action', 'update:modelValue'],

        props: {
            actions   : {
                type: PasswordActions
            },
            password  : {
                type: Object
            },
            modelValue: {
                type: PointerEvent
            }
        },

        data() {
            return {
                menuOpen: false
            }
        },

        computed: {
            showCopyOptions() {
                return window.innerWidth < 361 || SettingsService.get('client.ui.password.menu.copy');
            },
            isPrintEnabled() {
                return SettingsService.get('client.ui.password.print');
            },
            hasCustomAction() {
                return this.$slots.hasOwnProperty('custom-action') ||
                       (
                           SettingsService.get('client.ui.password.custom.action') !== 'none' &&
                           (SettingsService.get('client.ui.password.custom.action') !== 'edit' || this.password.editable)
                       );
            },
            customAction() {
                return SettingsService.get('client.ui.password.custom.action');
            },
            getBoundariesElement() {
                return document.querySelector('.app-content .item-list');
            }
        },

        methods: {
            runCustomAction() {
                let action = SettingsService.get('client.ui.password.custom.action');
                if(action === 'share' || action === 'details') {
                    this.$emit('details-action', action);
                } else if(action === 'password' || action === 'username' || action === 'url') {
                    this.actions.clipboard(action);
                } else if(action === 'print') {
                    this.actions.print();
                } else if(action === 'qrcode') {
                    this.actions.qrcode();
                } else if(action === 'edit') {
                    this.actions.edit();
                } else if(action === 'open-url') {
                    this.actions.openUrl();
                } else {
                    this.$emit('click-action', action);
                }
            },
            deleteAction() {
                this.actions.delete();
            },
            emitOpened() {
                let event = {item: this.password};
                if(this.modelValue) {
                    event.pos = {x: this.modelValue.clientX, y: this.modelValue.clientY};
                }
                emit('passwords:contextmenu:opened', event);
                subscribe('passwords:contextmenu:opened', this.processContextMenuEvent);
            },
            emitClosed() {
                emit('passwords:contextmenu:closed', {item: this.password});
                unsubscribe('passwords:contextmenu:opened', this.processContextMenuEvent);
                this.$emit('update:modelValue', null)
            },
            processContextMenuEvent(event) {
                if(this.menuOpen && event.item.id !== this.password.id) {
                    this.menuOpen = false;
                }
            }
        },

        watch: {
            modelValue: {
                deep: true,
                handler(value) {
                    if (value && !this.menuOpen) {
                        this.menuOpen = true;
                    }
                }
            }
        }
    };

</script>

<style lang="scss">
#app-content {
    .item-list {
        .row {
            .actions {
                display         : flex;
                align-self      : center;
                align-items     : center;
                justify-content : center;
            }
        }
    }
}
</style>