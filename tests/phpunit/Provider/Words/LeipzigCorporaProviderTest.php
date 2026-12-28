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

namespace OCA\Passwords\Provider\Words;

use Exception;
use GuzzleHttp\RequestOptions;
use OCA\Passwords\Helper\Words\SpecialCharacterHelper;
use OCA\Passwords\Services\CacheService;
use OCP\Http\Client\IClient;
use OCP\Http\Client\IClientService;
use OCP\Http\Client\IResponse;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\MockObject\MockObject;
use PHPUnit\Framework\TestCase;
use Random\Randomizer;

/**
 * Class LeipzigCorporaProviderTest
 *
 * @package OCA\Passwords\Provider\Words
 */
class LeipzigCorporaProviderTest extends TestCase {

    const string STATUS_CACHE_KEY = 'LeipzigCorporaProvider::isAvailable';

    /**
     * @var IClientService|MockObject
     */
    protected IClientService|MockObject $httpClientService;

    /**
     * @var CacheService|MockObject
     */
    protected CacheService|MockObject $cache;

    protected function setUp(): void {
        $this->httpClientService = $this->createMock(IClientService::class);
        $this->cache             = $this->createMock(CacheService::class);
    }

    /**
     * @return array<string, array{bool}>
     */
    public static function cachedStatusProvider(): array {
        return [
            'available'   => [true],
            'unavailable' => [false],
        ];
    }

    /**
     * @param bool $status
     */
    #[DataProvider('cachedStatusProvider')]
    public function testIsAvailableUsesCachedStatus(bool $status): void {
        $this->cache->expects($this->once())
                    ->method('get')
                    ->with(self::STATUS_CACHE_KEY)
                    ->willReturn($status);
        $this->cache->expects($this->never())->method('set');
        $this->httpClientService->expects($this->never())->method('newClient');
        $provider = $this->createProvider();

        $this->assertSame($status, $provider->isAvailable());
        $this->assertSame($status, $provider->isAvailable());
    }

    /**
     * @return array<string, array{int, bool}>
     */
    public static function statusCodeProvider(): array {
        return [
            'ok'           => [200, true],
            'not found'    => [404, false],
            'server error' => [503, false],
        ];
    }

    /**
     * The status must be requested once and then be remembered by the
     * provider, even if the cache does not store anything.
     *
     * @param int  $statusCode
     * @param bool $expected
     */
    #[DataProvider('statusCodeProvider')]
    public function testIsAvailableChecksApiOnceAndCachesStatus(int $statusCode, bool $expected): void {
        $response = $this->createMock(IResponse::class);
        $response->method('getStatusCode')->willReturn($statusCode);
        $client = $this->createMock(IClient::class);
        $client->expects($this->once())
               ->method('head')
               ->with(
                   LeipzigCorporaProvider::SERVICE_URL,
                   $this->callback(fn(array $options): bool => $options[ RequestOptions::TIMEOUT ] === 5)
               )
               ->willReturn($response);
        $this->httpClientService->method('newClient')->willReturn($client);
        $this->cache->method('get')->willReturn(null);
        $this->cache->expects($this->once())->method('set')->with(self::STATUS_CACHE_KEY, $expected, 300);
        $provider = $this->createProvider();

        $this->assertSame($expected, $provider->isAvailable());
        $this->assertSame($expected, $provider->isAvailable());
    }

    /**
     *
     */
    public function testIsAvailableCachesConnectionFailure(): void {
        $client = $this->createMock(IClient::class);
        $client->expects($this->once())->method('head')->willThrowException(new Exception('Connection timed out'));
        $this->httpClientService->method('newClient')->willReturn($client);
        $this->cache->expects($this->once())->method('set')->with(self::STATUS_CACHE_KEY, false, 300);
        $provider = $this->createProvider();

        $this->assertFalse($provider->isAvailable());
        $this->assertFalse($provider->isAvailable());
    }

    /**
     * @return LeipzigCorporaProvider
     */
    protected function createProvider(): LeipzigCorporaProvider {
        return new LeipzigCorporaProvider(
            $this->createMock(SpecialCharacterHelper::class),
            $this->httpClientService,
            new Randomizer(),
            $this->cache,
            'en'
        );
    }
}
