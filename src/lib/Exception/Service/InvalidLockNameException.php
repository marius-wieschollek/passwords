<?php
/*
 * @copyright 2026 Passwords App
 *
 * @author Marius David Wieschollek
 * @license AGPL-3.0
 *
 * This file is part of the Passwords App
 * created by Marius David Wieschollek.
 */

namespace OCA\Passwords\Exception\Service;

use Exception;
use Throwable;

class InvalidLockNameException extends Exception {

    const int EXCEPTION_CODE = 110;

    public function __construct(?Throwable $previous = null) {
        parent::__construct('Invalid lock name', static::EXCEPTION_CODE, $previous);
    }
}