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

use OCP\ICache;
use OCP\ICacheFactory;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\MockObject\MockObject;
use PHPUnit\Framework\TestCase;

/**
 * Class CacheServiceTest
 *
 * @package OCA\Passwords\Services
 */
class CacheServiceTest extends TestCase {

    const string CACHE_PREFIX = 'passwords/';

    /**
     * @var ICacheFactory|MockObject
     */
    protected ICacheFactory|MockObject $cacheFactory;

    /**
     * @var ICache|MockObject
     */
    protected ICache|MockObject $cache;

    /**
     * @var CacheService
     */
    protected CacheService $cacheService;

    protected function setUp(): void {
        $this->cacheFactory = $this->createMock(ICacheFactory::class);
        $this->cache        = $this->createMock(ICache::class);
        $this->cacheService = new CacheService($this->cacheFactory);
    }

    /**
     * @return array<string, array{string, string, string}>
     */
    public static function readMethodProvider(): array {
        return [
            'distributed' => ['get', 'createDistributed', 'createLocal'],
            'local'       => ['getLocal', 'createLocal', 'createDistributed'],
        ];
    }

    /**
     * @return array<string, array{string, string, string}>
     */
    public static function writeMethodProvider(): array {
        return [
            'distributed' => ['set', 'createDistributed', 'createLocal'],
            'local'       => ['setLocal', 'createLocal', 'createDistributed'],
        ];
    }

    /**
     * Callers rely on a cached false being different from the null of a cache miss,
     * so values must be returned with their type intact.
     *
     * @return array<string, array{string, string, mixed}>
     */
    public static function cachedValueProvider(): array {
        $values = [
            'cache miss' => null,
            'false'      => false,
            'true'       => true,
            'zero'       => 0,
            'string'     => 'value',
            'array'      => ['key' => 'value'],
        ];

        $cases = [];
        foreach(self::readMethodProvider() as $cacheLabel => [$method, $factoryMethod]) {
            foreach($values as $valueLabel => $value) {
                $cases["{$cacheLabel} / {$valueLabel}"] = [$method, $factoryMethod, $value];
            }
        }

        return $cases;
    }

    /**
     * @return array<string, array{string, string, bool}>
     */
    public static function writeResultProvider(): array {
        $cases = [];
        foreach(self::writeMethodProvider() as $cacheLabel => [$method, $factoryMethod]) {
            $cases["{$cacheLabel} / success"] = [$method, $factoryMethod, true];
            $cases["{$cacheLabel} / failure"] = [$method, $factoryMethod, false];
        }

        return $cases;
    }

    #[DataProvider('readMethodProvider')]
    public function testReadUsesMatchingCache(string $method, string $usedFactory, string $unusedFactory): void {
        $this->expectCacheCreation($usedFactory, $unusedFactory);
        $this->cache->expects($this->once())->method('get')->with('key')->willReturn('value');

        $this->assertSame('value', $this->cacheService->{$method}('key'));
    }

    #[DataProvider('cachedValueProvider')]
    public function testReadReturnsValueUnchanged(string $method, string $factoryMethod, mixed $value): void {
        $this->cacheFactory->method($factoryMethod)->willReturn($this->cache);
        $this->cache->method('get')->willReturn($value);

        $this->assertSame($value, $this->cacheService->{$method}('key'));
    }

    #[DataProvider('writeMethodProvider')]
    public function testWriteUsesMatchingCache(string $method, string $usedFactory, string $unusedFactory): void {
        $this->expectCacheCreation($usedFactory, $unusedFactory);
        $this->cache->expects($this->once())
                    ->method('set')
                    ->with('key', $this->identicalTo(false), 300)
                    ->willReturn(true);

        $this->assertTrue($this->cacheService->{$method}('key', false, 300));
    }

    #[DataProvider('writeMethodProvider')]
    public function testWriteUsesDefaultTtl(string $method, string $factoryMethod): void {
        $this->cacheFactory->method($factoryMethod)->willReturn($this->cache);
        $this->cache->expects($this->once())
                    ->method('set')
                    ->with('key', 'value', $this->identicalTo(0))
                    ->willReturn(true);

        $this->cacheService->{$method}('key', 'value');
    }

    #[DataProvider('writeResultProvider')]
    public function testWriteReturnsResultOfCache(string $method, string $factoryMethod, bool $result): void {
        $this->cacheFactory->method($factoryMethod)->willReturn($this->cache);
        $this->cache->method('set')->willReturn($result);

        $this->assertSame($result, $this->cacheService->{$method}('key', 'value'));
    }

    /**
     * @param string $usedFactory
     * @param string $unusedFactory
     */
    protected function expectCacheCreation(string $usedFactory, string $unusedFactory): void {
        $this->cacheFactory->expects($this->once())
                           ->method($usedFactory)
                           ->with(self::CACHE_PREFIX)
                           ->willReturn($this->cache);
        $this->cacheFactory->expects($this->never())->method($unusedFactory);
    }
}
