const { getUserFromReq } = require("../../lib/auth");
const { tickets, nextId } = require("../../lib/store");

// Safety-net if GROQ_API_KEY isn't set or the API call fails — bot still works.
function ruleBasedReply(text) {
  const t = text.toLowerCase();
  if (t.match(/password|reset/)) {
    return { action: "faq", reply: "To reset your password: go to Login → \"Forgot password\" → enter your registered email. The link is valid for 15 minutes.", category: null, urgent: false };
  }
  if (t.match(/refund|money back/)) {
    return { action: "faq", reply: "Refunds are processed within 5-7 working days to the original payment method.", category: null, urgent: false };
  }
  if (t.match(/hours|timing|open/)) {
    return { action: "faq", reply: "Human agents are available Mon-Sat, 9 AM - 7 PM IST.", category: null, urgent: false };
  }
  let category = "General";
  let urgent = false;
  if (t.match(/bug|error|crash|not working|broken|down|fail/)) category = "Technical";
  else if (t.match(/pay|charge|invoice|billing|deduct|subscription/)) category = "Billing";
  else if (t.match(/worst|angry|complain|unacceptable|terrible|frustrat/)) { category = "Complaint"; urgent = true; }

  const confident = category !== "General" || t.length > 25;
  return confident
    ? { action: "create_ticket", reply: `Got it — logging this as a ${category.toLowerCase()} issue.`, category, urgent }
    : { action: "escalate", reply: "This needs a closer look, so I'm connecting you to a human agent.", category: "General", urgent: true };
}

async function callGroq(message) {
  const key = process.env.GROQ_API_KEY;
  if (!key) return null;

  const system = `You are Sahayak, an AI support-ticket assistant. Reply ONLY with a JSON object, no markdown fences, no extra text:
{"action":"faq"|"create_ticket"|"escalate","reply":"<1-3 sentence helpful reply>","category":"Technical"|"Billing"|"General"|"Complaint"|null,"urgent":true|false}
Use "faq" only for password reset, refund policy, or support hours questions you can fully answer yourself.
Use "escalate" if the user seems very frustrated or the issue is unclear.
Otherwise use "create_ticket" with the right category.`;

  try {
    const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        messages: [
          { role: "system", content: system },
          { role: "user", content: message },
        ],
        temperature: 0.4,
      }),
    });
    if (!r.ok) return null;
    const data = await r.json();
    const raw = data.choices?.[0]?.message?.content || "";
    const parsed = JSON.parse(raw.replace(/```json|```/g, "").trim());
    if (!parsed.action || !parsed.reply) return null;
    return parsed;
  } catch {
    return null;
  }
}

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const user = getUserFromReq(req);
  if (!user) return res.status(401).json({ error: "Not logged in" });

  const { message } = req.body || {};
  if (!message) return res.status(400).json({ error: "Message required" });

  const lower = message.toLowerCase();
  const idMatch = message.match(/\d{3,}/);

  // Fast local paths — these need the live ticket store, not the model
  if (idMatch && (lower.includes("status") || lower.includes("track"))) {
    const found = tickets.find((t) => String(t.id) === idMatch[0]);
    return res.json({
      reply: found
        ? `Token #${found.id} (${found.category}) is currently "${found.status}".`
        : "I couldn't find that token number.",
      action: "status_check",
    });
  }
  if (lower.includes("my ticket") || lower.includes("my token")) {
    const mine = tickets.filter((t) => t.userEmail === user.email);
    return res.json({
      reply: mine.length
        ? `You have ${mine.length} token(s): ${mine.map((t) => `#${t.id} (${t.status})`).join(", ")}.`
        : "No tokens on file yet — describe your issue and I'll raise one.",
      action: "list_tickets",
    });
  }

  let result = await callGroq(message);
  if (!result) result = ruleBasedReply(message);

  if (result.action === "create_ticket" || result.action === "escalate") {
    const id = nextId();
    tickets.unshift({
      id,
      userEmail: user.email,
      userName: user.name,
      category: result.category || "General",
      description: message.slice(0, 100),
      status: result.action === "escalate" ? "Escalated" : "Open",
      createdAt: new Date().toISOString(),
    });
    result.reply += ` (Token #${id})`;
    result.ticketId = id;
  }

  res.json(result);
};
