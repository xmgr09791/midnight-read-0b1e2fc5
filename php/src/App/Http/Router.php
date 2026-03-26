<?php
declare(strict_types=1);

namespace App\Http;

final class Router
{
    /** @var array<string, array<string, callable>> */
    private array $routes = [
        'GET' => [],
        'POST' => [],
    ];

    public function get(string $path, callable $handler): void
    {
        $this->routes['GET'][$this->normalize($path)] = $handler;
    }

    public function post(string $path, callable $handler): void
    {
        $this->routes['POST'][$this->normalize($path)] = $handler;
    }

    public function dispatch(string $method, string $path): array
    {
        $method = strtoupper($method);
        $path = $this->normalize($path);
        $handler = $this->routes[$method][$path] ?? null;

        if (!$handler) {
            return ['status' => 404, 'headers' => ['Content-Type' => 'application/json'], 'body' => json_encode(['error' => 'Not found'])];
        }

        $payload = null;
        if ($method === 'POST') {
            $raw = file_get_contents('php://input') ?: '';
            $payload = json_decode($raw, true);
            if (!is_array($payload)) {
                $payload = [];
            }
        }

        return $handler($payload);
    }

    private function normalize(string $path): string
    {
        if ($path === '') return '/';
        if ($path[0] !== '/') $path = '/' . $path;
        return rtrim($path, '/') ?: '/';
    }
}
