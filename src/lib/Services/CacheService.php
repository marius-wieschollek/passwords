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

namespace OCA\Passwords\Services;

use OCP\ICacheFactory;

class CacheService {

    protected const string CACHE_PREFIX = 'passwords/';

    /**
     * @param ICacheFactory $cacheFactory
     */
    public function __construct(protected ICacheFactory $cacheFactory) {
    }

    /**
     * @param string $key
     *
     * @return mixed
     */
    public function get(string $key): mixed {
        $cache = $this->cacheFactory->createDistributed(self::CACHE_PREFIX);

        return $cache->get($key);
    }

    /**
     * @param string $key
     * @param mixed  $value
     * @param int    $ttl
     *
     * @return bool
     */
    public function set(string $key, mixed $value, int $ttl = 0): bool {
        $cache = $this->cacheFactory->createDistributed(self::CACHE_PREFIX);

        return $cache->set($key, $value, $ttl);
    }

    /**
     * @param string $key
     *
     * @return mixed
     */
    public function getLocal(string $key): mixed {
        $cache = $this->cacheFactory->createLocal(self::CACHE_PREFIX);

        return $cache->get($key);
    }

    /**
     * @param string $key
     * @param mixed  $value
     * @param int    $ttl
     *
     * @return bool
     */
    public function setLocal(string $key, mixed $value, int $ttl = 0): bool {
        $cache = $this->cacheFactory->createLocal(self::CACHE_PREFIX);

        return $cache->set($key, $value, $ttl);
    }
}