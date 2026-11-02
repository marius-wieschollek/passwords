/*
 * @copyright 2026 Passwords App
 *
 * @author Marius David Wieschollek
 * @license AGPL-3.0
 *
 * This file is part of the Passwords App
 * created by Marius David Wieschollek.
 */

import {reactive} from "vue";

export default class PasswordEditHistory {
    #historyLimit;
    #history;
    #current;
    #index;
    #groupWindow;

    get history() {
        return this.#history;
    }

    constructor(model, config = {}) {
        this.#historyLimit = config.historyLimit ?? 10;
        this.#groupWindow = config.groupWindow ?? 5000;

        const revision = this.#clone(model);
        this.#history = reactive(new Map());
        this.#history.set(0, {id: 0, time: Date.now(), changes: [], model: revision, restored: false});
        this.#current = revision;
        this.#index = 0;
    }

    /**
     *
     * @param model the model to be recorded
     * @param force to record even if no changes were found
     * @param restored whether or not this revision is restoring fields
     */
    record(model, force = false, restored = false) {
        let revision = this.#clone(model);
        const changes = this.#diff(this.#current, model);

        if(!force && changes.length === 0) {
            return;
        }

        if(!force && this.#index !== 0) {
            let latest = this.#history.get(this.#index);

            if(latest.time >= Date.now() - this.#groupWindow && changes.every(key => latest.changes.includes(key))) {
                revision = {...latest.model, ...revision};

                this.#history.set(this.#index, {id: this.#index, time: latest.time, changes: latest.changes, model: revision, restored: false});
                this.#current = revision;
                return;
            }
        }

        this.#index++;
        this.#history.set(this.#index, {id: this.#index, time: Date.now(), changes, model: revision, restored});
        this.#current = revision;

        if(this.#history.size > this.#historyLimit) {
            this.#history.delete(this.#history.keys().next().value);
        }
    }

    rollback(index) {
        if(!this.#history.has(index)) return null;

        const item  = this.#history.get(index),
              model = this.#clone(item.model);

        this.record(model, true, true);

        return model;
    }


    #clone(model) {
        return JSON.parse(JSON.stringify(model));
    }

    #diff(base, object) {
        let keys        = new Set([...Object.keys(base), ...Object.keys(object)]),
            changedKeys = [];

        for(let key of keys) {
            if(!base.hasOwnProperty(key) || !object.hasOwnProperty(key)) {
                changedKeys.push(key);
                continue;
            }

            if(key === 'customFields') {
                if(JSON.stringify(base[key]) !== JSON.stringify(object[key])) {
                    changedKeys.push(key);
                }
                continue;
            }
            if(key === 'tags') {
                if(!this.#compareIds(base[key], object[key])) {
                    changedKeys.push(key);
                }
                continue;
            }

            if(base[key] !== object[key]) {
                changedKeys.push(key);
            }
        }

        return changedKeys;
    }

    #compareIds(a, b) {
        const left  = this.#idSet(a),
              right = this.#idSet(b);

        if(left.size !== right.size) {
            return false;
        }

        for(let id of left) {
            if(!right.has(id)) {
                return false;
            }
        }

        return true;
    }

    #idSet(list) {
        if(!Array.isArray(list)) {
            return new Set();
        }

        return new Set(list.map(item => item !== null && typeof item === 'object' ? item.id:item));
    }
}