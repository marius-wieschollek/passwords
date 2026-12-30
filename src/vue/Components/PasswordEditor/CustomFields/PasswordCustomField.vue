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
    <div class="password-edit-custom-password-field" @dragenter="dragEnter">
        <div class="drag-handle">
            <nc-button variant="tertiary-no-background" @dragstart="dragStart" draggable="true">
                <template #icon>
                    <drag-icon :size="20"/>
                </template>
            </nc-button>
        </div>
        <password-property
                ref="input"
                class="password-property"
                :label="value.label"
                :inputAttributes="inputAttributes"
                v-model="value.value">
            <template #extra-actions>
                <nc-action-separator/>
                <custom-field-label v-model="value.label"/>
                <custom-field-type v-model="value.type"/>
                <nc-action-button variant="tertiary-no-background" :name="t('Delete')" @click="emitDelete">
                    <template #icon>
                        <trash-can-outline-icon :size="20"/>
                    </template>
                </nc-action-button>
            </template>
        </password-property>
    </div>
</template>

<script>
    import NcButton from '@nc/NcButton';
    import NcActionButton from '@nc/NcActionButton';
    import NcActionSeparator from '@nc/NcActionSeparator';
    import PasswordProperty from "@vc/PasswordEditor/Properties/PasswordProperty.vue";
    import DragIcon from "@icon/Drag.vue";
    import TrashCanOutlineIcon from "@icon/TrashCanOutline.vue";
    import AbstractCustomField from "@vc/PasswordEditor/CustomFields/AbstractCustomField.vue";
    import CustomFieldType from "@vc/PasswordEditor/CustomFields/Actions/CustomFieldType.vue";
    import CustomFieldLabel from "@vc/PasswordEditor/CustomFields/Actions/CustomFieldLabel.vue";

    export default {
        extends   : AbstractCustomField,
        components: {
            CustomFieldType,
            CustomFieldLabel,
            PasswordProperty,
            DragIcon,
            NcButton,
            NcActionButton,
            NcActionSeparator,
            TrashCanOutlineIcon
        }
    };
</script>

<style scoped lang="scss">
.password-edit-custom-password-field {
    display : flex;
    gap     : .25rem;

    .password-property {
        flex-grow : 1;
    }

    .drag-handle {
        flex-shrink : 0;
        flex-grow   : 0;
        padding-top : .35rem;
    }
}
</style>