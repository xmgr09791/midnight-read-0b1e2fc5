<?php
declare(strict_types=1);

namespace App\Repositories;

use App\Database\DB;
use PDO;

final class UserRepository
{
    public const DEFAULT_USER_ID = 1;

    public static function ensureDefault(): void
    {
        $pdo = DB::get();
        $pdo->exec("INSERT INTO users (id, name, email, balance, demo_balance, is_admin) VALUES (1, 'Local User', NULL, 10000.0000, 10000.0000, 0)
                    ON DUPLICATE KEY UPDATE name=VALUES(name)");
    }

    public static function getById(int $id): ?array
    {
        $pdo = DB::get();
        $stmt = $pdo->prepare("SELECT * FROM users WHERE id = ?");
        $stmt->execute([$id]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        return $row ?: null;
    }

    public static function findByEmail(string $email): ?array
    {
        $pdo = DB::get();
        $stmt = $pdo->prepare("SELECT * FROM users WHERE email = ?");
        $stmt->execute([$email]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        return $row ?: null;
    }

    public static function create(string $name, string $email, string $passwordHash): int
    {
        $pdo = DB::get();
        $stmt = $pdo->prepare("INSERT INTO users (name, email, password_hash, balance, demo_balance, is_admin) VALUES (?, ?, ?, 10000.0000, 10000.0000, 0)");
        $stmt->execute([$name, $email, $passwordHash]);
        return (int)$pdo->lastInsertId();
    }

    public static function updateBalances(int $id, float $balance, float $demo): void
    {
        $pdo = DB::get();
        $stmt = $pdo->prepare("UPDATE users SET balance = ?, demo_balance = ? WHERE id = ?");
        $stmt->execute([$balance, $demo, $id]);
    }
}
