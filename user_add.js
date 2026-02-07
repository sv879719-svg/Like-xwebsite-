export default async function handler(req, res) {
  if (!global.users) global.users = [];

  const { uid, days } = req.body;

  global.users.push({
    uid,
    days,
    start: Date.now(),
    result: "Waiting for 5:00 AM hit"
  });

  res.json({ success: true });
}