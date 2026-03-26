const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export async function sendNotification(
  eventType: string,
  userEmail?: string,
  userName?: string,
  details?: string
) {
  try {
    await fetch(`${SUPABASE_URL}/functions/v1/send-tg-notification`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${SUPABASE_KEY}`,
      },
      body: JSON.stringify({
        event_type: eventType,
        user_email: userEmail,
        user_name: userName,
        details,
      }),
    });
  } catch (e) {
    console.error('Notification send failed:', e);
  }
}
