<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Http\Response;
use App\Services\PriceGenerator;
use App\Services\TradingState;

final class TradingController
{
    public static function index(): array
    {
        PriceGenerator::init();
        TradingState::init();
        $html = '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' .
            '<title>Midnight Trader PHP</title>' .
            '<style>body{font-family:system-ui,-apple-system,Segoe UI,Roboto,Ubuntu,Arial;background:#0f1320;color:#e6e8ef;margin:0;padding:24px} .card{background:#161b26;border:1px solid #202636;border-radius:12px;padding:16px;max-width:960px;margin:0 auto} .row{display:flex;gap:12px;flex-wrap:wrap} .btn{background:#00ff88;border:none;color:#06110d;padding:10px 14px;border-radius:8px;cursor:pointer;font-weight:600} .btn.red{background:#ff3b6b;color:#18060b} input,select{background:#0f1320;color:#e6e8ef;border:1px solid #202636;border-radius:8px;padding:8px} .stat{min-width:140px} .price{font-size:40px;font-weight:800;letter-spacing:0.5px} .up{color:#00ff88} .down{color:#ff3b6b} table{width:100%;border-collapse:collapse} th,td{border-bottom:1px solid #202636;padding:8px;text-align:left}</style>' .
            '</head><body><div class="card"><h2>Midnight Trader (PHP Port)</h2>' .
            '<div id="price" class="price">--</div>' .
            '<div class="row">' .
            '<div class="stat">Balance: <span id="balance">--</span></div>' .
            '<div class="stat">Demo: <input type="checkbox" id="isDemo" checked></div>' .
            '</div>' .
            '<div class="row" style="margin-top:12px">' .
            '<label>Amount <input id="amount" type="number" value="100" min="1"></label>' .
            '<label>Expiry (s) <input id="expiry" type="number" value="5" min="1" max="60"></label>' .
            '<button class="btn" onclick="trade(\'higher\')">Higher</button>' .
            '<button class="btn red" onclick="trade(\'lower\')">Lower</button>' .
            '</div>' .
            '<h3 style="margin-top:20px">Active Trades</h3>' .
            '<table id="trades"><thead><tr><th>ID</th><th>Dir</th><th>Amount</th><th>Entry</th><th>Ends</th><th>Status</th></tr></thead><tbody></tbody></table>' .
            '</div>' .
            '<script>
async function refresh() {
  const p = await (await fetch("/api/price")).json();
  const s = await (await fetch("/api/trades/active")).json();
  const el = document.getElementById("price");
  el.textContent = p.price.toFixed(5);
  el.className = "price " + (p.direction === "up" ? "up" : (p.direction === "down" ? "down" : ""));
  document.getElementById("balance").textContent = (s.isDemo ? s.demoBalance : s.balance).toFixed(2);
  const tbody = document.querySelector("#trades tbody");
  tbody.innerHTML = s.activeTrades.map(t => `<tr><td>${t.id}</td><td>${t.direction}</td><td>${t.amount}</td><td>${t.entryPrice.toFixed(5)}</td><td>${new Date(t.endTime).toLocaleTimeString()}</td><td>${t.status}</td></tr>`).join("");
}
async function trade(dir){
  const amount = parseFloat(document.getElementById("amount").value);
  const expiry = parseInt(document.getElementById("expiry").value,10);
  await fetch("/api/trades",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({direction:dir, amount, expirySeconds:expiry, asset:"BTC/USD", payout:82})});
  refresh();
}
document.getElementById("isDemo").addEventListener("change", async (e)=>{
  await fetch("/api/trades",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({toggleDemo:e.target.checked})});
  refresh();
});
refresh(); setInterval(refresh, 1000);
</script></body></html>';
        return Response::html($html);
    }

    public static function currentPrice(): array
    {
        $data = PriceGenerator::current();
        return Response::json($data);
    }

    public static function priceHistory(): array
    {
        $data = PriceGenerator::history();
        return Response::json($data);
    }

    /**
     * @param array<string,mixed>|null $payload
     */
    public static function placeTrade(?array $payload): array
    {
        PriceGenerator::init();
        TradingState::init();
        if (isset($payload['toggleDemo'])) {
            TradingState::setDemo((bool)$payload['toggleDemo']);
            return Response::json(TradingState::state());
        }

        $dir = (string)($payload['direction'] ?? '');
        $amount = (float)($payload['amount'] ?? 0);
        $expiry = (int)($payload['expirySeconds'] ?? 5);
        $asset = (string)($payload['asset'] ?? 'BTC/USD');
        $payout = (float)($payload['payout'] ?? 80.0);
        $price = PriceGenerator::current()['price'];

        $trade = TradingState::placeTrade($dir, $amount, $expiry, (float)$price, $payout, $asset);
        if (isset($trade['error'])) {
            return Response::json($trade, 400);
        }
        return Response::json($trade);
    }

    public static function activeTrades(): array
    {
        PriceGenerator::init();
        TradingState::init();
        $price = (float)PriceGenerator::current()['price'];
        TradingState::settleExpired($price);
        return Response::json(TradingState::state());
    }
}
