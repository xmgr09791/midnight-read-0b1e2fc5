<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Http\Response;
use App\Repositories\UserRepository;

final class AuthController
{
    public static function me(): array
    {
        $uid = $_SESSION['uid'] ?? null;
        if (!$uid) {
            return Response::json(['user' => null, 'isAdmin' => false]);
        }
        $user = UserRepository::getById((int)$uid);
        if (!$user) {
            return Response::json(['user' => null, 'isAdmin' => false]);
        }
        return Response::json([
            'user' => ['id' => (string)$user['id'], 'name' => $user['name'], 'email' => $user['email'] ?? ''],
            'isAdmin' => (bool)($user['is_admin'] ?? 0),
        ]);
    }

    /**
     * @param array<string,mixed>|null $payload
     */
    public static function register(?array $payload): array
    {
        $name = trim((string)($payload['name'] ?? ''));
        $email = trim((string)($payload['email'] ?? ''));
        $password = (string)($payload['password'] ?? '');
        if ($name === '' || $email === '' || strlen($password) < 6) {
            return Response::json(['error' => 'Invalid inputs'], 400);
        }
        $existing = UserRepository::findByEmail($email);
        if ($existing) {
            return Response::json(['error' => 'Email already registered'], 400);
        }
        $hash = password_hash($password, PASSWORD_BCRYPT);
        $userId = UserRepository::create($name, $email, $hash);
        $_SESSION['uid'] = $userId;
        return Response::json([
            'user' => ['id' => (string)$userId, 'name' => $name, 'email' => $email],
            'isAdmin' => false,
        ]);
    }

    /**
     * @param array<string,mixed>|null $payload
     */
    public static function login(?array $payload): array
    {
        $email = trim((string)($payload['email'] ?? ''));
        $password = (string)($payload['password'] ?? '');
        $user = UserRepository::findByEmail($email);
        if (!$user || !isset($user['password_hash']) || !password_verify($password, $user['password_hash'])) {
            return Response::json(['error' => 'Invalid credentials'], 401);
        }
        $_SESSION['uid'] = (int)$user['id'];
        return Response::json([
            'user' => ['id' => (string)$user['id'], 'name' => $user['name'], 'email' => $user['email'] ?? ''],
            'isAdmin' => (bool)($user['is_admin'] ?? 0),
        ]);
    }

    public static function logout(): array
    {
        unset($_SESSION['uid']);
        return Response::json(['ok' => true]);
    }
}
