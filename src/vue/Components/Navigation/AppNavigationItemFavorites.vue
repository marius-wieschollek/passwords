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
    <app-navigation-item
        ref="navigation-item"
        :name="t('Favorites')"
        :to="{ name: 'Favorites'}"
        :allowCollapse="true"
        :open="open"
        :loading="loading"
        data-pw-drop-type="favorite"
        v-on:update:open="loadFavorites">
        <template #icon>
            <star-outline-icon :size="20" />
        </template>
        <template #default>
            <app-navigation-item
                    v-for="folder in folders"
                    :key="folder.id"
                    :name="folder.label"
                    :to="{ name: 'Folders', params: {folder: folder.id}}"
                    :exact="true"
                    :data-pw-id="folder.id"
                    data-pw-item="folder"
                    data-pw-drop-type="folder"
            >
                <template #icon>
                    <folder-outline-icon :size="20" :fill-color="folderIconColor(folder.id)"/>
                </template>
            </app-navigation-item>
            <app-navigation-item
                    v-for="tag in tags"
                    :key="tag.id"
                    :name="tag.label"
                    :to="{ name: 'Tags', params: {tag: tag.id}}"
                    :exact="true"
                    :data-pw-id="tag.id"
                    data-pw-item="tag"
                    data-pw-drop-type="tag"
            >
                <template #icon>
                    <tag-icon :size="20" :fill-color="tag.color"/>
                </template>
            </app-navigation-item>
            <nc-loading-icon v-if="foldersLoaded === 0 || tagsLoaded === 0"/>
        </template>
    </app-navigation-item>
</template>
<script>
    import AppNavigationItem from "@vc/Navigation/AppNavigationItem";
    import NcLoadingIcon from "@nc/NcLoadingIcon";
    import FolderOutlineIcon from "@icon/FolderOutline";
    import StarOutlineIcon from "@icon/StarOutline";
    import TagIcon from "@icon/Tag";
    import Events from "@js/Classes/Events";
    import API from "@js/Helper/api";
    import {subscribe} from "@nextcloud/event-bus";
    import UtilityService from "@js/Services/UtilityService";

    export default {
        name      : 'app-navigation-item-favorites',
        components: {AppNavigationItem, NcLoadingIcon, TagIcon, FolderOutlineIcon, StarOutlineIcon},
        data() {
            return {
                open         : false,
                loading      : false,
                tags         : [],
                folders      : [],
                foldersLoaded: false,
                tagsLoaded   : false
            };
        },
        mounted() {
            this.open = this.$route.name === 'Favorites';
            if(this.open) {
                this.loadFavorites();
            }
            Events.on('tag.changed', () => {
                if(this.$refs['navigation-item'].opened) {
                    this.refreshTags();
                } else if(this.tags.length !== 0) {
                    this.tags = [];
                    this.tagsLoaded = false;
                }
            });
            Events.on('folder.changed', () => {
                if(this.$refs['navigation-item'].opened) {
                    this.refreshFolders();
                } else if(this.folders.length !== 0) {
                    this.folders = [];
                    this.foldersLoaded = false;
                }
            });
            subscribe('passwords:encryption:installed', () => {
                if(this.$refs['navigation-item'].opened) {
                    this.refreshTags();
                    this.refreshFolders();
                } else if(this.folders.length !== 0 || this.tags.length !== 0) {
                    this.folders = [];
                    this.foldersLoaded = false;
                    this.tags = [];
                    this.tagsLoaded = false;
                }
            });
        },
        methods: {
            loadFavorites() {
                if(this.tags.length === 0) {
                    this.refreshTags();
                }
                if(this.folders.length === 0) {
                    this.refreshFolders();
                }
            },
            refreshTags() {
                this.loading = true;
                API.findTags({favorite: true})
                   .then((d) => {
                       this.tags = UtilityService.sortApiObjectArray(d, 'label');
                       this.loading = false;
                   });
            },
            refreshFolders() {
                this.loading = true;
                API.findFolders({favorite: true})
                   .then((d) => {
                       this.folders = UtilityService.sortApiObjectArray(d, 'label');
                       this.loading = false;
                   });
            },
            folderIconColor(id) {
                if(this.$route.params?.folder === id) {
                    return 'var(--color-primary-element-text)';
                }

                return 'var(--color-primary)';
            }
        }
    };
</script>
