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
    <nc-select
            :input-label="t('Encryption')"
            :helper-text="t('Choose the encryption type for this password')"
            :options="options"
            :clearable="false"
            :reduce="o => o.id"
            v-model="value"
            required
    >
    </nc-select>
</template>

<script>
    import {NcSelect} from "@nextcloud/vue";
    import {translate} from "@js/Services/LocalisationService";
    import API from "@js/Helper/api";

    export default {
        components: {NcSelect},
        emits     : ['update:modelValue'],
        props     : {
            modelValue: String,
            share     : Object
        },
        data() {
            return {
                value: this.modelValue
            };
        },
        computed: {
            options() {
                let options = [{id: 'none', label: translate('On the Server')}];

                if(this.canUseCse) {
                    options.push({id: 'CSEv1r1', label: translate('Libsodium')});
                }

                return options;
            },
            canUseCse() {
                return this.share === null && API.hasEncryption;
            }
        },
        watch   : {
            value(value) {
                if(value !== this.modelValue) {
                    this.$emit('update:modelValue', value);
                }
            },
            modelValue(value) {
                this.value = value;
            },
            share(value) {
                if(value !== null) {
                    this.value = 'none';
                }
            }
        }
    };
</script>

<style scoped lang="scss">

</style>