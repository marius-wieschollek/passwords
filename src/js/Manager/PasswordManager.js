import API from '@js/Helper/api';
import Events from '@js/Classes/Events';
import ToastService from "@js/Services/ToastService";
import FolderManager from "@js/Manager/FolderManager";
import MessageService from "@js/Services/MessageService";
import UtilityService from "@js/Services/UtilityService";
import LoggingService from "@js/Services/LoggingService";
import {emitMultiple} from "@js/Helper/event-bus";
import {spawnDialog} from "@js/Helper/vue";
import SettingsService from "@js/Services/SettingsService";

/**
 *
 */
class PasswordManager {

    /**
     *
     * @param folder
     * @param tag
     * @returns {Promise}
     */
    async createPassword(folder = null, tag = null) {
        let properties = this.#createBlankPassword(folder, tag ? [tag]:[]),
            _success   = async (p) => {await this.#createPasswordFromData(p);};

        this.#spawnPasswordDialog({properties, _success});
    }

    /**
     *
     * @param password
     * @returns {Promise}
     */
    editPassword(password) {
        return new Promise((resolve, reject) => {
            const _success = async (editedPassword) => {
                editedPassword = UtilityService.mergeObject(password, editedPassword);
                if(!editedPassword.label) API._generatePasswordTitle(editedPassword);
                if(password.password !== editedPassword.password) {
                    editedPassword.edited = new Date();
                } else {
                    editedPassword.edited = password.edited;
                }

                try {
                    let updateResult = await API.updatePassword(editedPassword);
                    editedPassword.revision = updateResult.revision;
                    editedPassword.updated = new Date();

                    if(typeof editedPassword.customFields === 'string') editedPassword.customFields = JSON.parse(editedPassword.customFields);
                } catch(e) {
                    LoggingService.error(e);
                    throw new Error('Saving password failed');
                }

                try {
                    let updatedPassword = await API.showPassword(editedPassword.id, 'model+tags');

                    editedPassword.hash = updatedPassword.hash;
                    editedPassword.status = updatedPassword.status;
                    editedPassword.statusCode = updatedPassword.statusCode;
                    editedPassword.tags = updatedPassword.tags;
                } catch(e) {
                    LoggingService.error(e);
                }

                ToastService.success('Password saved');
                Events.fire('password.updated', editedPassword);
                emitMultiple(['passwords:password:updated', 'passwords:item:updated'], editedPassword);
                resolve(editedPassword);
            };

            this.#spawnPasswordDialog({properties: UtilityService.cloneObject(password), title: 'Edit password', _success, _fail: reject});
        });
    }

    /**
     *
     * @param password
     * @return {Promise<unknown>}
     */
    clonePassword(password) {
        let properties = UtilityService.cloneObject(password);
        delete properties.id;
        delete properties.hash;
        delete properties.status;
        delete properties.statusCode;
        delete properties.revision;
        properties.updated = new Date();
        properties.created = new Date();
        properties.edited = new Date();
        properties.password = '';
        properties.share = null;
        properties.shares = {};
        properties.shared = false;

        for(let customField of properties.customFields) {
            if(customField.type === 'secret') {
                customField.value = '';
            }
        }

        const _success = async (p) => {
            await this.#createPasswordFromData(p);
        };


        if(properties.hasOwnProperty('tags')) {
            this.#spawnPasswordDialog({properties, _success});

        } else {
            API.showPassword(password.id, '+tags')
               .then((model) => {
                   properties.tags = model.tags;
                   this.#spawnPasswordDialog({properties, _success});
               });
        }
    }

    /**
     *
     * @param password
     * @param folder
     * @returns {Promise<any>}
     */
    movePassword(password, folder = null) {
        return new Promise(async (resolve, reject) => {
            let folderModel = null;
            if(folder === null) {
                folderModel = await FolderManager.selectFolder(password.folder);
                folder = folderModel.id;
            }
            if(password.id === folder || password.folder === folder) {
                reject(password);
                return;
            }

            if(password.hidden) {
                if(folderModel === null) {
                    folderModel = await API.showFolder(folder);
                }

                if(!folderModel.hidden) {
                    password.hidden = false;
                }
            }

            let originalFolder = password.folder;
            password.folder = folder;
            API.updatePassword(password)
               .then((d) => {
                   password.revision = d.revision;
                   password.updated = new Date();
                   Events.fire('password.updated', password);
                   emitMultiple(['passwords:password:updated', 'passwords:item:updated'], password);
                   ToastService.info('Password moved');
                   resolve(password);
               })
               .catch((e) => {
                   LoggingService.error(e);
                   ToastService.error('Moving password failed');
                   password.folder = originalFolder;
                   reject(password);
               });
        });
    }

    /**
     *
     * @param password
     * @returns {Promise}
     */
    updatePassword(password) {
        return new Promise((resolve, reject) => {
            API.updatePassword(password)
               .then((d) => {
                   password.revision = d.revision;
                   password.updated = new Date();
                   Events.fire('password.updated', password);
                   emitMultiple(['passwords:password:updated', 'passwords:item:updated'], password);
                   resolve(password);
               })
               .catch((e) => {
                   LoggingService.error(e);
                   reject(password);
               });
        });
    }

    /**
     *
     * @param password
     * @param confirm
     * @returns {Promise}
     */
    deletePassword(password, confirm = true) {
        return new Promise((resolve, reject) => {
            if(!confirm || !password.trashed) {
                API.deletePassword(password.id, password.revision)
                   .then((d) => {
                       password.trashed = true;
                       password.updated = new Date();
                       password.revision = d.revision;
                       if(password.hidden) this.deletePassword(password, false);
                       Events.fire('password.deleted', password);
                       emitMultiple(['passwords:password:deleted', 'passwords:password:updated', 'passwords:item:updated'], password);
                       ToastService.info('Password deleted');
                       resolve(password);
                   })
                   .catch((e) => {
                       if(e.id && e.id === 'f281915e') {
                           password.trashed = true;
                           password.updated = new Date();
                           if(password.hidden) this.deletePassword(password, false);
                           Events.fire('password.deleted', password);
                           emitMultiple(['passwords:password:deleted', 'passwords:password:updated', 'passwords:item:updated'], password);
                           resolve(password);
                       } else {
                           ToastService.error('Deleting password failed');
                           reject(password);
                       }
                   });
            } else {
                MessageService.confirm('Do you want to delete the password', 'Delete password')
                              .then(() => { this.deletePassword(password, false); })
                              .catch(() => {reject(password);});
            }
        });
    }

    /**
     *
     * @param password
     * @returns {Promise}
     */
    restorePassword(password) {
        return new Promise((resolve, reject) => {
            if(password.trashed) {
                API.restorePassword(password.id)
                   .then((d) => {
                       password.trashed = false;
                       password.revision = d.revision;
                       Events.fire('password.restored', password);
                       emitMultiple(['passwords:password:updated', 'passwords:item:updated'], password);
                       ToastService.info('Password restored');
                       resolve(password);
                   })
                   .catch(() => {
                       ToastService.error('Restoring password failed');
                       reject(password);
                   });
            } else {
                reject(password);
            }
        });
    }

    /**
     *
     * @param password
     * @param revision
     * @param confirm
     * @returns {Promise<any>}
     */
    restoreRevision(password, revision, confirm = true) {
        return new Promise((resolve, reject) => {
            if(password.revision === revision.id) reject(new Error('Revision is current revision'));

            if(!confirm) {
                API.restorePassword(password.id, revision.id)
                   .then((d) => {
                       password = UtilityService.mergeObject(password, revision);
                       password.id = d.id;
                       password.updated = new Date();
                       password.revision = d.revision;
                       Events.fire('password.restored', password);
                       emitMultiple(['passwords:password:updated', 'passwords:item:updated'], password);
                       ToastService.info('Revision restored');
                       resolve(password);
                   })
                   .catch((e) => {
                       ToastService.error('Restoring revision failed');
                       reject(e);
                   });
            } else {
                MessageService.confirm('Do you want to restore the revision?', 'Restore revision')
                              .then(() => { this.restoreRevision(password, revision, false).then(resolve).catch(reject); })
                              .catch(() => {reject(new Error('User aborted revision restore'));});
            }
        });
    }

    // noinspection JSMethodCanBeStatic
    /**
     *
     * @param password
     * @param revision
     *
     * @returns {Promise}
     */
    async viewRevision(password, revision) {
        spawnDialog(import(/* webpackChunkName: "ViewRevision" */ '@vue/Dialog/ViewRevision.vue'), {password, revision});
    }

    #createBlankPassword(folderId = null, tags) {
        let cseType = SettingsService.get('user.encryption.cse') === 1 ? 'CSEv1r1':'none',
            folder  = folderId ?? '00000000-0000-0000-0000-000000000000';

        return {
            cseType,
            username    : '',
            password    : '',
            label       : '',
            url         : '',
            folder,
            notes       : '',
            favorite    : false,
            customFields: [],
            shares      : {},
            tags,
            hidden      : false,
            share       : null,
            shared      : false,
            edited      : new Date(),
            created     : new Date(),
            updated     : new Date()
        };
    }

    /**
     *
     * @param password
     * @returns {Promise<any>}
     */
    async #createPasswordFromData(password) {
        try {
            let newPassword = await API.createPassword(password);

            password.tags = newPassword.tags;
            password.id = newPassword.id;
            password._encrypted = password.cseKey?.length > 0;
            password.cseKey = newPassword.cseKey;
            password.cseType = newPassword.cseType;
            password.status = 3;
            password.statusCode = 'NOT_CHECKED';
            password.editable = true;
            password.revision = newPassword.revision;
            password.edited = password.created = password.updated = UtilityService.getTimestamp();
            if(!password.label) API._generatePasswordTitle(password);
            password = await API._processPassword(password);
        } catch(e) {
            LoggingService.error(e);
            throw new Error('Saving password failed');
        }

        try {
            let updatedPassword = await API.showPassword(password.id, 'model+tags');

            password.hash = updatedPassword.hash;
            password.status = updatedPassword.status;
            password.statusCode = updatedPassword.statusCode;
            password.tags = updatedPassword.tags;
        } catch(e) {
            LoggingService.error(e);
        }
        ToastService.success('Password created');
        Events.fire('password.created', password);
        emitMultiple(['passwords:password:created', 'passwords:password:updated', 'passwords:item:updated'], password);

        return password;
    }

    /**
     *
     * @param properties
     */
    #spawnPasswordDialog(properties) {
        spawnDialog(import(/* webpackChunkName: "PasswordEditor" */ '@vue/Dialog/PasswordEditor.vue'), properties);
    }
}

export default new PasswordManager();