/*
 * @copyright 2026 Passwords App
 *
 * @author Marius David Wieschollek
 * @license AGPL-3.0
 *
 * This file is part of the Passwords App
 * created by Marius David Wieschollek.
 */


import SettingsService from "@js/Services/SettingsService";
import {translate} from "@js/Services/LocalisationService";

const showDataOption = function() {
    return SettingsService.get('client.ui.custom.fields.show.hidden', false);
}
const options = function() {
    let options = [
        {
            id   : 'text',
            label: translate('Text')
        },
        {
            id   : 'secret',
            label: translate('Secret')
        },
        {
            id   : 'email',
            label: translate('Email')
        },
        {
            id   : 'url',
            label: translate('Website')
        },
        {
            id   : 'file',
            label: translate('File')
        }
    ];

    if(showDataOption()) {
        options.push(
            {
                id   : 'data',
                label: translate('Data')
            }
        );
    }

    return options;
}

export {
    showDataOption,
    options,
}