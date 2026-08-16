const { getUserFromReq } = require("../../../lib/auth");
const { tickets } = require("../../../lib/store");

module.exports = async (req, res) => {
  const user = getUserFromReq(req);
  if (!user) return res.status(401).json({ error: "Not logged in" });

  if (req.method === "GET") {
    const list = user.role === "admin" ? tickets : tickets.filter((t) => t.userEmail === user.email);
    return res.json(list);
  }

  res.status(405).json({ error: "Method not allowed" });
};
