<template>
    <component :is="tag"
               :type="type"
               :value="userInput"
               ref="field"
               :placeholder="getPlaceholder"
               :title="getTitle"
               @input="inputEvent()"/>
</template>

<script>
    import LocalisationService from "@js/Services/LocalisationService";

    export default {
        emits: ['update:modelValue'],
        props   : {
            variables  : {
                type     : Object,
                'default': () => { return {}; }
            },
            title      : {
                type     : String,
                'default': null
            },
            modelValue      : {
                type     : String,
                'default': ''
            },
            placeholder: {
                type     : String,
                'default': null
            },
            type       : {
                type     : String,
                'default': 'text'
            },
            tag        : {
                type     : String,
                'default': 'input'
            }
        },
        data() {
            return {
                userInput: this.modelValue
            }
        },
        computed: {
            getPlaceholder() {
                return this.placeholder ? LocalisationService.translate(this.placeholder, this.variables):false;
            },
            getTitle() {
                return this.title ? LocalisationService.translate(this.title, this.variables):false;
            }
        },
        methods : {
            inputEvent() {
                this.$emit('update:modelValue', this.$refs.field.value)
            }
        },
        watch: {
            modelValue(value) {
                this.$refs.field.value = value;
                this.userInput = value;
            }
        }
    }
</script>

<style scoped>

</style>