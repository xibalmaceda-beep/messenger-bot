const VERIFY_TOKEN = "mytoken123";
// test change
const express = require("express");
const bodyParser = require("body-parser");
const axios = require("axios");

const app = express();
app.use(bodyParser.json());

const PAGE_ACCESS_TOKEN = "YOUR_PAGE_ACCESS_TOKEN";
const VERIFY_TOKEN = "my_bot_123";
const DISCORD_WEBHOOK = "https://discord.com/api/webhooks/1488022723451158600/tuWZmYF_Dc__JEN5pZ__qH0l9ySzoEjCE-y-LOfrqaGKq9DCA0fmBkZsGtDnllFdQnLJ";

let lastSender = null;

app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode && token === VERIFY_TOKEN) {
    return res.status(200).send(challenge);
  }
  res.sendStatus(403);
});

app.post("/webhook", async (req, res) => {
  const entry = req.body.entry;

  if (entry && entry[0].messaging) {
    const event = entry[0].messaging[0];
    const senderId = event.sender.id;
    const message = event.message?.text;

    if (message) {
      lastSender = senderId;

      await axios.post(DISCORD_WEBHOOK, {
        content: `📩 ${message}`
      });
    }
  }

  res.sendStatus(200);
});

app.post("/reply", async (req, res) => {
  const { message } = req.body;

  if (!lastSender) return res.send("No user");

  await axios.post(
    `https://graph.facebook.com/v18.0/me/messages?access_token=${PAGE_ACCESS_TOKEN}`,
    {
      recipient: { id: lastSender },
      message: { text: message }
    }
  );

  res.send("Sent!");
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Running"));