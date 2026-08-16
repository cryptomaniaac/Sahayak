const { getUserFromReq } = require("../../../lib/auth");
const { tickets } = require("../../../lib/store");

module.exports = async (req, res) => {
  const user = getUserFromReq(req);
  if (!user) return res.status(401).json({ error: "Not logged in" });

  const id = Number(req.query.id);
  const ticket = tickets.find((t) => t.id === id);
  if (!ticket) return res.status(404).json({ error: "Ticket not found" });

  if (req.method === "GET") return res.json(ticket);

  if (req.method === "PATCH") {
    if (user.role !== "admin") return res.status(403).json({ error: "Admin only" });
    const { status } = req.body || {};
    if (!["Open", "In Progress", "Escalated", "Resolved"].includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }
    ticket.status = status;
    return res.json(ticket);
  }

  res.status(405).json({ error: "Method not allowed" });
};
