const { getUserFromReq } = require("../../../lib/auth");

module.exports = async (req, res) => {
  const user = getUserFromReq(req);
  if (!user) return res.status(401).json({ error: "Not logged in" });
  res.json(user);
};
