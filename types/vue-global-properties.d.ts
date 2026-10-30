/*
 * @copyright 2026 Passwords App
 *
 * @author Marius David Wieschollek
 * @license AGPL-3.0
 *
 * This file is part of the Passwords App
 * created by Marius David Wieschollek.
 */

import LocalisationService from '@js/Services/LocalisationService';

declare module 'vue' {
    interface ComponentCustomProperties {
        t: typeof LocalisationService.translate;
    }
}

export {};