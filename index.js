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

client.on("qr", (qr) => {
  qrcode.generate(qr, { small: true });
  console.log("Scan QR code");
});

client.on("ready", () => {
  console.log("Bot is ready!");
});

// 🧠 Run Monday–Friday at 8 AM Kathmandu time (scheduled once globally)
cron.schedule(
  "0 8 * * 1-5",
  async () => {
    console.log("Sending weekday poll...");

    const groupId = "xxxxxxxxxxxxxxxxxxxxxxx";
    const DURATION_SEC = 2.5 * 3600;

    try {
      const poll = new Poll("भुजा", ["खान्छु", "खान्न"], {
        allowMultipleAnswers: false,
      });

      await client.sendMessage(groupId, poll);

      setTimeout(async () => {
        await client.sendMessage(
          groupId,
          "The poll has closed. Call 9804574436 if you want to change your vote."
        );
      }, DURATION_SEC * 1000);
    } catch (err) {
      console.error("Failed to send scheduled poll:", err);
    }
  },
  {
    scheduled: true,
    timezone: "Asia/Kathmandu",
  }
);

client.initialize();
