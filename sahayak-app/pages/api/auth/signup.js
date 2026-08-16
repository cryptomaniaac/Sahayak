const bcrypt = require("bcryptjs");
const { users } = require("../../../lib/store");
const { setAuthCookie } = require("../../../lib/auth");

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { name, email, password } = req.body || {};
  if (!name || !email || !password) {
    return res.status(400).json({ error: "Name, email and password are required." });
  }
  if (users.find((u) => u.email.toLowerCase() === email.toLowerCase())) {
    return res.status(409).json({ error: "An account with this email already exists." });
  }

  const user = {
    id: "u" + (users.length + 1),
    name,
    email,
    passwordHash: bcrypt.hashSync(password, 8),
    role: "user",
  };
  users.push(user);

  setAuthCookie(res, { id: user.id, email: user.email, name: user.name, role: user.role });
  res.status(201).json({ id: user.id, name: user.name, email: user.email, role: user.role });
};
