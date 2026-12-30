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
     * @returns {Promise<Object>}
     */
    async check(value) {
        let hash = await this.#hashService.getHash(value);

        if(this.#cache.hasOwnProperty(hash)) {
            return this.#makeResult(this.#cache[hash], hash);
        }

        let breachedHashes = await this.#hashService.getBreachedHashes(hash.substring(0, 5));

        for(let breachedHash of breachedHashes) {
            this.#cache[breachedHash] = true;
        }

        if(!this.#cache.hasOwnProperty(hash)) {
            this.#cache[hash] = false;
        }

        return this.#makeResult(this.#cache[hash], hash);
    }

    /**
     *
     * @param {Boolean} breached
     * @param {String} hash
     * @returns {{breached: boolean, hash: string, status: number, statusCode: string}}
     */
    #makeResult(breached, hash) {
        return {
            breached,
            hash,
            status    : breached ? 2:0,
            statusCode: breached ? 'BREACHED':'GOOD'
        };
    }
};