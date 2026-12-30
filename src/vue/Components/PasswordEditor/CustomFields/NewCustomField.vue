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
    <div class="custom-field-container">
        <nc-popover
                popup-role="dialog"
                v-model:shown="isActive"
                :no-close-on-click-outside="selectOpen"
                :set-return-focus="processReturnFocus"
        >
            <template #trigger>
                <nc-button>
                    <template #icon>
                        <pencil-plus-icon :size="24"/>
                    </template>
                    {{ t('CustomFieldAddTriggerLabel') }}
                </nc-button>
            </template>
            <template #default>
                <form ref="form" class="custom-field-form" @submit.prevent="createField">
                    <nc-input-field
                            :label="t('CustomFieldNameLabel')"
                            :placeholder="t('CustomFieldNamePlaceholder')"
                            v-model="label"
                            minlength="1"
                            maxlength="48"
                            required
                    >
                        <template #icon>
                            <label-outline-icon :size="20"/>
                        </template>
                    </nc-input-field>
                    <nc-select
                            :input-label="t('CustomFieldTypeLabel')"
                            :placeholder="t('CustomFieldTypePlaceholder')"
                            :options="options"
                            :clearable="false"
                            @open="selectOpen=true"
                            @close="selectClosed"
                            v-model="type"
                            uid="custom-field-type"
                            required>
                        <template #icon>
                            <cog-outline-icon :size="20"/>
                        </template>
                    </nc-select>
                    <nc-button type="submit">
                        <template #icon @click.prevent="createField">
                            <content-save-outline-icon :size="24"/>
                        </template>
                        {{ t('CustomFieldAddLabel') }}
                    </nc-button>
                </form>
            </template>
        </nc-popover>
    </div>
</template>

<script>
    import PencilPlusIcon from '@icon/PencilPlus';
    import ContentSaveOutlineIcon from '@icon/ContentSaveOutline';
    import NcButton from '@nc/NcButton';
    import NcSelect from '@nc/NcSelect';
    import NcPopover from '@nc/NcPopover';
    import NcInputField from '@nc/NcInputField';
    import CogOutlineIcon from "vue-material-design-icons/CogOutline";
    import LabelOutlineIcon from "vue-material-design-icons/LabelOutline";
    import {options} from "@js/Vue/PasswordEditor/Mixins/CustomFieldType";

    export default {
        components: {
            PencilPlusIcon,
            ContentSaveOutlineIcon,
            NcButton,
            NcPopover,
            NcSelect,
            NcInputField,
            CogOutlineIcon,
            LabelOutlineIcon
        },
        emits     : ['create'],

        data() {
            return {
                label       : '',
                type        : options()[0],
                isActive    : false,
                selectOpen  : false,
                pendingField: null
            };
        },

        computed: {
            options
        },
        methods : {
            createField() {
                if(!this.$refs.form.reportValidity()) {
                    return false;
                }

                this.pendingField = {label: this.label, type: this.type.id, value: ''};

                this.label = '';
                this.type = this.options[0];
                this.isActive = false;

            },
            selectClosed() {
                requestAnimationFrame(() => {
                    this.selectOpen = false;
                });
            },
            processReturnFocus() {
                if(this.pendingField) {
                    this.$emit('create', this.pendingField);
                    this.pendingField = null;
                }
            }
        }
    };
</script>

<style scoped lang="scss">
.custom-field-container {
    padding : .25rem 0;
}

.custom-field-form {
    padding : .5rem;
}
</style>
<style lang="scss">
#vs-custom-field-type__listbox {
    z-index : 100001;
}
</style>