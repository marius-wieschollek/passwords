/*
 * @copyright 2023 Passwords App
 *
 * @author Marius David Wieschollek
 * @license AGPL-3.0
 *
 * This file is part of the Passwords App
 * created by Marius David Wieschollek.
 */
import SettingsService from '@js/Services/SettingsService';
import Dashboard  from "@vue/Dashboard/Dashboard";
import ClientService from "@js/Services/ClientService";
import {createApp} from "@js/Helper/vue";

export default class Dependencies {

    get api() {
        return ClientService.getLegacyClient();
    }

    get clientService() {
        return ClientService;
    }

    get settingsService() {
        return SettingsService;
    }

    get dashboardWidget() {
        return Dashboard;
    }

    createVueApp(c,p) {
        return createApp(c,p);
    }
}