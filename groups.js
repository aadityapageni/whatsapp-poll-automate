const { Client, LocalAuth } = require("whatsapp-web.js");
const qrcode = require("qrcode-terminal");

const client = new Client({
  authStrategy: new LocalAuth(),
  puppeteer: {
    args: ["--no-sandbox"],
  },
});

client.on("qr", (qr) => {
  qrcode.generate(qr, { small: true });
  console.log("Scan QR code");
});

// 👇 PUT IT HERE
client.on("ready", async () => {
  console.log("Bot is ready!");

  const chats = await client.getChats();

  const groups = chats.filter((chat) => chat.isGroup);

  groups.forEach((group) => {
    console.log("Group Name:", group.name);
    console.log("Group ID:", group.id._serialized);
    console.log("------------------------");
  });
});

client.initialize();
