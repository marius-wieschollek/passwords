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
          class="passwords-editor-general"
          ref="form"
    >
        <password-property v-model="password"/>
        <text-property v-model="username" label="UsernamePropertyLabel" placeholder="UsernamePropertyPlaceholder" maxlength="64"/>
        <text-property v-model="label" label="LabelPropertyLabel" placeholder="LabelPropertyPlaceholder" maxlength="64"/>
        <url-property v-model="url"/>
        <tags-property v-model="tags"/>
        <custom-fields-list v-model="customFields"/>

    </form>
</template>


<script>
    import PasswordProperty from "@vc/PasswordEditor/Properties/PasswordProperty.vue";
    import TextProperty from "@vc/PasswordEditor/Properties/TextProperty.vue";
    import TagsProperty from "@vc/PasswordEditor/Properties/TagsProperty.vue";
    import UrlProperty from "@vc/PasswordEditor/Properties/UrlProperty.vue";
    import CustomFieldsList from "@vc/PasswordEditor/CustomFields/CustomFieldsList.vue";

    export default {
        components: {CustomFieldsList, UrlProperty, TagsProperty, TextProperty, PasswordProperty},
        props     : {
            modelValue: {
                type: Object
            }
        },

        emits: ['submit', 'validity', 'update:modelValue'],

        data() {
            return {
                password    : this.modelValue.password,
                username    : this.modelValue.username,
                label       : this.modelValue.label,
                url         : this.modelValue.url,
                tags        : this.modelValue.tags,
                customFields: this.modelValue.customFields
            };
        },

        mounted() {
            this.$nextTick(() => {
                this.reportValidity();
            });
        },

        beforeUnmount() {
            this.reportValidity();
        },

        methods: {
            reportValidity() {
                let validity = this.$refs.form.reportValidity();
                this.$emit('validity', validity);
                return validity;
            },
            emitUpdate(properties) {
                this.$emit('update:modelValue', {...this.modelValue, ...properties});
                this.$nextTick(() => {
                    this.$emit('validity', this.$refs.form.checkValidity());
                });
            }
        },
        watch  : {
            modelValue: {
                deep: true,
                handler(value) {
                    this.password = value.password;
                    this.username = value.username;
                    this.label = value.label;
                    this.url = value.url;
                    this.tags = value.tags;
                    this.customFields = value.customFields;
                }
            },
            password(password) {
                if(password !== this.modelValue.password) {
                    this.emitUpdate({password});
                }
            },
            username(username) {
                if(username !== this.modelValue.username) {
                    this.emitUpdate({username});
                }
            },
            label(label) {
                if(label !== this.modelValue.label) {
                    this.emitUpdate({label});
                }
            },
            url(url) {
                if(url !== this.modelValue.url) {
                    this.emitUpdate({url});
                }
            },
            tags(tags) {
                if(tags !== this.modelValue.tags) {
                    this.emitUpdate({tags});
                }
            },
            customFields(customFields) {
                if(JSON.stringify(customFields) !== JSON.stringify(this.modelValue.customFields)) {
                    this.emitUpdate({customFields});
                }
            }
        }
    };
</script>

<style scoped lang="scss">
.passwords-editor-general {
    display               : grid;
    grid-template-columns : minmax(0, 1fr) minmax(0, 1fr);
    grid-row-gap          : 1rem;
    grid-column-gap       : 1rem;


    @media (max-width : $width-small) {
        grid-template-columns : 1fr;
    }
}
</style>