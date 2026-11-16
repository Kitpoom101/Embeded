const express = require("express");
const { reply, handleText } = require("./Functions/Messages");
const app = express();

const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.sendStatus(200);
});

app.post("/webhook", async (req, res) => {
  // The "Verify" button in the LINE console sends { events: [] } — just return 200
  const events = (req.body && req.body.events) || [];

  try {
    // On Vercel the function may be frozen once the response is sent,
    // so finish the reply calls BEFORE responding.
    await Promise.all(
      events
        .filter(
          (event) => event.type === "message" && event.message.type === "text"
        )
        .map((event) =>
          reply(event.replyToken, handleText(event.message.text))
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
