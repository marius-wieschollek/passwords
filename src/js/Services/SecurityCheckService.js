/*
 * @copyright 2026 Passwords App
 *
 * @author Marius David Wieschollek
 * @license AGPL-3.0
 *
 * This file is part of the Passwords App
 * created by Marius David Wieschollek.
 */

import ClientService from "@js/Services/ClientService";

export default new class SecurityCheckService {
    /**
     * @type Object<String, Boolean>
     */
    #cache;
    /**
     * @type {HashService}
     */
    #hashService;

    constructor() {
        this.#cache = {};
        this.#hashService = ClientService.getClient().getInstance('service.hash');
    }

    /**
     *
     * @param {String} value
     * @returns {Promise<Boolean>}
     */
    async check(value) {
        let hash = await this.#hashService.getHash(value);

        if(this.#cache.hasOwnProperty(hash)) {
            return this.#cache[hash];
        }

        let breachedHashes = await this.#hashService.getBreachedHashes(hash.substring(0, 5));

        for(let breachedHash of breachedHashes) {
            this.#cache[breachedHash] = true;
        }

        if(!this.#cache.hasOwnProperty(hash)) {
            this.#cache[hash] = false;
        }

        return this.#cache[hash];
    }
};