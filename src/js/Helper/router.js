import {createRouter, createWebHashHistory} from 'vue-router';
import SectionTags from '@vue/Section/Tags';
import SectionRecent from '@vue/Section/Recent';
import SectionFolders from '@vue/Section/Folders';
import SectionFavorites from '@vue/Section/Favorites';
import LoggingService from "@js/Services/LoggingService";
import MessageService from "@js/Services/MessageService";
import LocalisationService from "@js/Services/LocalisationService";

const SectionTrash = () => import(/* webpackChunkName: "TrashSection" */ '@vue/Section/Trash');

const SectionSecurity = () => import(/* webpackChunkName: "SecuritySection" */ '@vue/Section/Security');

const SectionSearch = () => import(/* webpackChunkName: "SearchSection" */ '@vue/Section/Search');

const SectionShared = () => import(/* webpackChunkName: "SharedSection" */ '@vue/Section/Shared');

const SectionAuthorize = () => import(/* webpackChunkName: "AuthorizeSection" */ '@vue/Section/Authorize');

const SectionHelp = () => import(/* webpackChunkName: "HelpSection" */ '@vue/Section/Help');

const SectionBackup = async () => {
    let section      = import(/* webpackChunkName: "BackupSection" */ '@vue/Section/Backup'),
        translations = LocalisationService.loadSection('backups');

    await Promise.all([section, translations]);

    return section;
};

const SectionSettings = async () => {
    let section      = import(/* webpackChunkName: "SettingsSection" */ '@vue/Section/Settings'),
        translations = LocalisationService.loadSection('settings');

    await Promise.all([section, translations]);

    return section;
};

const SectionApps = async () => {
    let section      = import(/* webpackChunkName: "AppsSection" */ '@vue/Section/Apps'),
        translations = LocalisationService.loadSection('apps');

    await Promise.all([section, translations]);

    return section;
};

const router = createRouter(
    {
        history: createWebHashHistory(),
        routes : [
            {name: 'Folders', path: '/folders/:folder?', components: {main: SectionFolders}},
            {name: 'Tags', path: '/tags/:tag?', components: {main: SectionTags}},
            {name: 'Recent', path: '/recent', components: {main: SectionRecent}},
            {name: 'Favorites', path: '/favorites', components: {main: SectionFavorites}},
            {name: 'Shares', path: '/shared/:type?', components: {main: SectionShared}},
            {name: 'Security', path: '/security/:status?', components: {main: SectionSecurity}},
            {name: 'Search', path: '/search/:query?', components: {main: SectionSearch}},
            {name: 'Trash', path: '/trash', components: {main: SectionTrash}},
            {name: 'Settings', path: '/settings', components: {main: SectionSettings}},
            {name: 'Authorize', path: '/authorize/:target?', components: {main: SectionAuthorize}},
            {name: 'Backup', path: '/backup/:action?', components: {main: SectionBackup}},
            {name: 'Help', path: '/help/:page?', components: {main: SectionHelp}},
            {name: 'Apps and Extensions', path: '/apps', components: {main: SectionApps}}
        ]
    }
);

router.onError((error, to) => {
    LoggingService.error(error);
    MessageService
        .alert(['Unable to load {module}', {module: to.name}], 'Network error')
        .finally(() => router.push('/'));
});

function getRouteParameter(name) {
    let params = router.currentRoute?.value?.params || {};

    if(!params.hasOwnProperty(name) || params[name] === '' || params[name] === undefined) {
        return null;
    }

    return params[name];
}

export default router;

export {
    router,
    getRouteParameter
};