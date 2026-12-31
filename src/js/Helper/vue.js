/*
 * @copyright 2026 Passwords App
 *
 * @author Marius David Wieschollek
 * @license AGPL-3.0
 *
 * This file is part of the Passwords App
 * created by Marius David Wieschollek.
 */


import {spawnDialog as ncSpawnDialog} from "@nextcloud/vue/functions/dialog";
import {createApp as vueCreateApp} from "vue";
import LocalisationService from "@js/Services/LocalisationService";
import LoggingService from "@js/Services/LoggingService";
import {getDialogBuilder} from "@nextcloud/dialogs";
import MessageService from "@js/Services/MessageService";

const dialogStatus = {
    counter: 0,
    dialogs: {}
};

function addGlobalHelpers(app) {
    app.config.globalProperties.t = (t, v) => { return LocalisationService.translate(t, v); };
    app.config.errorHandler = (error, instance, info) => {
        LoggingService.error(error);
        if(error?.name === 'ChunkLoadError') {
            MessageService.alert(['Unable to load {module}', {module: error.component ?? 'component'}], 'Network error');
        }
    };
}

function handleChunkLoadingError(e, reject, dialog = null) {
    LoggingService.error(e);

    let module = 'Dialog';
    if(e.component) {
        module = e.component;
    } else if(dialog && dialog.__file) {
        module = dialog.__file.substring(dialog.__file.lastIndexOf('/') + 1);
        module = module.substring(0, module.lastIndexOf('.'));
    }

    const message = LocalisationService.translate('Unable to load {module}', {module}),
          title   = LocalisationService.translate('Network error');

    getDialogBuilder(title)
        .setText(message)
        .setSeverity('warning')
        .addButton({label: LocalisationService.translate("Ok"), callback: () => {}, variant: "primary"})
        .build()
        .show()
        .catch(LoggingService.catch);

    if(reject) {
        reject(e);
    } else {
        throw e;
    }
}

function createApp(component, props) {
    const app = vueCreateApp(component, props);

    addGlobalHelpers(app);

    return app;
}

/**
 *
 * @param dialog
 * @param props
 * @param options
 * @returns {*}
 */
function spawnDialog(dialog, props = {}, options = {}) {
    dialogStatus.counter++;
    let id = `dialog-${dialogStatus.counter}-${Math.random()}`;

    props.onVnodeBeforeMount = (vnode) => {
        addGlobalHelpers(vnode.appContext.app);
        dialogStatus.dialogs[id] = vnode;
    };

    return new Promise(async (resolve, reject) => {
        if(dialog instanceof Promise) {
            try {
                let importedDialog = await dialog;
                dialog = importedDialog.default;
            } catch(e) {
                handleChunkLoadingError(e, reject, dialog);
                return;
            }
        }

        ncSpawnDialog(dialog, props, options)
            .then(resolve)
            .catch(e => handleChunkLoadingError(e, reject, dialog))
            .finally(() => {
                delete dialogStatus.dialogs[id];
            });
    });
}

function closeAllDialogs() {
    for(let id of Object.keys(dialogStatus.dialogs)) {
        try {
            dialogStatus.dialogs[id].props?.onClose();
        } catch(e) {
            LoggingService.error(e);
        }
    }
    dialogStatus.dialogs = {};
}

export {
    createApp,
    spawnDialog,
    closeAllDialogs
};