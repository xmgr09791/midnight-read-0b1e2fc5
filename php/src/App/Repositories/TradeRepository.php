<?php
declare(strict_types=1);

namespace App\Repositories;

use App\Database\DB;
use PDO;

final class TradeRepository
{
    public static function insert(array $t): array
    {
        $pdo = DB::get();
        $stmt = $pdo->prepare("
            INSERT INTO trades (user_id, asset, direction, amount, entry_price, payout, start_time, end_time, status, profit)
            VALUES (:user_id, :asset, :direction, :amount, :entry_price, :payout, :start_time, :end_time, 'active', NULL)
        ");
        $stmt->execute([
            ':user_id' => $t['user_id'],
            ':asset' => $t['asset'],
            ':direction' => $t['direction'],
            ':amount' => $t['amount'],
            ':entry_price' => $t['entry_price'],
            ':payout' => $t['payout'],
            ':start_time' => $t['start_time'],
            ':end_time' => $t['end_time'],
        ]);
        $id = (int)$pdo->lastInsertId();
        return self::getById($id) ?? ['id' => $id] + $t;
    }

    public static function getById(int $id): ?array
    {
        $pdo = DB::get();
        $stmt = $pdo->prepare("SELECT * FROM trades WHERE id = ?");
        $stmt->execute([$id]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        return $row ?: null;
    }

    public static function getActiveByUser(int $userId): array
    {
        $pdo = DB::get();
        $stmt = $pdo->prepare("SELECT * FROM trades WHERE user_id = ? AND status = 'active' ORDER BY id DESC");
        $stmt->execute([$userId]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC) ?: [];
    }

    public static function updateResult(int $id, string $status, float $profit): void
    {
        $pdo = DB::get();
        $stmt = $pdo->prepare("UPDATE trades SET status = ?, profit = ? WHERE id = ?");
        $stmt->execute([$status, $profit, $id]);
    }
}
