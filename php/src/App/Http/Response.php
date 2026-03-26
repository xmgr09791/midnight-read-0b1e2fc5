<?php
declare(strict_types=1);

namespace App\Http;

final class Response
{
    /**
     * @param array{status:int,headers:array<string,string>,body:string} $resp
     */
    public static function send(array $resp): void
    {
        http_response_code($resp['status'] ?? 200);
        foreach ($resp['headers'] ?? [] as $k => $v) {
            header($k . ': ' . $v);
        }
        echo $resp['body'] ?? '';
    }

    /**
     * @param mixed $data
     * @return array{status:int,headers:array<string,string>,body:string}
     */
    public static function json($data, int $status = 200): array
    {
        return [
            'status' => $status,
            'headers' => ['Content-Type' => 'application/json'],
            'body' => json_encode($data, JSON_UNESCAPED_SLASHES),
        ];
    }

    /**
     * @param string $html
     * @return array{status:int,headers:array<string,string>,body:string}
     */
    public static function html(string $html, int $status = 200): array
    {
        return [
            'status' => $status,
            'headers' => ['Content-Type' => 'text/html; charset=UTF-8'],
            'body' => $html,
        ];
    }
}
