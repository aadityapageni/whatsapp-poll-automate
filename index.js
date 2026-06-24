require("dotenv").config();
const { Client, LocalAuth, Poll } = require("whatsapp-web.js");
const qrcode = require("qrcode-terminal");
const cron = require("node-cron");
const fs = require("fs");
const path = require("path");

// Clean stale Chromium lock files from the mounted volume
const sessionDir = path.resolve("./.wwebjs_auth/session");
["SingletonLock", "SingletonSocket"].forEach((f) => {
  try {
    fs.unlinkSync(path.join(sessionDir, f));
  } catch (_) {}
});

const client = new Client({
  authStrategy: new LocalAuth(),
  puppeteer: {
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
    ],
  },
});

// Show QR
client.on("qr", (qr) => {
  qrcode.generate(qr, { small: true });
  console.log("Scan QR code");
});

client.on("ready", () => {
  console.log("Bot is ready!");

  // 🧠 Run Monday–Friday at 8 AM
  cron.schedule("* * * * *", async () => {
    console.log("Sending weekday poll...");

    const groupId = process.env.GROUP_ID;

    const DURATION_SEC = 2.5 * 3600;

    const poll = new Poll("Lunch", ["Yes", "No"], {
      allowMultipleAnswers: false,
    });

    await client.sendMessage(groupId, poll);

    setTimeout(async () => {
      await client.sendMessage(groupId, "The poll has closed.");
    }, DURATION_SEC * 1000);
  });
});

client.initialize();
