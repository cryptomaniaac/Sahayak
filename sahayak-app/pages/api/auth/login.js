const bcrypt = require("bcryptjs");
const { users } = require("../../../lib/store");
const { setAuthCookie } = require("../../../lib/auth");

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: "Email and password are required." });

  const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    return res.status(401).json({ error: "Invalid email or password." });
  }

  setAuthCookie(res, { id: user.id, email: user.email, name: user.name, role: user.role });
  res.json({ id: user.id, name: user.name, email: user.email, role: user.role });
};
