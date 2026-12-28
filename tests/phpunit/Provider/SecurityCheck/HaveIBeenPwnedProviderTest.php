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

namespace OCA\Passwords\Provider\SecurityCheck;

use Exception;
use GuzzleHttp\RequestOptions;
use OCA\Passwords\Exception\SecurityCheck\InvalidHibpApiResponseException;
use OCA\Passwords\Helper\SecurityCheck\UserRulesSecurityCheck;
use OCA\Passwords\Services\CacheService;
use OCA\Passwords\Services\ConfigurationService;
use OCA\Passwords\Services\FileCacheService;
use OCA\Passwords\Services\LoggingService;
use OCP\Http\Client\IClient;
use OCP\Http\Client\IClientService;
use OCP\Http\Client\IResponse;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\MockObject\MockObject;
use PHPUnit\Framework\TestCase;

/**
 * Class HaveIBeenPwnedProviderTest
 *
 * @package OCA\Passwords\Provider\SecurityCheck
 */
class HaveIBeenPwnedProviderTest extends TestCase {

    const string STATUS_CACHE_KEY = 'HaveIBeenPwnedProvider::isAvailable';

    /**
     * @var LoggingService|MockObject
     */
    protected LoggingService|MockObject $logger;

    /**
     * @var IClientService|MockObject
     */
    protected IClientService|MockObject $httpClientService;

    /**
     * @var FileCacheService|MockObject
     */
    protected FileCacheService|MockObject $fileCacheService;

    /**
     * @var ConfigurationService|MockObject
     */
    protected ConfigurationService|MockObject $config;

    /**
     * @var CacheService|MockObject
     */
    protected CacheService|MockObject $cache;

    protected function setUp(): void {
        $this->logger            = $this->createMock(LoggingService::class);
        $this->httpClientService = $this->createMock(IClientService::class);
        $this->fileCacheService  = $this->createMock(FileCacheService::class);
        $this->config            = $this->createMock(ConfigurationService::class);
        $this->cache             = $this->createMock(CacheService::class);

        $this->fileCacheService->method('getCacheService')->willReturnSelf();
        $this->fileCacheService->method('hasFile')->willReturn(false);
        $this->config->method('getAppValue')->willReturnCallback(
            function(string $key, $default = null) {
                return $default;
            }
        );
    }

    /**
     * The HIBP api returns hundreds of hashes per range. The provider must not
     * keep all of them in memory when checking many different ranges.
     */
    public function testHashCacheDoesNotGrowUnbounded(): void {
        $this->mockHttpClient();
        $provider = $this->createProvider();

        for($i = 0; $i < 500; $i++) {
            $provider->isHashSecure(sha1('random-password-'.$i));
        }

        $rangeCache = (new \ReflectionProperty(HaveIBeenPwnedProvider::class, 'checkedRanges'))->getValue($provider)->getData();
        $hashCache  = (new \ReflectionProperty(AbstractSecurityCheckProvider::class, 'hashStatusCache'))->getValue($provider)->getData();

        $this->assertLessThanOrEqual(HaveIBeenPwnedProvider::RANGE_CACHE_SIZE, count($rangeCache));
        $this->assertLessThanOrEqual(AbstractSecurityCheckProvider::HASH_CACHE_SIZE, count($hashCache));
    }

    /**
     *
     */
    public function testCompromisedHashIsDetected(): void {
        $hash  = sha1('known-breached-password');
        $range = substr($hash, 0, 5);
        $this->mockHttpClient([$range => [$hash]]);
        $provider = $this->createProvider();

        $this->assertFalse($provider->isHashSecure($hash));
        $this->assertTrue($provider->isHashSecure(sha1('known-secure-password')));
    }

    /**
     * When the range cache evicts a range, the hashes of that range must be
     * fetched again instead of being reported as secure.
     */
    public function testCompromisedHashIsDetectedAfterRangeCacheEviction(): void {
        $range     = 'abcde';
        $hashOne   = $range.str_pad('1', 35, '0', STR_PAD_LEFT);
        $hashTwo   = $range.str_pad('2', 35, '0', STR_PAD_LEFT);
        $this->mockHttpClient([$range => [$hashOne, $hashTwo]]);
        $provider = $this->createProvider();

        $this->assertFalse($provider->isHashSecure($hashOne));

        for($i = 0; $i < HaveIBeenPwnedProvider::RANGE_CACHE_SIZE + 10; $i++) {
            $provider->isHashSecure(sha1('filler-password-'.$i));
        }

        $this->assertFalse($provider->isHashSecure($hashTwo));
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
            'ok'                 => [200, true],
            'not found'          => [404, false],
            'method not allowed' => [405, false],
            'rate limited'       => [429, false],
            'server error'       => [503, false],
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
               ->method('get')
               ->with(
                   $this->stringStartsWith('https://api.pwnedpasswords.com/range/'),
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
        $client->expects($this->once())->method('get')->willThrowException(new Exception('Connection timed out'));
        $this->httpClientService->method('newClient')->willReturn($client);
        $this->cache->expects($this->once())->method('set')->with(self::STATUS_CACHE_KEY, false, 300);
        $provider = $this->createProvider();

        $this->assertFalse($provider->isAvailable());
        $this->assertFalse($provider->isAvailable());
    }

    /**
     * An unavailable api must never cause a password to be reported as secure
     */
    public function testIsHashSecureThrowsWithoutRequestWhenUnavailable(): void {
        $this->cache->method('get')->willReturn(false);
        $this->httpClientService->expects($this->never())->method('newClient');

        $this->expectException(InvalidHibpApiResponseException::class);
        $this->createProvider()->isHashSecure(sha1('unchecked-password'));
    }

    /**
     * The failed lookup must not leave a "secure" status behind which is then
     * returned when the same hash is checked again.
     */
    public function testIsHashSecureThrowsAgainForSameHashWhenUnavailable(): void {
        $this->cache->method('get')->willReturn(false);
        $provider = $this->createProvider();
        $hash     = sha1('unchecked-password');

        try {
            $provider->isHashSecure($hash);
            $this->fail('The first check did not throw an exception');
        } catch(InvalidHibpApiResponseException) {
        }

        $this->expectException(InvalidHibpApiResponseException::class);
        $provider->isHashSecure($hash);
    }

    /**
     *
     */
    public function testGetHashRangeThrowsWithoutRequestWhenUnavailable(): void {
        $this->cache->method('get')->willReturn(false);
        $this->httpClientService->expects($this->never())->method('newClient');

        $this->expectException(InvalidHibpApiResponseException::class);
        $this->createProvider()->getHashRange('abcde');
    }

    /**
     * @param array $rangesWithHashes Map of range => list of full hashes in that range
     */
    protected function mockHttpClient(array $rangesWithHashes = []): void {
        $client = $this->createMock(IClient::class);
        $client->method('get')->willReturnCallback(
            function(string $uri) use ($rangesWithHashes) {
                $range = substr($uri, strrpos($uri, '/') + 1);
                $lines = [];
                if(isset($rangesWithHashes[ $range ])) {
                    foreach($rangesWithHashes[ $range ] as $hash) {
                        $lines[] = substr($hash, 5).':1';
                    }
                } else {
                    for($i = 0; $i < 500; $i++) {
                        $lines[] = str_pad(strtoupper(dechex(crc32($range.$i))), 35, '0', STR_PAD_LEFT).':1';
                    }
                }

                $response = $this->createMock(IResponse::class);
                $response->method('getStatusCode')->willReturn(200);
                $response->method('getBody')->willReturn(implode("\r\n", $lines)."\r\n");

                return $response;
            }
        );
        $this->httpClientService->method('newClient')->willReturn($client);
    }

    /**
     * @return HaveIBeenPwnedProvider
     */
    protected function createProvider(): HaveIBeenPwnedProvider {
        return new HaveIBeenPwnedProvider(
            $this->logger,
            $this->httpClientService,
            $this->fileCacheService,
            $this->config,
            $this->cache
        );
    }
}
