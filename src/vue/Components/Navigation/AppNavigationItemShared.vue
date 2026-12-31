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
    <app-navigation-item :name="t('Shares')" :to="{ name: 'Shares'}" :allowCollapse="true" :open="open" :exact="true">
        <template #icon>
            <account-plus-outline-icon :size="20"/>
        </template>
        <template #default>
            <app-navigation-item :name="t('Shared with you')" :to="{ name: 'Shares', params: {type: '0'}}" :exact="true">
                <template #icon>
                    <account-outline-icon :size="20"/>
                </template>
            </app-navigation-item>
            <app-navigation-item :name="t('Shared by you')" :to="{ name: 'Shares', params: {type: '1'}}" :exact="true">
                <template #icon>
                    <account-group-outline-icon :size="20"/>
                </template>
            </app-navigation-item>
        </template>
    </app-navigation-item>
</template>
<script>
    import AppNavigationItem from "@vc/Navigation/AppNavigationItem";
    import AccountOutlineIcon from "@icon/AccountOutline";
    import AccountGroupOutlineIcon from "@icon/AccountGroupOutline";
    import AccountPlusOutlineIcon from "@icon/AccountPlusOutline";

    export default {
        components: {AppNavigationItem, AccountOutlineIcon, AccountPlusOutlineIcon, AccountGroupOutlineIcon},
        data() {
            return {
                open: false
            };
        },
        mounted() {
            this.open = this.$route.name === 'Shares';
        }
    };
</script>
