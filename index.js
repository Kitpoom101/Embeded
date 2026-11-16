const express = require("express");
const app = express();

const PORT = process.env.PORT || 3000;
const TOKEN = process.env.LINE_ACCESS_TOKEN;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.sendStatus(200);
});

// Send a reply message through the LINE Messaging API
async function reply(replyToken, messages) {
  const res = await fetch("https://api.line.me/v2/bot/message/reply", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + TOKEN,
    },
    body: JSON.stringify({ replyToken, messages }),
  });
  if (!res.ok) {
    console.error("LINE reply failed:", res.status, await res.text());
  }
}

app.post("/webhook", async (req, res) => {
  // The "Verify" button in the LINE console sends { events: [] } — just return 200
  const events = (req.body && req.body.events) || [];

  try {
    // On Vercel the function may be frozen once the response is sent,
    // so finish the reply calls BEFORE responding.
    await Promise.all(
      events
        .filter((event) => event.type === "message")
        .map((event) =>
          reply(event.replyToken, [
            { type: "text", text: "Hello, user" },
            { type: "text", text: "May I help you?" },
          ])
        )
    );
  } catch (err) {
    console.error(err);
  }

  res.sendStatus(200);
});

// Run a local server only when started directly (`node index.js`).
// On Vercel the exported app is used as the serverless handler.
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Example app listening at http://localhost:${PORT}`);
  });
}

module.exports = app;
