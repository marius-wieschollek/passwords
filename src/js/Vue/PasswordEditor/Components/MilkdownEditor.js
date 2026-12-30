/*
 * @copyright 2026 Passwords App
 *
 * @author Marius David Wieschollek
 * @license AGPL-3.0
 *
 * This file is part of the Passwords App
 * created by Marius David Wieschollek.
 */

import {CrepeBuilder} from "@milkdown/crepe/builder";
import LocalisationService from "@js/Services/LocalisationService";
import {mdiHelpCircleOutline} from "@mdi/js";
import UtilityService from "@js/Services/UtilityService";
import {listItem} from "@milkdown/crepe/feature/list-item";
import {toolbar} from "@milkdown/crepe/feature/toolbar";
import {topBar} from "@milkdown/crepe/feature/top-bar";
import {linkTooltip} from "@milkdown/crepe/feature/link-tooltip";
import {table} from "@milkdown/crepe/feature/table";
import {cursor} from "@milkdown/crepe/feature/cursor";
import {codeMirror} from "@milkdown/crepe/feature/code-mirror";
import {imageBlock} from "@milkdown/crepe/feature/image-block";
import {placeholder} from "@milkdown/crepe/feature/placeholder";
import {markRaw} from "vue";
import LoggingService from "@js/Services/LoggingService";
import MessageService from "@js/Services/MessageService";
import {replaceAll} from "@milkdown/kit/utils";
import {languages} from '@codemirror/language-data';

export default class MilkdownEditor {
    #ready;
    #editor;

    constructor() {
        this.#editor = null;
        this.#ready = false;
    }

    async create(root, defaultValue, callback) {
        const crepeBuilder = new CrepeBuilder({root, defaultValue});

        crepeBuilder
            .addFeature(listItem)
            .addFeature(toolbar)
            .addFeature(topBar, this.#getTopBarConfig())
            .addFeature(linkTooltip)
            .addFeature(table)
            .addFeature(cursor)
            .addFeature(codeMirror, this.#getCodeMirrorConfig())
            .addFeature(imageBlock, this.#getImageBlockConfig())
            .addFeature(placeholder, this.#getPlaceholderConfig())
            .on(listener => listener.markdownUpdated((ctx, markdown) => {callback(markdown);}));

        try {
            const editor = await crepeBuilder.create();
            this.#editor = markRaw(editor);
            this.#ready = true;
            return true;
        } catch(e) {
            LoggingService.error(e);
            MessageService.alert(['Unable to load {module}', {module: 'Milkdown'}], 'Network error');
        }

        return false;
    }

    destroy() {
        if(this.#ready) {
            this.#editor.destroy().catch(LoggingService.catch);
        }
    }

    setText(text) {
        if(this.#ready) {
            this.#editor.action(replaceAll(text));
        }
    }

    #getTopBarConfig() {
        return {
            headingOptions: [
                {label: LocalisationService.translate('NotesEditorParagraph'), level: null},
                {label: LocalisationService.translate('NotesEditorHeading1'), level: 1},
                {label: LocalisationService.translate('NotesEditorHeading2'), level: 2},
                {label: LocalisationService.translate('NotesEditorHeading3'), level: 3},
                {label: LocalisationService.translate('NotesEditorHeading4'), level: 4},
                {label: LocalisationService.translate('NotesEditorHeading5'), level: 5},
                {label: LocalisationService.translate('NotesEditorHeading6'), level: 6}
            ],
            buildTopBar   : (builder) => {
                builder
                    .addGroup('help', LocalisationService.translate('Help'))
                    .addItem('help', {
                        icon  : `<svg fill="currentColor" class="material-design-icon__svg" width="24" height="24" viewBox="0 0 24 24"><path d="${mdiHelpCircleOutline}"></path></svg>`,
                        active: () => false,
                        onRun : () => {
                            let url = UtilityService.generateUrl('/apps/passwords/#/help/Passwords%2FMarkdown-Notes');
                            UtilityService.openLink(url);
                        }
                    });
            }
        };
    }

    #getPlaceholderConfig() {
        return {
            text: LocalisationService.translate('Take some notes'),
            mode: 'block'
        };
    }

    #getCodeMirrorConfig() {
        return {
            languages,
            searchPlaceholder: LocalisationService.translate('NotesEditorSearchLanguage'),
            noResultText     : LocalisationService.translate('NotesEditorNoResult'),
            copyText         : LocalisationService.translate('Copy'),
            previewLabel     : LocalisationService.translate('Preview'),
            previewToggleText: (previewOnlyMode) => LocalisationService.translate(previewOnlyMode ? 'Edit':'Hide')
        };
    }

    #getImageBlockConfig() {
        return {
            blockUploadPlaceholderText : LocalisationService.translate('NotesEditorPasteURL'),
            inlineUploadPlaceholderText: LocalisationService.translate('NotesEditorPasteURL'),
            blockCaptionPlaceholderText: LocalisationService.translate('NotesEditorAddImageCaption'),
            inlineConfirmButton        : LocalisationService.translate('Confirm'),
            blockConfirmButton         : LocalisationService.translate('Confirm')
        };
    }
}