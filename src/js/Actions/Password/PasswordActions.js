/*
 * @copyright 2023 Passwords App
 *
 * @author Marius David Wieschollek
 * @license AGPL-3.0
 *
 * This file is part of the Passwords App
 * created by Marius David Wieschollek.
 */

import PrintPasswordAction from "@js/Actions/Password/PrintPasswordAction";
import PasswordManager from "@js/Manager/PasswordManager";
import AddTagAction from "@js/Actions/Password/AddTagAction";
import ToastService from "@js/Services/ToastService";
import UtilityService from "@js/Services/UtilityService";
import LocalisationService from "@js/Services/LocalisationService";
import LoggingService from "@js/Services/LoggingService";
import {spawnDialog} from "@js/Helper/vue";
import {subscribe, unsubscribe} from "@js/Helper/event-bus";

export default class PasswordActions {
    #password;
    #eventListener;

    get password() {
        return this.#password;
    }

    constructor(password) {
        this.#password = password;
        this.#eventListener = (d) => {this.updatePassword(d);};
        subscribe('passwords:password:updated', this.#eventListener);
    }

    destroyAction() {
        unsubscribe('passwords:password:updated', this.#eventListener);
    }

    updatePassword(password) {
        if(this.#password.id === password.id) {
            this.#password = password;
        }
    }

    print() {
        let printer = new PrintPasswordAction(this.#password);
        printer.print().catch(LoggingService.exception);
    }

    async favorite(status = null) {
        let oldStatus = this.#password.favorite === true;
        if(status !== null) {
            this.#password.favorite = status === true;
        } else {
            this.#password.favorite = !this.#password.favorite;
        }

        try {
            await PasswordManager.updatePassword(this.#password);
        } catch(e) {
            this.#password.favorite = oldStatus;
            LoggingService.error(e);
        }

        return this.#password;
    }

    edit() {
        if(!this.#password.editable) {
            ToastService.error('PasswordNotEditableError');
            return new Promise((resolve) => resolve(this.#password));
        }
        return PasswordManager.editPassword(this.#password);
    }

    clone() {
        PasswordManager.clonePassword(this.#password);
    }

    delete() {
        return PasswordManager.deletePassword(this.#password);
    }

    move(folder = null) {
        return PasswordManager.movePassword(this.#password, folder);
    }

    async addTag(tag) {
        let action = new AddTagAction(this.#password);
        this.#password = await action.addTag(tag);
        return this.#password;
    }

    async qrcode() {
        spawnDialog(
            import(/* webpackChunkName: "QrCode" */ '@vue/Dialog/QrCode.vue'),
            {password: this.#password}
        );
    }

    async openUrl() {
        UtilityService.openLink(this.#password.url);
    }

    async openChangePasswordPage() {
        spawnDialog(
            import(/* webpackChunkName: "ChangePasswordPage" */ '@vue/Dialog/ChangePasswordPage.vue'),
            {password: this.#password}
        );
    }

    clipboard(attribute) {
        let message = 'Error copying {element} to clipboard';
        if(!this.#password.hasOwnProperty(attribute) || this.#password[attribute].length === 0) {
            message = 'ClipboardCopyEmpty';
        } else {
            if(UtilityService.copyToClipboard(this.#password[attribute])) message = '{element} was copied to clipboard';
        }

        ToastService.info([message, {element: LocalisationService.translate(attribute.capitalize())}]);
    }
}