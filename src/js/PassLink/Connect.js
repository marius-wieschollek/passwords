import {spawnDialog} from "@js/Helper/vue";

export default new class Connect {
    async initialize(hasLink = true, hasCode = true, protocol = 'ext+passlink') {
        spawnDialog(import(/* webpackChunkName: "ConnectClient" */ '@vue/Dialog/ConnectClient.vue'), {hasLink, hasCode, protocol});
    }
};