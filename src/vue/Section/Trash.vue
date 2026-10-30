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
    <div id="app-content" :class="getContentClass">
        <div class="app-content-left">
            <breadcrumb :showAddNew="isNotEmpty" :newPassword="false"/>
            <div class="item-list">
                <header-line :field="sorting.field" :ascending="sorting.ascending" v-on:updateSorting="updateSorting($event)" :is-trash-section="true" v-if="isNotEmpty"/>
                <folder-line :folder="folder" v-for="folder in folders" :key="folder.id" v-on:restore="restoreFolderAction(folder)">
                    <template #custom-action>
                        <nc-action-button @click.stop.prevent="restoreFolderAction(folder)" data-pw-action="restore" close-after-click>
                            <template #icon>
                                <restore-icon :size="20"/>
                            </template>
                            {{ t('Restore') }}
                        </nc-action-button>
                    </template>
                    <template #restore-action>
                        <nc-action-button @click.stop.prevent="restoreFolderAction(folder)" data-pw-action="restore" close-after-click>
                            <template #icon>
                                <restore-icon :size="20"/>
                            </template>
                            {{ t('Restore') }}
                        </nc-action-button>
                    </template>
                </folder-line>
                <tag-line :tag="tag" v-for="tag in trashedTags" :key="tag.id" v-on:restore="restoreTagAction(tag)">
                    <template #custom-action>
                        <nc-action-button @click.stop.prevent="restoreTagAction(tag)" data-pw-action="restore" close-after-click>
                            <template #icon>
                                <restore-icon :size="20"/>
                            </template>
                            {{ t('Restore') }}
                        </nc-action-button>
                    </template>
                    <template #restore-action>
                        <nc-action-button @click.stop.prevent="restoreTagAction(tag)" data-pw-action="restore" close-after-click>
                            <template #icon>
                                <restore-icon :size="20"/>
                            </template>
                            {{ t('Restore') }}
                        </nc-action-button>
                    </template>
                </tag-line>
                <password-line :password="password" v-for="password in trashedPasswords" v-on:restore="restorePasswordAction(password)" :key="password.id">
                    <template #custom-action>
                        <nc-action-button @click.stop.prevent="restorePasswordAction(password)" data-pw-action="restore" close-after-click>
                            <template #icon>
                                <restore-icon :size="20"/>
                            </template>
                            {{ t('Restore') }}
                        </nc-action-button>
                    </template>
                    <template #restore-action>
                        <nc-action-button @click.stop.prevent="restorePasswordAction(password)" data-pw-action="restore" close-after-click>
                            <template #icon>
                                <restore-icon :size="20"/>
                            </template>
                            {{ t('Restore') }}
                        </nc-action-button>
                    </template>
                </password-line>
                <footer-line :passwords="passwords" :folders="folders" :tags="tags" v-if="isNotEmpty"/>
                <empty v-if="isEmpty" :text="getEmptyText"/>
            </div>
        </div>
    </div>
</template>

<script>
    import API from '@js/Helper/api';
    import Translate from '@vc/Translate';
    import Breadcrumb from '@vc/Breadcrumb';
    import FolderLine from '@vue/Components/ContentList/Item/Folder';
    import FooterLine from '@vue/Components/ContentList/Item/Footer';
    import PasswordLine from '@vue/Components/ContentList/Item/Password';
    import TagManager from '@js/Manager/TagManager';
    import BaseSection from '@vue/Section/BaseSection';
    import FolderManager from '@js/Manager/FolderManager';
    import PasswordManager from '@js/Manager/PasswordManager';
    import LocalisationService from "@js/Services/LocalisationService";
    import RestoreIcon from "vue-material-design-icons/Restore.vue";
    import NcActionButton from "@nc/NcActionButton";
    import {defineAsyncComponent} from "vue";

    export default {
        extends: BaseSection,

        components: {
            Translate,
            Breadcrumb,
            FolderLine,
            FooterLine,
            PasswordLine,
            RestoreIcon,
            NcActionButton,
            'empty'      : defineAsyncComponent(() => import(/* webpackChunkName: "EmptyContent" */ '@vc/Empty')),
            'tag-line'   : defineAsyncComponent(() => import(/* webpackChunkName: "TagLine" */ '@vue/Components/ContentList/Item/Tag')),
            'header-line': defineAsyncComponent(() => import(/* webpackChunkName: "HeaderLine" */ '@vue/Components/ContentList/Item/Header'))
        },

        computed: {
            trashedTags() {
                let tags = [];
                for(let tag of this.tags) {
                    if(tag.trashed) {
                        tags.push(tag)
                    }
                }

                return tags;
            },
            trashedPasswords() {
                let passwords = [];
                for(let password of this.passwords) {
                    if(password.trashed) {
                        passwords.push(password)
                    }
                }

                return passwords;
            },
            getEmptyText() {
                if(this.search.active) {
                    return LocalisationService.translate('We could not find anything for "{query}"', {query: this.search.query});
                }

                return 'Deleted items will appear here';
            }
        },

        methods: {
            refreshView: function() {
                let model = this.ui.showTags ? 'model+tags':'model';
                API.findPasswords({trashed: true}, model).then(this.updatePasswordList);
                API.findFolders({trashed: true}).then(this.updateFolderList);
                API.findTags({trashed: true}).then(this.updateTagList);
            },
            restorePasswordAction(password) {
                PasswordManager.restorePassword(password);
                API.findPasswords({trashed: true}).then(this.updatePasswordList);
            },
            restoreFolderAction(folder) {
                FolderManager.restoreFolder(folder);
                API.findFolders({trashed: true}).then(this.updateFolderList);
            },
            restoreTagAction(tag) {
                TagManager.restoreTag(tag);
                API.findTags({trashed: true}).then(this.updateTagList);
            }
        }
    };
</script>