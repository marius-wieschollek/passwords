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
    <nc-breadcrumbs class="passwords-breadcrumbs" :class="{'actions-pull-right': actionsOnRight}">
        <template #default>
            <NcBreadcrumb :to="getBaseRoute" :name="t('Home')" :[dataFolderId]="baseFolderId" :[dataDropType]="'folder'">
                <template #icon>
                    <earth-icon v-if="$route.name === 'All'"/>
                    <folder-outline-icon v-if="$route.name === 'Folders'"/>
                    <history-icon v-if="$route.name === 'Recent'"/>
                    <star-outline-icon v-if="$route.name === 'Favorites'"/>
                    <account-plus-outline-icon v-if="$route.name === 'Shares'"/>
                    <tag-multiple-outline-icon v-if="$route.name === 'Tags'"/>
                    <shield-half-full-icon v-if="$route.name === 'Security'"/>
                    <magnify-icon v-if="$route.name === 'Search'"/>
                    <delete-outline-icon v-if="$route.name === 'Trash'"/>
                    <cog-outline-icon v-if="$route.name === 'Settings'"/>
                    <archive-outline-icon v-if="$route.name === 'Backup'"/>
                    <help-circle-outline-icon v-if="$route.name === 'Help'"/>
                    <puzzle-outline-icon v-if="$route.name === 'Apps and Extensions'"/>
                </template>
            </NcBreadcrumb>
            <NcBreadcrumb v-for="(item) in breadcrumbs"
                          :to="item.path"
                          :data-pw-id="item.folderId"
                          :data-pw-drop-type="item.dropType"
                          :name="item.label"
                          :key="item.id"
            />
        </template>
        <template #actions>
            <nc-actions v-if="showAddNew" :force-menu="true">
                <nc-action-button close-after-click v-if="newFolder" @click="createFolder" class="passwords-folder-create">
                    <template #icon>
                        <folder-plus-outline-icon :size="16"/>
                    </template>
                    {{ t('New Folder') }}
                </nc-action-button>
                <nc-action-button close-after-click v-if="newTag" @click="createTag" class="passwords-tag-create">
                    <template #icon>
                        <tag-plus-outline-icon :size="16"/>
                    </template>
                    {{ t('New Tag') }}
                </nc-action-button>
                <nc-action-button close-after-click v-if="newPassword" @click="createPassword" class="passwords-password-create">
                    <template #icon>
                        <key-icon :size="16"/>
                    </template>
                    {{ t('New Password') }}
                </nc-action-button>
            </nc-actions>
            <slot/>
        </template>
    </nc-breadcrumbs>
</template>

<script>
    import Translate from '@vc/Translate';
    import TagManager from '@js/Manager/TagManager';
    import FolderManager from '@js/Manager/FolderManager';
    import PasswordManager from '@js/Manager/PasswordManager';
    import KeyIcon from '@icon/Key';
    import API from '@js/Helper/api';
    import FolderOutlineIcon from '@icon/FolderOutline';
    import FolderPlusOutlineIcon from '@icon/FolderPlusOutline';
    import PuzzleOutlineIcon from '@icon/PuzzleOutline';
    import HelpCircleOutlineIcon from '@icon/HelpCircleOutline';
    import ArchiveOutlineIcon from '@icon/ArchiveOutline';
    import CogOutlineIcon from '@icon/CogOutline';
    import MagnifyIcon from '@icon/Magnify';
    import ShieldHalfFullIcon from '@icon/ShieldHalfFull';
    import DeleteOutlineIcon from '@icon/DeleteOutline';
    import AccountPlusOutlineIcon from "@icon/AccountPlusOutline";
    import StarOutlineIcon from '@icon/StarOutline';
    import HistoryIcon from '@icon/History';
    import EarthIcon from '@icon/Earth';
    import TagMultipleOutlineIcon from "@icon/TagMultipleOutline";
    import TagPlusOutlineIcon from "@icon/TagPlusOutline";
    import BreadcrumbLoading from '@vc/Breadcrumb/BreadcrumbLoading';
    import LocalisationService from "@js/Services/LocalisationService";
    import NcBreadcrumb from "@nc/NcBreadcrumb";
    import NcActions from "@nc/NcActions";
    import NcActionButton from "@nc/NcActionButton";
    import {defineAsyncComponent} from "vue";

    export default {
        components: {
            EarthIcon,
            HistoryIcon,
            StarOutlineIcon,
            AccountPlusOutlineIcon,
            TagPlusOutlineIcon,
            TagMultipleOutlineIcon,
            ShieldHalfFullIcon,
            MagnifyIcon,
            CogOutlineIcon,
            ArchiveOutlineIcon,
            HelpCircleOutlineIcon,
            PuzzleOutlineIcon,
            FolderOutlineIcon,
            FolderPlusOutlineIcon,
            KeyIcon,
            Translate,
            BreadcrumbLoading,
            NcBreadcrumb,
            NcActions,
            NcActionButton,
            DeleteOutlineIcon,
            'nc-breadcrumbs'  : defineAsyncComponent(
                {
                    loader          : () => import(/* webpackChunkName: "NcBreadcrumbs" */ '@nc/NcBreadcrumbs'),
                    loadingComponent: BreadcrumbLoading,
                    delay           : 0
                })
        },

        props: {
            newPassword   : {
                type     : Boolean,
                'default': true
            },
            newFolder     : {
                type     : Boolean,
                'default': false
            },
            newTag        : {
                type     : Boolean,
                'default': false
            },
            showAddNew    : {
                type     : Boolean,
                'default': true
            },
            actionsOnRight: {
                type     : Boolean,
                'default': false
            },
            items         : {
                type     : Array,
                'default': () => { return []; }
            },
            folder        : {
                type     : String,
                'default': null
            },
            tag           : {
                type     : String,
                'default': null
            }
        },

        data() {
            return {
                breadcrumbs : [],
                folders     : {},
                baseFolderId: '00000000-0000-0000-0000-000000000000'
            };
        },

        mounted() {
            this.processItems();
        },

        computed: {
            getBaseRoute() {
                return {
                    name: this.$route.name
                };
            },
            dataFolderId() {
                return this.$route.name === 'Folders' ? 'data-pw-id':null;
            },
            dataDropType() {
                return this.$route.name === 'Folders' ? 'data-pw-drop-type':null;
            }
        },

        methods: {
            createFolder() {
                FolderManager.createFolder(this.folder);
            },
            createTag() {
                TagManager.createTag();
            },
            createPassword() {
                PasswordManager.createPassword(this.folder, this.tag);
            },
            async processItems() {
                if(this.items.length === 0) {
                    this.breadcrumbs = [
                        {path: this.$route.path, label: LocalisationService.translate(this.$route.name)}
                    ];
                    return;
                }

                if(this.items.length === 1 || this.items[0].dropType !== 'folder' || this.$route.name === 'Trash') {
                    this.breadcrumbs = this.items;
                    return;
                } else {
                    this.breadcrumbs = this.items.slice(1);
                }

                if(this.items[2] && this.items[2].dropType === 'folder') {
                    let baseId      = this.items[0].folderId,
                        breadcrumbs = [];

                    let folder = await this.getFolder(this.items[2].folderId);
                    while(folder.id !== baseId) {
                        breadcrumbs.unshift(
                            {
                                path    : {name: 'Folders', params: {folder: folder.id}},
                                label   : folder.label,
                                dropType: 'folder',
                                folderId: folder.id
                            }
                        );
                        if(folder.parent === baseId) {
                            break;
                        }
                        folder = await this.getFolder(folder.parent);
                    }

                    this.breadcrumbs = breadcrumbs;
                }
            },
            async getFolder(id) {
                if(this.folders.hasOwnProperty(id)) {
                    return this.folders[id];
                }
                let folder = await API.showFolder(id);
                this.folders[folder.id] = folder;

                return folder;
            }
        },

        watch: {
            items() {
                this.processItems();
            }
        }
    };
</script>

<style lang="scss">
div.passwords-breadcrumbs {
    padding          : 4px .5rem 4px calc(var(--default-clickable-area) + 4px);
    position         : sticky;
    top              : 0;
    background-color : var(--color-main-background);
    z-index          : 1;
    flex-grow        : 0 !important;

    .breadcrumb__crumbs {
        min-width : auto !important;
    }

    &.actions-pull-right div.breadcrumb__actions {
        margin-left : auto;
    }

    @media all and (max-width : $width-1024) {
        padding-left : 2.5rem;
    }
}
</style>