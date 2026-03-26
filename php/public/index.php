<?php
declare(strict_types=1);

spl_autoload_register(function ($class) {
    $prefix = 'App\\';
    $baseDir = __DIR__ . '/../src/App/';
    $len = strlen($prefix);
    if (strncmp($prefix, $class, $len) !== 0) {
        return;
    }
    $relativeClass = substr($class, $len);
    $file = $baseDir . str_replace('\\', '/', $relativeClass) . '.php';
    if (file_exists($file)) {
        require $file;
    }
});

use App\Support\Env;
use App\Http\Response;
use App\Http\Router;
use App\Controllers\TradingController;
use App\Controllers\AuthController;

Env::load(__DIR__ . '/../.env');

// Basic router
$router = new Router();

// Pages
$router->get('/', [TradingController::class, 'index']);

// APIs
$router->get('/api/price', [TradingController::class, 'currentPrice']);
$router->get('/api/history', [TradingController::class, 'priceHistory']);
$router->post('/api/trades', [TradingController::class, 'placeTrade']);
$router->get('/api/trades/active', [TradingController::class, 'activeTrades']);
// Auth
$router->get('/api/auth/me', [AuthController::class, 'me']);
$router->post('/api/auth/register', [AuthController::class, 'register']);
$router->post('/api/auth/login', [AuthController::class, 'login']);
$router->post('/api/auth/logout', [AuthController::class, 'logout']);

// Dispatch
$response = $router->dispatch($_SERVER['REQUEST_METHOD'] ?? 'GET', parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/');
Response::send($response);
