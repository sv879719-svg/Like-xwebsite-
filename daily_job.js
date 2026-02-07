export default async function handler(req, res) {
  let users = global.users || [];

  const now = Date.now();

  for (let u of users) {
    const usedDays = Math.floor((now - u.start) / 86400000);
    if (usedDays >= u.days) continue;

    try {
      const api = `https://mukesh-ult-like.vercel.app/like?uid=${u.uid}&region=ind&key=UDIT`;
      const r = await fetch(api);
      const t = await r.text();

      u.result = t;
      u.lastHit = new Date().toISOString();
    } catch (e) {
      u.result = "API ERROR";
    }
  }

  global.users = users;
  res.json({ status: "OK", hit_at: new Date().toISOString() });
}