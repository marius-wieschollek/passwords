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
          v-on:submit.prevent="submitAction()"
          v-on:keydown.ctrl.s.prevent.stop="submitAction()"
          class="password-edit-general"
    >
        <password-property v-model="password"/>

    </form>
</template>


<script>
    import PasswordProperty from "@vc/PasswordEdit/Properties/PasswordProperty.vue";

    export default {
        components: {PasswordProperty},
        props     : {
            modelValue: {
                type: Object
            }
        },

        emits: ['submit', 'update:modelValue'],

        data() {
            return {
                password: this.modelValue.password
            };
        },

        methods: {
            submitAction() {
                this.$emit('submit');
            }
        },
        watch  : {
            password(value) {
                if(value !== this.modelValue.password) {
                    this.$emit('update:modelValue', {...this.modelValue, password: value});
                }
            }
        }
    };
</script>

<style scoped lang="scss">
.password-edit-general {
    display               : grid;
    grid-template-columns : 1fr 1fr;
}
</style>