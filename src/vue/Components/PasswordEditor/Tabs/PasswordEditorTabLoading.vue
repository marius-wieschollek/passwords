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
    <div class="passwords-editor-loading">
        <nc-loading-icon :size="64" />
    </div>
</template>

<script>
    import NcLoadingIcon from '@nc/NcLoadingIcon';

    export default {
        components: {NcLoadingIcon}
    };
</script>

<style scoped lang="scss">
.passwords-editor-loading {
    margin-top : 1rem;
}
</style>