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
    <div class="password-edit-custom-file-field" @dragenter="dragEnter">
        <div class="drag-handle">
            <nc-button variant="tertiary-no-background" @dragstart="dragStart" draggable="true">
                <template #icon>
                    <drag-icon :size="20"/>
                </template>
            </nc-button>
        </div>
        <nc-input-field
                ref="input"
                :label="value.label"
                :placeholder="t('CustomFieldFilePlaceholder')"
                v-model="value.value"
                @click="chooseFile"
                v-bind="inputAttributes"
                :error="isError"
                :helper-text="errorMessage"
        >
            <template #icon>
                <file-document-outline-icon :size="20"/>
            </template>
        </nc-input-field>
        <div class="options">
            <custom-field-actions :inline="1" v-model:label-value="value.label" v-model:type-value="value.type" v-on:delete="emitDelete">
                <template #inline-actions>
                    <nc-action-button variant="tertiary" :title="t('CustomFieldFilePicker')" :name="t('CustomFieldFilePicker')" @click="chooseFile">
                        <template #icon>
                            <folder-outline-icon :size="20"/>
                        </template>
                    </nc-action-button>
                </template>
            </custom-field-actions>
        </div>
        <input type="text" class="file-validation-fake" v-bind="fakeInputAttributes"/>
    </div>
</template>

<script>
    import DragIcon from "@icon/Drag";
    import FolderOutlineIcon from "@icon/FolderOutline";
    import FileDocumentOutlineIcon from "@icon/FileDocumentOutline";
    import CustomFieldActions from "@vc/PasswordEditor/CustomFields/CustomFieldActions.vue";
    import NcButton from '@nc/NcButton';
    import NcInputField from '@nc/NcInputField';
    import NcActionButton from '@nc/NcActionButton';
    import AbstractCustomField from "@vc/PasswordEditor/CustomFields/AbstractCustomField.vue";
    import MessageService from "@js/Services/MessageService";
    import LoggingService from "@js/Services/LoggingService";
    import {translate} from "@js/Services/LocalisationService";

    export default {
        extends   : AbstractCustomField,
        components: {
            CustomFieldActions,
            DragIcon,
            NcButton,
            NcInputField,
            NcActionButton,
            FolderOutlineIcon,
            FileDocumentOutlineIcon
        },
        computed  : {
            inputAttributes() {
                return {
                    maxlength: 368 - this.value.label.length,
                    readonly : true,
                    required : true
                };
            },
            fakeInputAttributes() {
                return {
                    value   : this.isError ? '':'valid',
                    required: true
                };
            },
            isError() {
                return this.value.value.length === 0 || this.value.label.length + this.value.value.length > 368;
            },
            errorMessage() {
                return this.isError ? translate('CustomFieldFilePicker'):'';
            }
        },
        methods   : {
            focusInput() {
                this.chooseFile().catch(LoggingService.catch);
            },
            async chooseFile() {
                let value = await MessageService.ncFilePicker();
                if(typeof value === "string" && value.length > 0) {
                    this.value.value = value;
                }
            }
        }
    };
</script>

<style scoped lang="scss">
.password-edit-custom-file-field {
    display : flex;
    gap     : .25rem;

    .drag-handle {
        flex-shrink : 0;
        flex-grow   : 0;
        padding-top : .35rem;
    }

    .options {
        flex-shrink : 0;
        flex-grow   : 0;
        display     : flex;
        align-items : flex-start;
        padding-top : .35rem;
    }

    input.file-validation-fake {
        position : absolute;
        display  : none;
    }
}
</style>