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
    <div class="password-form-field-wrapper password-form-tags-wrapper">
        <translate tag="label" for="password-tags" say="Tags" icon="tags" class="area-label"/>
        <tags id="password-tags" class="area-input" v-bind:modelValue="modelValue" v-on:update:modelValue="update" :no-wrap="true" />
    </div>
</template>

<script>
    import Translate from "@vc/Translate";
    import Tags from "@vc/Tags";

    export default {
        components: {Translate, Tags},
        emits: ['update:modelValue'],
        props     : {
            modelValue: {
                type   : [Array, Object],
                default: () => {
                    return [];
                }
            }
        },
        methods: {
            update (modelValue) {
                this.$emit('update:modelValue', modelValue);
            }
        }
    };
</script>