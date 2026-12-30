const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Ko'p odamga sekin yuboradi (Telegram limiti), bitta xato qolganlarni to'xtatmaydi
export async function sendToMany(ids, send, onSent = () => {}) {
  let sent = 0, failed = 0;
  for (const id of ids) {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        await send(id);
        onSent(id);
        sent++;
        break;
      } catch (e) {
        const wait = e?.parameters?.retry_after;
        if (wait && attempt < 2) { await sleep((wait + 1) * 1000); continue; }
        failed++;
        break;
      }
    }
    await sleep(50);
  }
  return { sent, failed };
}
