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
    <div class="password-edit-custom-fields">
        <template v-for="(customField, index) in customFields" :key="customField.id">
            <generic-custom-field
                    v-model="customFields[index].model"
                    :id="customField.id"
                    :autofocus="autofocusId === customField.id"
                    @delete="deleteCustomField(customField.id)"
                    v-if="customField.model.type !== 'secret' && customField.model.type !== 'file' && (customField.model.type !== 'data' || showDataOption)"
            />
            <password-custom-field
                    v-model="customFields[index].model"
                    :id="customField.id"
                    :autofocus="autofocusId === customField.id"
                    @delete="deleteCustomField(customField.id)"
                    v-else-if="customField.model.type === 'secret'"
            />
            <file-custom-field
                    v-model="customFields[index].model"
                    :id="customField.id"
                    :autofocus="autofocusId === customField.id"
                    @delete="deleteCustomField(customField.id)"
                    v-else-if="customField.model.type === 'file'"
            />
        </template>

        <new-custom-field v-on:create="addCustomField" v-if="canAddNewField"/>
        <input type="text" ref="validity" name="validity" tabindex="-1" aria-hidden="true"/>
    </div>
</template>

<script>
    import NewCustomField from "@vc/PasswordEditor/CustomFields/NewCustomField.vue";
    import UuidHelper from "@js/Helper/UuidHelper";
    import GenericCustomField from "@vc/PasswordEditor/CustomFields/GenericCustomField.vue";
    import PasswordCustomField from "@vc/PasswordEditor/CustomFields/PasswordCustomField.vue";
    import FileCustomField from "@vc/PasswordEditor/CustomFields/FileCustomField.vue";
    import {showDataOption} from "@js/Vue/PasswordEditor/Mixins/CustomFieldType";
    import MessageService from "@js/Services/MessageService";
    import LoggingService from "@js/Services/LoggingService";

    const JSON_MAX_LIMIT = 10240;

    export default {
        components: {FileCustomField, PasswordCustomField, GenericCustomField, NewCustomField},
        emits     : ['update:modelValue'],
        inject    : ['dragService'],
        props     : {
            modelValue: Array
        },
        data() {
            return {
                customFields: [],
                autofocusId : null,
                warnTime    : null
            };
        },
        mounted() {
            this.customFields = this.makeCustomFields(this.modelValue);
        },

        computed: {
            showDataOption,
            canAddNewField() {
                return this.customFields.length < 20;
            }
        },
        methods : {
            addCustomField(data) {
                let id = UuidHelper.generate();
                this.customFields.push({id, model: data});
                this.autofocusId = id;
            },
            deleteCustomField(id) {
                this.customFields = this.customFields.filter((customField) => customField.id !== id);
            },
            makeCustomFields(value) {
                let customFields = [];

                for(let index in value) {
                    let field = this.modelValue[index];
                    if(!field || !field.hasOwnProperty('label') || !field.hasOwnProperty('value') || !field.hasOwnProperty('type')) {
                        continue;
                    }

                    let id;
                    if(this.customFields[index] && this.customFields[index].model.label === field.label && this.customFields[index].model.value === field.value) {
                        id = this.customFields[index].id;
                    } else {
                        id = UuidHelper.generate();
                    }

                    customFields.push({id, model: {...field}});
                }

                return customFields;
            },
            flattenCustomFields(value) {
                let customFields = [];

                for(let field of value) {
                    customFields.push(field.model);
                }

                return customFields;
            },
            checkHardLimits(json) {
                if(json.length > JSON_MAX_LIMIT) {
                    this.$refs.validity.setCustomValidity('CustomFieldsJsonTooLongError');
                    if(Date.now() - 5000 > this.warnTime) {
                        this.warnTime = Date.now();

                        MessageService
                            .alert('CustomFieldsJsonTooLongError')
                            .catch(LoggingService.catch);
                    }
                } else {
                    this.$refs.validity.setCustomValidity('');
                }
            }
        },
        watch   : {
            customFields: {
                deep: true,
                handler(value) {
                    let flatValue  = this.flattenCustomFields(value),
                        jsonString = JSON.stringify(flatValue);
                    this.checkHardLimits(jsonString);

                    if(jsonString !== JSON.stringify(this.modelValue)) {
                        this.$emit('update:modelValue', flatValue);
                    }
                    this.dragService.setCustomFields(value);
                }
            },
            modelValue(value) {
                this.customFields = this.makeCustomFields(value);
                this.dragService.setCustomFields(this.customFields);
            }
        }
    };
</script>

<style scoped lang="scss">
.password-edit-custom-fields {
    display : contents;

    input[name="validity"] {
        position : absolute;
        display  : none;
    }
}
</style>