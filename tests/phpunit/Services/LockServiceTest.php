<?php
/**
 * This file is part of the Passwords App
 * created by Marius David Wieschollek
 * and licensed under the AGPL.
 */

namespace OCA\Passwords\Services;

use Exception;
use OCA\Passwords\Encryption\Object\SseV1Encryption;
use OCA\Passwords\Exception\Service\InvalidLockNameException;
use OCA\Passwords\Helper\Settings\UserSettingsHelper;
use OCA\Passwords\Helper\User\DeleteUserDataHelper;
use OCA\Passwords\Db\SessionMapper;
use OCA\Passwords\Services\Object\ChallengeService;
use OCA\Passwords\Services\Object\FolderService;
use OCA\Passwords\Services\Object\KeychainService;
use OCA\Passwords\Services\Object\PasswordService;
use OCA\Passwords\Services\Object\ShareService;
use OCA\Passwords\Services\Object\TagService;
use OCP\AppFramework\Utility\ITimeFactory;
use OCP\Lock\ILockingProvider;
use OCP\Security\ICrypto;
use OCP\Security\ISecureRandom;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\MockObject\MockObject;
use PHPUnit\Framework\TestCase;
use ReflectionMethod;

/**
 * Class LockServiceTest
 *
 * Nextcloud's database locking provider stores lock names in oc_file_locks.key,
 * a varchar(64). Longer names are silently truncated on insert but released by
 * their full name, so the lock is never released and blocks until its TTL expires.
 *
 * @package OCA\Passwords\Services
 */
class LockServiceTest extends TestCase {

    const int MAX_LOCK_NAME_LENGTH = 64;

    /**
     * @var MockObject|ConfigurationService
     */
    protected $config;

    /**
     * @var MockObject|ILockingProvider
     */
    protected $lockingProvider;

    /**
     * @var LockService
     */
    protected LockService $lockService;

    protected function setUp(): void {
        $this->config          = $this->createMock(ConfigurationService::class);
        $this->lockingProvider = $this->createMock(ILockingProvider::class);
        $this->config->method('getSystemValueBool')->willReturn(true);

        $this->lockService = new LockService(
            $this->config,
            $this->lockingProvider,
            $this->createMock(ITimeFactory::class)
        );
    }

    /**
     * @return array<string, array{string}>
     */
    public static function invalidLockNameProvider(): array {
        return [
            'empty'          => [''],
            'one char over'  => [str_repeat('a', self::MAX_LOCK_NAME_LENGTH + 1)],
            'old key lock'   => ['passwords/SSEv1r1/GenerateUserKey/'.sha1('admin')],
        ];
    }

    /**
     * @return array<string, array{string}>
     */
    public static function lockMethodProvider(): array {
        return [
            'acquireLock' => ['acquireLock'],
            'releaseLock' => ['releaseLock'],
            'isLocked'    => ['isLocked'],
        ];
    }

    /**
     * @return array<string, array{string, string}>
     */
    public static function invalidLockNameForMethodProvider(): array {
        $cases = [];
        foreach(self::lockMethodProvider() as $methodLabel => [$method]) {
            foreach(self::invalidLockNameProvider() as $nameLabel => [$name]) {
                $cases["{$methodLabel} / {$nameLabel}"] = [$method, $name];
            }
        }

        return $cases;
    }

    #[DataProvider('invalidLockNameForMethodProvider')]
    public function testRejectsInvalidLockNames(string $method, string $name): void {
        $this->lockingProvider->expects($this->never())->method($this->anything());

        $this->expectException(InvalidLockNameException::class);

        $this->lockService->{$method}($name);
    }

    #[DataProvider('lockMethodProvider')]
    public function testAcceptsLockNameOfMaximumLength(string $method): void {
        $name = str_repeat('a', self::MAX_LOCK_NAME_LENGTH);
        $this->lockingProvider->expects($this->once())
                              ->method($method)
                              ->with($name, ILockingProvider::LOCK_EXCLUSIVE);

        $this->lockService->{$method}($name);
    }

    /**
     * The user key lock must fit into oc_file_locks.key, and the account reset must
     * release exactly the lock that key generation acquires.
     *
     * @throws Exception
     */
    public function testUserKeyLockNameFitsAndMatchesResetRelease(): void {
        $userId = 'a-user-id-that-is-much-longer-than-usual@ldap.example.com';

        $acquired = $this->captureUserKeyLockNames($userId);
        $released = $this->captureResetLockName($userId);

        $this->assertCount(1, $acquired['acquire']);
        $this->assertSame($acquired['acquire'], $acquired['release'], 'Key generation must release the lock it acquired');
        $this->assertLessThanOrEqual(self::MAX_LOCK_NAME_LENGTH, strlen($acquired['acquire'][0]));
        $this->assertSame($acquired['acquire'][0], $released, 'Account reset must release the key generation lock');
    }

    public function testUserKeyLockNameIsUniquePerUser(): void {
        $this->assertNotSame(
            $this->captureUserKeyLockNames('max')['acquire'][0],
            $this->captureUserKeyLockNames('erika')['acquire'][0]
        );
    }

    /**
     * @param string $userId
     *
     * @return array{acquire: string[], release: string[]}
     */
    protected function captureUserKeyLockNames(string $userId): array {
        $names       = ['acquire' => [], 'release' => []];
        $lockService = $this->createMock(LockService::class);
        $lockService->method('acquireLock')->willReturnCallback(function (string $name) use (&$names) {
            $names['acquire'][] = $name;
        });
        $lockService->method('releaseLock')->willReturnCallback(function (string $name) use (&$names) {
            $names['release'][] = $name;
        });

        $config = $this->createMock(ConfigurationService::class);
        $config->method('hasUserValue')->willReturn(false);
        $secureRandom = $this->createMock(ISecureRandom::class);
        $secureRandom->method('generate')->willReturn(str_repeat('k', SseV1Encryption::MINIMUM_KEY_LENGTH));
        $environment = $this->createMock(EnvironmentService::class);
        $environment->method('getUserId')->willReturn($userId);

        $encryption = new SseV1Encryption(
            $this->createMock(ICrypto::class),
            $secureRandom,
            $config,
            $environment,
            $lockService
        );

        (new ReflectionMethod($encryption, 'generateUserKey'))->invoke($encryption, $userId);

        return $names;
    }

    /**
     * @param string $userId
     *
     * @return string
     */
    protected function captureResetLockName(string $userId): string {
        $released    = null;
        $lockService = $this->createMock(LockService::class);
        $lockService->expects($this->once())->method('releaseLock')->willReturnCallback(function (string $name) use (&$released) {
            $released = $name;
        });

        $environment = $this->createMock(EnvironmentService::class);
        $environment->method('getUserId')->willReturn($userId);

        $helper = new DeleteUserDataHelper(
            $this->createMock(TagService::class),
            $this->createMock(ShareService::class),
            $this->createMock(SessionMapper::class),
            $this->createMock(UserSettingsHelper::class),
            $this->createMock(FolderService::class),
            $this->createMock(ConfigurationService::class),
            $environment,
            $this->createMock(PasswordService::class),
            $this->createMock(KeychainService::class),
            $lockService,
            $this->createMock(ChallengeService::class),
        );

        (new ReflectionMethod($helper, 'deleteLocks'))->invoke($helper, $userId);

        return $released;
    }
}
