/*
 * @copyright 2023 Passwords App
 *
 * @author Marius David Wieschollek
 * @license AGPL-3.0
 *
 * This file is part of the Passwords App
 * created by Marius David Wieschollek.
 */

import LocalisationService from "@js/Services/LocalisationService";
import ToastService from "@js/Services/ToastService";
import {FilePickerClosed, getDialogBuilder, getFilePickerBuilder} from "@nextcloud/dialogs";
import {spawnDialog} from "@js/Helper/vue";
import LoggingService from "@js/Services/LoggingService";

export default new (class MessageService {
    /**
     *
     * @param notification
     */
    notification(notification) {
        return new Promise((resolve) => {
            ToastService.message(notification, {timeout: 10000}).then(resolve);
        });
    }

    /**
     *
     * @param message
     * @param title
     * @returns {Promise}
     */
    alert(message, title = "Alert") {
        return new Promise((resolve) => {
            message = LocalisationService.translateArray(message);
            title = LocalisationService.translateArray(title);

            getDialogBuilder(title)
                .setText(message)
                .setSeverity('warning')
                .addButton({
                               label   : LocalisationService.translate("Ok"),
                               callback: resolve,
                               variant : "primary"
                           })
                .build()
                .show();
        });
    }

    /**
     *
     * @param message
     * @param title
     * @returns {Promise}
     */
    info(message, title = "Info") {
        return new Promise((resolve) => {
            message = LocalisationService.translateArray(message);
            title = LocalisationService.translateArray(title);

            getDialogBuilder(title)
                .setText(message)
                .setSeverity('info')
                .addButton({
                               label   : LocalisationService.translate("Ok"),
                               callback: resolve,
                               variant : "primary"
                           })
                .build()
                .show();
        });
    }

    /**
     *
     * @param message
     * @param title
     * @param booleanResponse
     *
     * @return Promise<{Boolean}>
     */
    confirm(message, title = "Confirm", booleanResponse = false) {
        return new Promise((resolve, reject) => {
            message = LocalisationService.translateArray(message);
            title = LocalisationService.translateArray(title);
            let callback = function(success) {
                if(booleanResponse) {
                    resolve(success === true);
                } else {
                    success ? resolve({}):reject({});
                }
            };

            getDialogBuilder(title)
                .setText(message)
                .setSeverity('warning')
                .addButton({
                               label   : LocalisationService.translate("Cancel"),
                               callback: () => {
                                   callback(false);
                               },
                               variant : "error"
                           })
                .addButton({
                               label   : LocalisationService.translate("Ok"),
                               callback: () => {
                                   callback(true);
                               },
                               variant : "primary"
                           })
                .build()
                .show();
        });
    }

    /**
     *
     * @param message
     * @param title
     * @param placeholder
     * @param value
     * @param label
     * @param isPassword
     * @returns {Promise<any>}
     */
    prompt(
        label,
        title       = "Prompt",
        message     = null,
        placeholder = null,
        value       = null,
        isPassword  = false
    ) {
        return new Promise((resolve, reject) => {
            return this.form(
                {
                    input: {
                        label,
                        title,
                        value,
                        type       : isPassword ? 'password':'text',
                        placeholder: placeholder,
                        required   : true
                    }
                },
                title,
                message ?? title,
                'prompt',
                'small'
            ).then((data) => {
                resolve(data.input);
            }).catch(reject);
        });
    }

    /**
     *
     * @param {Object} form
     * @param {String} title
     * @param {String} message
     * @param {String} name
     * @param {String} size
     * @returns {Promise<any>}
     */
    form(form, title = "Form", message = "", name = "", size = 'large') {
        let id = `passwords-form-${Math.round(Math.random() * 10)}`;

        return new Promise(async (resolve, reject) => {
            spawnDialog(import(/* webpackChunkName: "Form" */ "@vue/Components/Form.vue"), {form, title, message, id, name, size})
                .then((data) => {
                    if(!data || data?.action !== 'submit') {
                        reject(data);
                    } else {
                        resolve(data.data);
                    }
                })
                .catch((data) => {reject(data);});
        });
    }

    /**
     *
     * @param title
     * @param mime
     * @param multiselect
     * @param allowDirectories
     * @returns {Promise<any>}
     */
    ncFilePicker(
        title            = "FilePickerDialogTitle",
        mime,
        multiselect      = false,
        allowDirectories = false
    ) {
        return new Promise((resolve) => {
            getFilePickerBuilder(LocalisationService.translate(title))
                .addButton({
                               label   : LocalisationService.translate("Cancel"),
                               variant : "error",
                               callback: () => {resolve();}
                           })
                .addButton({
                               label   : LocalisationService.translate("Ok"),
                               callback: (nodes) => {
                                   if(multiselect) {
                                       resolve(nodes);
                                       return;
                                   } else if(nodes[0]?.path) {
                                       resolve(nodes[0].path);
                                       return;
                                   }
                                   resolve();
                               },
                               variant : "primary"
                           })
                .allowDirectories(allowDirectories)
                .setMimeTypeFilter(mime)
                .setMultiSelect(multiselect)
                .build()
                .pick()
                .catch((error) => {
                    if(!(error instanceof FilePickerClosed)) LoggingService.error(error);
                    resolve();
                });
        });
    }

    /**
     *
     * @param title
     * @returns {*}
     */
    ncFolderPicker(title) {
        return this.ncFilePicker(title, "httpd/unix-directory", false, true);
    }

    /**
     * Sets the value of an input field because Nextcloud does not support this
     *
     * @param value
     * @private
     */
    _setDialogValue(value) {
        let $el = document.querySelectorAll(".oc-dialog-content input");
        if($el.length === 0) {
            setTimeout(() => {
                this._setDialogValue(value);
            }, 10);
        } else {
            $el.forEach((element) => {
                element.value = value;
            });
        }
    }

    /**
     * Sets the placeholder of an input field because Nextcloud does not support this
     *
     * @param value
     * @private
     */
    _setDialogPlaceholder(value) {
        let $el = document.querySelectorAll(".oc-dialog-content input");
        if($el.length === 0) {
            setTimeout(() => {
                this._setDialogPlaceholder(value);
            }, 10);
        } else {
            $el.forEach((element) => {
                element.setAttribute("placeholder", value);
            });
        }
    }
})();