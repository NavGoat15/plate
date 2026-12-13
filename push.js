// Phone reminders. Sends the server only: push address, language, time zone and three dates.
const PUSH_URL = 'https://wztngdtswrdmqcurtent.supabase.co/functions/v1/notify';
const PUSH_KEY = 'BBQAHSOi9_Tm2I9F62H-Hqcnjpei61aiIKx0DaQ-MAOTlQI7EtJm8f8BWVpk8cIZDJqUs61uAb8QkrXSsRQOb48';
const canPush = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const subscription = async () => canPush() ? (await navigator.serviceWorker.ready).pushManager.getSubscription() : null;

async function call(action, sub) {
  const last = days => days.sort().at(-1) || null;
  const r = await fetch(PUSH_URL, {
    method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action, sub, lang: data.lang, tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
      weighed: last(Object.keys(data.weights)), ate: last(Object.keys(data.days)),
      over: last(Object.keys(data.days).filter(d => total(data.days[d], 'k') > data.goal)),
      creatine: data.creatine, took: last(Object.keys(data.took)),
    }),
  });
  const out = await r.json();
  if (!r.ok || out.ok === false) throw new Error(out.error || 'failed');
}

let syncTimer;
function syncPush(delay = 1500) {
  clearTimeout(syncTimer);
  syncTimer = setTimeout(async () => {
    try { const sub = await subscription(); if (sub) await call('sync', sub); }
    catch { /* offline: the next change or app open sends it */ }
  }, delay);
}

async function drawPush(message) {
  const sub = await subscription().catch(() => null);
  $('pushOn').hidden = !canPush() || !!sub;
  $('pushTest').hidden = $('pushOff').hidden = !sub;
  $('pushMsg').textContent = t(message || (!canPush() ? 'On iPhone: first add Plate to your home screen, then open it from there.'
    : sub ? 'Notifications are on.' : 'Reminders for your weight, food and calorie goal.'));
}

$('pushOn').onclick = async () => {
  try {
    if (await Notification.requestPermission() !== 'granted') return drawPush('Notifications are blocked. Allow them in your phone settings.');
    const key = Uint8Array.from(atob(PUSH_KEY.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
    const sub = await (await navigator.serviceWorker.ready).pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
    try { await call('sync', sub); } catch (e) { await sub.unsubscribe(); throw e; }
    drawPush();
  } catch { drawPush('Could not turn on notifications. Check your internet and try again.'); }
};
$('pushTest').onclick = async () => {
  try { await call('test', await subscription()); drawPush('Sent. It should arrive in a few seconds.'); }
  catch { drawPush('Could not send the test.'); }
};
$('pushOff').onclick = async () => {
  try {
    const sub = await subscription();
    await call('off', sub);
    await sub.unsubscribe();
    drawPush();
  } catch { drawPush('Could not turn off. Check your internet and try again.'); }
};
// leaving the app sends at once, so a tick made just before closing isn't lost
document.addEventListener('visibilitychange', () => syncPush(document.hidden ? 0 : 1500));
drawPush();
syncPush();
