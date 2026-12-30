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
    <div class="password-edit-custom-field" @dragenter="dragEnter">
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
                :placeholder="t('CustomFieldValuePlaceholder')"
                v-model="value.value"
                v-bind="inputAttributes"
                @blur="checkInput"
        >
            <template #icon>
                <at-icon :size="20" v-if="value.type === 'email'"/>
                <web-icon :size="20" v-else-if="value.type === 'url'"/>
                <package-variant-closed-icon :size="20" v-else-if="value.type === 'data'"/>
                <text-icon :size="20" v-else/>
            </template>
        </nc-input-field>
        <div class="options">
            <custom-field-actions v-model:label-value="value.label" v-model:type-value="value.type" v-on:delete="emitDelete"/>
        </div>
    </div>
</template>

<script>
    import AtIcon from "@icon/At";
    import WebIcon from "@icon/Web";
    import DragIcon from "@icon/Drag";
    import TextIcon from "@icon/Text";
    import PackageVariantClosedIcon from "@icon/PackageVariantClosed";
    import CustomFieldActions from "@vc/PasswordEditor/CustomFields/CustomFieldActions.vue";
    import NcButton from '@nc/NcButton';
    import NcInputField from '@nc/NcInputField';
    import AbstractCustomField from "@vc/PasswordEditor/CustomFields/AbstractCustomField.vue";

    export default {
        extends   : AbstractCustomField,
        components: {
            CustomFieldActions,
            AtIcon,
            WebIcon,
            DragIcon,
            TextIcon,
            NcButton,
            NcInputField,
            PackageVariantClosedIcon
        },
        computed  : {
            inputAttributes() {
                let attributes = {
                    maxlength: 368 - this.value.label.length,
                    required : true
                };

                if(this.value.type === 'email') {
                    attributes.pattern = '^.{1,}@[^@]{1,}$';
                    attributes.type = 'email';
                }
                if(this.value.type === 'url') {
                    attributes.pattern = '[\\w\\-+]+:.+';
                    attributes.type = 'url';
                }

                return attributes;
            }
        },
        methods   : {
            checkInput() {
                if(this.value.type === 'url') {
                    let regex = /^[\w\-+]+:.+$/;
                    if(this.value.value.trim().length !== 0 && !regex.test(this.value.value)) {
                        this.value.value = 'https://' + this.value.value.trim();
                    }
                }
            }
        }
    };
</script>

<style scoped lang="scss">
.password-edit-custom-field {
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
}
</style>