/*
 * @copyright 2026 Passwords App
 *
 * @author Marius David Wieschollek
 * @license AGPL-3.0
 *
 * This file is part of the Passwords App
 * created by Marius David Wieschollek.
 */

import LocalisationService from "@js/Services/LocalisationService";
import MessageService from "@js/Services/MessageService";
import LoggingService from "@js/Services/LoggingService";
import ClientService from "@js/Services/ClientService";
import DeferredActivationService from "@js/Services/DeferredActivationService";
import ToastService from "@js/Services/ToastService";
import UtilityService from "@js/Services/UtilityService";
import SettingsService from "@js/Services/SettingsService";
import SecurityCheckService from "@js/Services/SecurityCheckService";
import PasswordManager from "@js/Manager/PasswordManager";
import FolderManager from "@js/Manager/FolderManager";
import TagManager from "@js/Manager/TagManager";
import BatchActionManager from "@js/Manager/BatchActionManager";

export default new class DeveloperToolsService {
    #components;

    constructor() {
        this.#components = new Map();
    }

    localisation() {
        return LocalisationService;
    }

    messages() {
        return MessageService;
    }

    toasts() {
        return ToastService;
    }

    logging() {
        return LoggingService;
    }

    client() {
        return ClientService.getClient();
    }

    legacyClient() {
        return ClientService.getLegacyClient();
    }

    das() {
        return DeferredActivationService;
    }

    utility() {
        return UtilityService;
    }

    settings() {
        return SettingsService;
    }

    securityCheck() {
        return SecurityCheckService;
    }

    passwordManager() {
        return PasswordManager;
    }

    folderManager() {
        return FolderManager;
    }

    tagManager() {
        return TagManager;
    }

    batchActions() {
        return BatchActionManager;
    }

    addComponent(name, component) {
        if(APP_NIGHTLY || APP_ENVIRONMENT === 'development') {
            this.#components.set(name, component);
        }
    }

    removeComponent(name) {
        if(this.#components.has(name)) {
            this.#components.delete(name);
        }
    }

    component(name) {
        if(this.#components.has(name)) {
            return this.#components.get(name);
        }

        return null;
    }
};