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
    <div>
        <notes-editor v-model="notes"/>
    </div>
</template>

<script>
    import NotesEditor from "@vc/PasswordEdit/Notes/NotesEditor.vue";

    export default {
        components: {NotesEditor},

        emits: ['submit', 'update:modelValue'],

        props: {
            modelValue: {
                type: Object
            }
        },

        data() {
            return {
                notes: this.modelValue.notes
            };
        },

        watch: {
            notes(value) {
                if(value !== this.modelValue.notes) {
                    this.$emit('update:modelValue', {...this.modelValue, notes: value});
                }
            },
            'modelValue.notes'(value) {
                if(this.notes !== value) {
                    this.notes = value;
                }
            }
        }
    };
</script>

<style scoped lang="scss">

</style>