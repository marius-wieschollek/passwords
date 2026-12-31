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
            <slot name="custom-action"/>
            <nc-action-button @click="actions.favorite()" data-pw-action="favorite" close-after-click>
                <template #icon>
                    <star-icon :size="20" fill-color="var(--color-element-warning)" v-if="folder.favorite"/>
                    <star-outline-icon :size="20" fill-color="var(--color-placeholder-dark)" v-else/>
                </template>
                {{ folder.favorite ? t('BatchActionRemoveFavorites'):t('BatchActionAddFavorites') }}
            </nc-action-button>
            <nc-action-button @click="actions.rename()" data-pw-action="edit" close-after-click>
                <template #icon>
                    <pencil-outline-icon :size="20"/>
                </template>
                {{ t('Rename') }}
            </nc-action-button>
            <nc-action-button @click="actions.move()" data-pw-action="move" close-after-click>
                <template #icon>
                    <folder-move-outline-icon :size="20"/>
                </template>
                {{ t('Move') }}
            </nc-action-button>
            <nc-action-separator/>
            <slot name="restore-action" />
            <nc-action-button @click="deleteFolder" data-pw-action="delete" close-after-click>
                <template #icon>
                    <trash-can-outline-icon :size="20"/>
                </template>
                {{ t('Delete') }}
            </nc-action-button>
        </nc-actions>
    </div>
</template>

<script>
    import FolderMoveOutlineIcon from "@icon/FolderMoveOutline";
    import PencilOutlineIcon from "@icon/PencilOutline";
    import StarIcon from "@icon/Star";
    import TrashCanOutlineIcon from "@icon/TrashCanOutline";
    import StarOutlineIcon from "@icon/StarOutline";
    import NcActions from '@nc/NcActions';
    import NcActionButton from '@nc/NcActionButton';
    import NcActionSeparator from '@nc/NcActionSeparator';
    import FolderActions from "@js/Actions/Folder/FolderActions";
    import {emit, subscribe, unsubscribe} from "@js/Helper/event-bus";

    export default {
        components: {
            StarOutlineIcon,
            StarIcon,
            PencilOutlineIcon,
            FolderMoveOutlineIcon,
            TrashCanOutlineIcon,
            NcActions,
            NcActionButton,
            NcActionSeparator
        },

        emits: ['update:modelValue'],

        props: {
            folder    : {
                type: Object
            },
            actions    : {
                type: FolderActions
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
            hasCustomAction() {
                return this.$slots.hasOwnProperty('custom-action');
            },
            getBoundariesElement() {
                return document.querySelector('.app-content .item-list');
            }
        },

        methods: {
            deleteFolder() {
                this.actions.delete();
            },
            emitOpened() {
                let event = {item: this.folder};
                if(this.modelValue) {
                    event.pos = {x: this.modelValue.clientX, y: this.modelValue.clientY};
                }
                emit('passwords:contextmenu:opened', event);
                subscribe('passwords:contextmenu:opened', this.processContextMenuEvent);
            },
            emitClosed() {
                emit('passwords:contextmenu:closed', {item: this.folder});
                unsubscribe('passwords:contextmenu:opened', this.processContextMenuEvent);
                this.$emit('update:modelValue', null)
            },
            processContextMenuEvent(event) {
                if(this.menuOpen && event.item.id !== this.folder.id) {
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