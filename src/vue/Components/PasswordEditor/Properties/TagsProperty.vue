<!--
  - @copyright 2023 Passwords App
  -
  - @author Marius David Wieschollek
  - @license AGPL-3.0
  -
  - This file is part of the Passwords App
  - created by Marius David Wieschollek.
  -->

<template>
    <tags id="password-tags" class="area-input" v-bind:modelValue="modelValue" v-on:update:modelValue="update" :no-wrap="true"/>
</template>

<script>
    import Tags from "@vc/Tags";

    export default {
        components: {Tags},
        emits     : ['update:modelValue'],
        props     : {
            modelValue: {
                type   : [Array, Object],
                default: () => {
                    return [];
                }
            }
        },
        methods   : {
            update(modelValue) {
                this.$emit('update:modelValue', modelValue);
            }
        }
    };
</script>

<style lang='scss' scoped>
#password-tags {
    padding-right : .25rem;
}
</style>