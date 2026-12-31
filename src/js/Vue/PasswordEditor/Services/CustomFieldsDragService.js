/*
 * @copyright 2021 Passwords App
 *
 * @author Marius David Wieschollek
 * @license AGPL-3.0
 *
 * This file is part of the Passwords App
 * created by Marius David Wieschollek.
 */

export default class CustomFieldsDragService {
    #dragEndEvent;
    #customFields;
    #currentFieldId;
    #preventEventDefault;

    /**
     */
    constructor() {
        this.#currentFieldId = null;
        this.#customFields = [];
        this.#dragEndEvent = (e) => {this.end();}
        this.#preventEventDefault = (e) => {e.preventDefault();}
    }

    /**
     * Set the current custom fields array
     *
     * @param {Array<{Object}>} customFields
     */
    setCustomFields(customFields) {
        this.#customFields = customFields;
    }

    /**
     * Check if the given field is currently used for drag and drop
     *
     * @param {String} id
     * @returns {Boolean}
     */
    isCurrent(id) {
        return this.#currentFieldId === id
    }

    /**
     * Start drag and drop for the given field
     *
     * @param {DragEvent} e
     * @param {String} currentFieldId
     * @param {Element} element
     */
    start(e, currentFieldId, element) {
        e.dataTransfer.effectAllowed = 'all';
        e.dataTransfer.dropEffect = 'move';
        e.dataTransfer.setDragImage(element, 32, 32);
        e.dataTransfer.setData( 'application/x-passwords-field', '');

        this.#currentFieldId = currentFieldId;
        document.addEventListener('dragend', this.#dragEndEvent, {passive: true});
        document.addEventListener('drop', this.#preventEventDefault);
        document.addEventListener('dragover', this.#preventEventDefault);
    }

    /**
     * Register drag and drop entering a custom field
     *
     * @param {DragEvent} e
     * @param {String} fieldId
     */
    dragenter(e, fieldId) {
        if(this.#currentFieldId && !this.isCurrent(fieldId)) {
            this.#move(this.#customFields, this.#currentFieldId, fieldId);
        }
    }

    /**
     * End drag and drop
     */
    end() {
        this.#currentFieldId = null;
        document.removeEventListener('dragend', this.#dragEndEvent);
        document.removeEventListener('drop', this.#preventEventDefault);
        document.removeEventListener('dragover', this.#preventEventDefault);
    }

    /**
     * Moves the object to the position of target
     *
     * @param {Array<{Object}>} customFields
     * @param {String} sourceId
     * @param {String} targetId
     * @private
     */
    #move(customFields, sourceId, targetId) {
        let sourceIndex = customFields.findIndex((field) => field.id === sourceId);
        if(sourceIndex === -1) return;

        const sourceFields = customFields.splice(sourceIndex, 1),
              sourceField = sourceFields[0];

        let targetIndex = customFields.findIndex((field) => field.id === targetId);
        if(targetIndex !== -1) {
            if(targetIndex >= sourceIndex) targetIndex++;
            customFields.splice(targetIndex, 0, sourceField);
        } else {
            customFields.push(sourceField);
        }
    }
}