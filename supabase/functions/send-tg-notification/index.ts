import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { event_type, user_email, user_name, details } = await req.json();

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get admin settings for bot token and chat ID
    const { data: settings, error: settingsErr } = await supabase
      .from("admin_settings")
      .select("telegram_bot_token, telegram_chat_id")
      .eq("id", 1)
      .single();

    if (settingsErr || !settings) {
      return new Response(JSON.stringify({ error: "Settings not found" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { telegram_bot_token, telegram_chat_id } = settings;

    if (!telegram_bot_token || !telegram_chat_id) {
      // Bot not configured, just log and return
      console.log("TG bot not configured, skipping notification");
      return new Response(JSON.stringify({ ok: true, skipped: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Format IST time
    const now = new Date();
    const istTime = now.toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });

    // Build message
    const eventEmojis: Record<string, string> = {
      registration: "🆕",
      login: "🔑",
      password_change: "🔒",
      deposit: "💰",
      withdrawal: "💸",
      deposit_approved: "✅",
      deposit_rejected: "❌",
      withdrawal_approved: "✅",
      withdrawal_rejected: "❌",
    };

    const emoji = eventEmojis[event_type] || "📢";
    const eventLabel = event_type.replace(/_/g, " ").toUpperCase();

    let message = `${emoji} <b>${eventLabel}</b>\n\n`;
    message += `👤 <b>User:</b> ${user_name || "Unknown"}\n`;
    message += `📧 <b>Email:</b> ${user_email || "N/A"}\n`;
    if (details) {
      message += `📋 <b>Details:</b> ${details}\n`;
    }
    message += `\n🕐 <b>Time (IST):</b> ${istTime}`;

    // Send to Telegram
    const tgUrl = `https://api.telegram.org/bot${telegram_bot_token}/sendMessage`;
    const tgResponse = await fetch(tgUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: telegram_chat_id,
        text: message,
        parse_mode: "HTML",
      }),
    });

    const tgResult = await tgResponse.json();

    // Log notification
    await supabase.from("notification_log").insert({
      event_type,
      user_email,
      user_name,
      details,
    });

    return new Response(JSON.stringify({ ok: true, tg: tgResult }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Notification error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
