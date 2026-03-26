<?php
declare(strict_types=1);

namespace App\Services;

use App\Repositories\UserRepository;
use App\Repositories\TradeRepository;
use App\Database\DB;

final class TradingState
{
    public static function init(): void
    {
        if (session_status() !== \PHP_SESSION_ACTIVE) {
            session_start();
        }
        $_SESSION['isDemo'] = $_SESSION['isDemo'] ?? true;
        // Ensure default user exists in DB
        UserRepository::ensureDefault();
    }

    public static function setDemo(bool $isDemo): void
    {
        self::init();
        $_SESSION['isDemo'] = $isDemo;
    }

    public static function placeTrade(string $direction, float $amount, int $expirySeconds, float $entryPrice, float $payout, string $asset): array
    {
        self::init();
        $userId = UserRepository::DEFAULT_USER_ID;
        $user = UserRepository::getById($userId);
        if (!$user) {
            return ['error' => 'User not found'];
        }
        $balKey = $_SESSION['isDemo'] ? 'demo_balance' : 'balance';
        $bal = (float)$user[$balKey];
        if ($amount <= 0 || $amount > $bal) {
            return ['error' => 'Invalid amount or insufficient balance'];
        }

        // Deduct balance
        $newBalance = $bal - $amount;
        $balance = (float)$user['balance'];
        $demo = (float)$user['demo_balance'];
        if ($_SESSION['isDemo']) {
            $demo = $newBalance;
        } else {
            $balance = $newBalance;
        }
        UserRepository::updateBalances($userId, $balance, $demo);

        $t = [
            'user_id' => $userId,
            'asset' => $asset,
            'direction' => $direction,
            'amount' => $amount,
            'entry_price' => $entryPrice,
            'payout' => (int)$payout,
            'start_time' => (int)(microtime(true) * 1000),
            'end_time' => (int)(microtime(true) * 1000) + $expirySeconds * 1000,
        ];
        $row = TradeRepository::insert($t);
        // Normalize keys to previous shape
        return [
            'id' => (string)$row['id'],
            'direction' => $row['direction'],
            'amount' => (float)$row['amount'],
            'entryPrice' => (float)$row['entry_price'],
            'expirySeconds' => $expirySeconds,
            'startTime' => (int)$row['start_time'],
            'endTime' => (int)$row['end_time'],
            'payout' => (int)$row['payout'],
            'status' => $row['status'],
            'asset' => $row['asset'],
        ];
    }

    public static function settleExpired(float $currentPrice): void
    {
        self::init();
        $userId = UserRepository::DEFAULT_USER_ID;
        $user = UserRepository::getById($userId);
        if (!$user) return;

        $nowMs = (int)(microtime(true) * 1000);
        $active = TradeRepository::getActiveByUser($userId);
        $balance = (float)$user['balance'];
        $demo = (float)$user['demo_balance'];

        foreach ($active as $trade) {
            if ($nowMs >= (int)$trade['end_time']) {
                $won = $trade['direction'] === 'higher'
                    ? ($currentPrice > (float)$trade['entry_price'])
                    : ($currentPrice < (float)$trade['entry_price']);
                $profit = $won ? (float)$trade['amount'] * ((int)$trade['payout'] / 100.0) : 0.0;
                $status = $won ? 'won' : 'lost';
                TradeRepository::updateResult((int)$trade['id'], $status, $won ? $profit : - (float)$trade['amount']);

                if ($won) {
                    if ($_SESSION['isDemo']) {
                        $demo += (float)$trade['amount'] + $profit;
                    } else {
                        $balance += (float)$trade['amount'] + $profit;
                    }
                }
            }
        }
        UserRepository::updateBalances($userId, $balance, $demo);
    }

    public static function state(): array
    {
        self::init();
        $user = UserRepository::getById(UserRepository::DEFAULT_USER_ID);
        if (!$user) {
            return [
                'balance' => 0.0,
                'demoBalance' => 0.0,
                'isDemo' => (bool)$_SESSION['isDemo'],
                'activeTrades' => [],
                'tradeHistory' => [],
            ];
        }
        $active = TradeRepository::getActiveByUser(UserRepository::DEFAULT_USER_ID);
        $normalized = array_map(function ($t) {
            return [
                'id' => (string)$t['id'],
                'direction' => $t['direction'],
                'amount' => (float)$t['amount'],
                'entryPrice' => (float)$t['entry_price'],
                'expirySeconds' => max(1, (int)round(((int)$t['end_time'] - (int)$t['start_time']) / 1000))),
                'startTime' => (int)$t['start_time'],
                'endTime' => (int)$t['end_time'],
                'payout' => (int)$t['payout'],
                'status' => $t['status'],
                'asset' => $t['asset'],
            ];
        }, $active);

        return [
            'balance' => (float)$user['balance'],
            'demoBalance' => (float)$user['demo_balance'],
            'isDemo' => (bool)$_SESSION['isDemo'],
            'activeTrades' => $normalized,
            'tradeHistory' => [], // For brevity; can add pagination later
        ];
    }
}
