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
    <form autocomplete="off"
          v-on:keydown.enter.prevent="false"
          v-on:submit.prevent="$emit('submit')"
          class="passwords-editor-advanced"
          ref="form"
    >
        <boolean-property :label="t('Favorite')" v-model="favorite"/>
        <boolean-property :label="t('Hidden password')" :description="t('Don\'t show this password anywhere')"  v-model="hidden"/>
        <folder-property v-model="folder"/>
        <encryption-type :share="modelValue.share" v-model="cseType"/>
    </form>
</template>

<script>
    import FolderProperty from "@vc/PasswordEditor/Properties/FolderProperty.vue";
    import BooleanProperty from "@vc/PasswordEditor/Properties/BooleanProperty.vue";
    import EncryptionType from "@vc/PasswordEditor/Properties/EncryptionType.vue";

    export default {
        components: {EncryptionType, BooleanProperty, FolderProperty},
        props     : {
            modelValue: {
                type: Object
            }
        },

        emits: ['submit', 'update:modelValue'],

        data() {
            return {
                folder  : this.modelValue.folder,
                favorite: this.modelValue.favorite,
                hidden  : this.modelValue.hidden,
                cseType : this.modelValue.cseType
            };
        },
        methods: {
            emitUpdate(properties) {
                this.$emit('update:modelValue', {...this.modelValue, ...properties});
            }
        },
        watch  : {
            modelValue: {
                deep: true,
                handler(value) {
                    this.folder = value.folder;
                    this.favorite = value.favorite;
                    this.hidden = value.hidden;
                }
            },
            folder    : {
                deep: true,
                handler(folder) {
                    if(folder !== this.modelValue.folder) {
                        this.emitUpdate({folder});
                    }
                }
            },
            favorite(favorite) {
                if(favorite !== this.modelValue.favorite) {
                    this.emitUpdate({favorite});
                }
            },
            hidden(hidden) {
                if(hidden !== this.modelValue.hidden) {
                    this.emitUpdate({hidden});
                }
            },
            cseType(cseType) {
                if(cseType !== this.modelValue.cseType) {
                    this.emitUpdate({cseType});
                }
            }
        }
    };
</script>

<style scoped lang="scss">
.passwords-editor-advanced {
    display               : grid;
    grid-template-columns : minmax(0, 1fr) minmax(0, 1fr);
    grid-row-gap          : 1rem;
    grid-column-gap       : 1rem;


    @media (max-width : $width-small) {
        grid-template-columns : 1fr;
    }
}
</style>