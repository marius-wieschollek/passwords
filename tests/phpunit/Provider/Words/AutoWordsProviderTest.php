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
use OCA\Passwords\Services\LoggingService;
use PHPUnit\Framework\MockObject\MockObject;
use PHPUnit\Framework\TestCase;

/**
 * Class AutoWordsProviderTest
 *
 * @package OCA\Passwords\Provider\Words
 */
class AutoWordsProviderTest extends TestCase {

    const array LEIPZIG_RESULT = ['words' => ['leipzig'], 'password' => 'Leipzig'];
    const array LOCAL_RESULT   = ['words' => ['local'], 'password' => 'Local'];
    const array RANDOM_RESULT  = ['words' => ['random'], 'password' => 'Random'];

    /**
     * @var LeipzigCorporaProvider|MockObject
     */
    protected LeipzigCorporaProvider|MockObject $leipzig;

    /**
     * @var LocalWordsProvider|MockObject
     */
    protected LocalWordsProvider|MockObject $local;

    /**
     * @var RandomCharactersProvider|MockObject
     */
    protected RandomCharactersProvider|MockObject $random;

    /**
     * @var LoggingService|MockObject
     */
    protected LoggingService|MockObject $logger;

    /**
     * @var AutoWordsProvider
     */
    protected AutoWordsProvider $provider;

    protected function setUp(): void {
        $this->leipzig  = $this->createMock(LeipzigCorporaProvider::class);
        $this->local    = $this->createMock(LocalWordsProvider::class);
        $this->random   = $this->createMock(RandomCharactersProvider::class);
        $this->logger   = $this->createMock(LoggingService::class);
        $this->provider = new AutoWordsProvider($this->leipzig, $this->local, $this->random, $this->logger);
    }

    /**
     *
     */
    public function testUsesLeipzigWhenAvailable(): void {
        $this->leipzig->method('isAvailable')->willReturn(true);
        $this->leipzig->expects($this->once())->method('getWords')->with(2, true, false)->willReturn(self::LEIPZIG_RESULT);
        $this->local->expects($this->never())->method('getWords');
        $this->random->expects($this->never())->method('getWords');

        $this->assertSame(self::LEIPZIG_RESULT, $this->provider->getWords(2, true, false));
    }

    /**
     *
     */
    public function testSkipsLeipzigWhenUnavailable(): void {
        $this->leipzig->method('isAvailable')->willReturn(false);
        $this->leipzig->expects($this->never())->method('getWords');
        $this->local->method('isAvailable')->willReturn(true);
        $this->local->expects($this->once())->method('getWords')->with(2, true, false)->willReturn(self::LOCAL_RESULT);
        $this->logger->expects($this->never())->method('logException');

        $this->assertSame(self::LOCAL_RESULT, $this->provider->getWords(2, true, false));
    }

    /**
     *
     */
    public function testFallsBackToLocalWhenLeipzigFails(): void {
        $exception = new Exception('Connection timed out');
        $this->leipzig->method('isAvailable')->willReturn(true);
        $this->leipzig->method('getWords')->willThrowException($exception);
        $this->local->method('isAvailable')->willReturn(true);
        $this->local->method('getWords')->willReturn(self::LOCAL_RESULT);
        $this->logger->expects($this->once())->method('logException')->with($exception);

        $this->assertSame(self::LOCAL_RESULT, $this->provider->getWords(2, true, false));
    }

    /**
     *
     */
    public function testFallsBackToRandomWhenOthersUnavailable(): void {
        $this->leipzig->method('isAvailable')->willReturn(false);
        $this->leipzig->expects($this->never())->method('getWords');
        $this->local->method('isAvailable')->willReturn(false);
        $this->local->expects($this->never())->method('getWords');
        $this->random->expects($this->once())->method('getWords')->with(2, true, false)->willReturn(self::RANDOM_RESULT);

        $this->assertSame(self::RANDOM_RESULT, $this->provider->getWords(2, true, false));
    }
}
