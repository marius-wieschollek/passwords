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
    <qrcode-vue
            class="passwords-qr-code"
            :style="style"
            :value="text"
            :foreground="color"
            :size="codeSize"
            :background="bgColor"
            level="H"
    />
</template>

<script>
    import QrcodeVue from 'qrcode.vue';
    import SettingsService from "@js/Services/SettingsService";

    export default {
        components: {QrcodeVue},

        props   : {
            text: {
                type: String
            },
            size: {
                type   : Number,
                default: 256
            }
        },
        computed: {
            color() {
                return SettingsService.get('server.theme.color.background.text');
            },
            bgColor() {
                return SettingsService.get('server.theme.color.background');
            },
            style() {
                return {
                    'border-color': this.bgColor,
                    width         : `${this.size}px`,
                    height        : `${this.size}px`
                };
            },
            codeSize() {
                return this.size - 8;
            }
        }
    };
</script>

<style lang="scss">
.passwords-qr-code {
    border : 4px solid transparent;
}
</style>