<!--
  - @copyright 2021 Passwords App
  -
  - @author Marius David Wieschollek
  - @license AGPL-3.0
  -
  - This file is part of the Passwords App
  - created by Marius David Wieschollek.
  -->

<template>
    <div class="password-form-field-wrapper password-form-folder-wrapper">
        <translate tag="label" for="password-folder" say="Folder" icon="folder" class="area-label"/>
        <input id="password-folder" type="button" class="area-input" :value="label" @click="chooseFolder">
    </div>
</template>

<script>
    import AbstractField from "@vue/Dialog/CreatePassword/AbstractField";
    import Translate from "@vc/Translate";
    import API from '@js/Helper/api';
    import FolderManager from "@js/Manager/FolderManager";
    import LoggingService from "@js/Services/LoggingService";

    export default {
        extends   : AbstractField,
        components: {Translate},
        emits     : ['update:modelValue'],
        props     : {
            modelValue: [String, Object]
        },
        mounted() {
            this.getFolderName().catch(LoggingService.catch);
        },
        computed: {
            label() {
                return this.modelValue?.label || '…';
            },
            folderId() {
                if(this.modelValue?.id) return this.modelValue.id;

                return this.modelValue || '00000000-0000-0000-0000-000000000000';
            }
        },
        methods : {
            async getFolderName() {
                if(this.modelValue?.id) return;
                try {
                    this.model = await API.showFolder(this.folderId);
                } catch(e) {
                    LoggingService.error(e);
                    API.showFolder('00000000-0000-0000-0000-000000000000')
                       .then((f) => {this.model = f;})
                       .catch(LoggingService.catch);
                }
            },
            async chooseFolder() {
                let result = await FolderManager.selectFolder(this.folderId);
                if(result) {
                    this.model = result;
                }
            }
        }
    };
</script>

<style lang="scss">

</style>