const express = require("express");
const fs = require("fs");
const fetch = require("node-fetch");
const cron = require("node-cron");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const DATA_FILE = "./autoUsers.json";

// Load users
function loadUsers() {
  if (!fs.existsSync(DATA_FILE)) return [];
  return JSON.parse(fs.readFileSync(DATA_FILE));
}

// Save users
function saveUsers(users) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(users, null, 2));
}

// API call for user
async function hitAPI(user) {
  try {
    const res = await fetch(`https://mukesh-ult-like.vercel.app/like?uid=${user.uid}&region=ind&key=UDIT`);
    const text = await res.text();
    user.result = text;
    return user;
  } catch {
    user.result = "API ERROR";
    return user;
  }
}

// Cron job every day at 5:00 AM
cron.schedule("0 5 * * *", async () => {
  console.log("Running 5:00 AM cron...");
  const users = loadUsers();
  const now = Date.now();
  for (let u of users) {
    const left = Math.max(u.days - Math.floor((now - u.start)/86400000),0);
    if (left > 0) {
      await hitAPI(u);
    }
  }
  saveUsers(users);
});

// API to get all users
app.get("/users", (req,res)=>{
  const users = loadUsers();
  res.json(users);
});

// API to add user
app.post("/users", (req,res)=>{
  const {uid,days} = req.body;
  if(!uid || !days) return res.status(400).json({error:"UID & Days required"});
  const users = loadUsers();
  users.push({uid,days,start:Date.now(),result:"Waiting..."});
  saveUsers(users);
  res.json({status:"added"});
});

app.listen(3000, ()=>console.log("Server running on http://localhost:3000"));