const TOKEN = process.env.LINE_ACCESS_TOKEN;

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

function handleText(text) {
  const msg = text.trim().toLowerCase();

  // exact matches
  switch (msg) {
    case "hi":
    case "hello":
    case "สวัสดี":
      return [{ type: "text", text: "Hello, user 👋" }];
    case "help":
      return [{ type: "text", text: "Commands: hi, status, temp <number>" }];
    case "status":
      return [{ type: "text", text: "All systems OK" }];
  }

  // commands with arguments, e.g. "temp 30"
  if (msg.startsWith("temp ")) {
    const value = Number(msg.slice(5));
    if (Number.isNaN(value)) return [{ type: "text", text: "Usage: temp <number>" }];
    return [{ type: "text", text: `Threshold set to ${value}°C` }];
  }

  // fallback
  return [{ type: "text", text: `Sorry, I don't know "${text}". Type "help".` }];
}

module.exports = { reply, handleText };