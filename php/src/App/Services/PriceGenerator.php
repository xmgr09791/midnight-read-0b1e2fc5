<?php
declare(strict_types=1);

namespace App\Services;

final class PriceGenerator
{
    private const DEFAULT_PRICE = 67450.0;
    private const HISTORY_LIMIT = 200;

    public static function init(): void
    {
        if (session_status() !== \PHP_SESSION_ACTIVE) {
            session_start();
        }
        if (!isset($_SESSION['price'])) {
            $_SESSION['price'] = self::DEFAULT_PRICE;
            $_SESSION['history'] = self::bootstrapHistory(self::DEFAULT_PRICE);
            $_SESSION['last_tick'] = microtime(true);
            $_SESSION['direction'] = 'neutral';
        }
    }

    /**
     * Advance price based on elapsed time and micro volatility
     */
    public static function tick(): void
    {
        self::init();
        $now = microtime(true);
        $last = $_SESSION['last_tick'] ?? $now;
        $elapsed = max(0.0, $now - $last);

        $price = (float)($_SESSION['price'] ?? self::DEFAULT_PRICE);
        $vol = $price * 0.0003;
        // scale change with elapsed seconds (capped)
        $scale = min(1.0, $elapsed);
        $change = ((mt_rand() / mt_getrandmax()) - 0.5) * $vol * $scale;
        $new = max(0.0001, $price + $change);

        $_SESSION['direction'] = $change > 0 ? 'up' : ($change < 0 ? 'down' : 'neutral');
        $_SESSION['price'] = $new;
        $_SESSION['last_tick'] = $now;

        // build/roll candles every 5s
        $candle = $_SESSION['candle'] ?? [
            'open' => $new, 'high' => $new, 'low' => $new, 'close' => $new, 'start' => time(),
        ];
        $candle['close'] = $new;
        $candle['high'] = max($candle['high'], $new);
        $candle['low'] = min($candle['low'], $new);

        if ((time() - ($candle['start'] ?? time())) >= 5) {
            $point = [
                'time' => time(),
                'open' => $candle['open'],
                'high' => $candle['high'],
                'low' => $candle['low'],
                'close' => $candle['close'],
            ];
            $_SESSION['history'][] = $point;
            $_SESSION['history'] = array_slice($_SESSION['history'], -self::HISTORY_LIMIT);
            $candle = ['open' => $new, 'high' => $new, 'low' => $new, 'close' => $new, 'start' => time()];
        }

        $_SESSION['candle'] = $candle;
    }

    public static function current(): array
    {
        self::tick();
        return [
            'price' => (float)$_SESSION['price'],
            'direction' => $_SESSION['direction'] ?? 'neutral',
        ];
    }

    public static function history(): array
    {
        self::tick();
        return array_values($_SESSION['history'] ?? []);
    }

    private static function bootstrapHistory(float $start): array
    {
        $now = time();
        $hist = [];
        $p = $start;
        for ($i = 60; $i > 0; $i--) {
            $vol = $p * 0.001;
            $change = ((mt_rand() / mt_getrandmax()) - 0.5) * $vol;
            $open = $p;
            $p += $change;
            $high = max($open, $p) + (mt_rand() / mt_getrandmax()) * $vol * 0.5;
            $low = min($open, $p) - (mt_rand() / mt_getrandmax()) * $vol * 0.5;
            $hist[] = [
                'time' => $now - $i * 5,
                'open' => $open,
                'high' => $high,
                'low' => $low,
                'close' => $p,
            ];
        }
        return $hist;
    }
}
