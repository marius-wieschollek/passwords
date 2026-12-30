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
    <nc-actions :inline="inline">
        <slot name="inline-actions"></slot>
        <custom-field-label v-model="label"/>
        <custom-field-type v-model="type"/>
        <nc-action-button variant="tertiary-no-background" :name="t('Delete')" @click="$emit('delete')">
            <template #icon>
                <trash-can-outline-icon :size="20"/>
            </template>
        </nc-action-button>
    </nc-actions>
</template>

<script>
    import NcActions from '@nc/NcActions';
    import NcActionButton from '@nc/NcActionButton';
    import TrashCanOutlineIcon from "@icon/TrashCanOutline";
    import CustomFieldType from "@vc/PasswordEditor/CustomFields/Actions/CustomFieldType.vue";
    import CustomFieldLabel from "@vc/PasswordEditor/CustomFields/Actions/CustomFieldLabel.vue";

    export default {
        components: {
            CustomFieldLabel,
            CustomFieldType,
            NcActions,
            NcActionButton,
            TrashCanOutlineIcon
        },
        emits     : ['update:typeValue', 'update:labelValue', 'delete'],
        props     : {
            typeValue : String,
            labelValue: String,
            inline    : {
                type   : Number,
                default: 0
            }
        },

        data() {
            return {
                type : this.typeValue,
                label: this.labelValue
            };
        },

        watch: {
            type(value) {
                if(value !== this.typeValue) {
                    this.$emit('update:typeValue', value);
                }
            },
            typeValue(value) {
                if(value !== this.type) {
                    this.type = value;
                }
            },
            label(value) {
                if(value !== this.labelValue) {
                    this.$emit('update:labelValue', value);
                }
            },
            labelValue(value) {
                if(value !== this.label) {
                    this.label = value;
                }
            }
        }
    };
</script>