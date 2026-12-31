/*
 * @copyright 2026 Passwords App
 *
 * @author Marius David Wieschollek
 * @license AGPL-3.0
 *
 * This file is part of the Passwords App
 * created by Marius David Wieschollek.
 */

const isPasswordShared = function(password) {
    return password.shared ||
           password.share !== null ||
           (password.shares && Object.keys(password.shares).length !== 0);
};

export {isPasswordShared};