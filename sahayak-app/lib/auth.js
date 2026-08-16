const jwt = require("jsonwebtoken");

function parseCookies(req) {
  const header = req.headers.cookie || "";
  return Object.fromEntries(
    header
      .split(";")
      .filter(Boolean)
      .map((c) => {
        const [k, ...v] = c.trim().split("=");
        return [k, decodeURIComponent(v.join("="))];
      })
  );
}

function getUserFromReq(req) {
  const cookies = parseCookies(req);
  const token = cookies.sahayak_token;
  if (!token) return null;
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return null;
  }
}

function setAuthCookie(res, payload) {
  const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "7d" });
  res.setHeader(
    "Set-Cookie",
    `sahayak_token=${token}; HttpOnly; Path=/; Max-Age=604800; SameSite=Lax`
  );
}

function clearAuthCookie(res) {
  res.setHeader("Set-Cookie", `sahayak_token=; HttpOnly; Path=/; Max-Age=0`);
}

module.exports = { getUserFromReq, setAuthCookie, clearAuthCookie };
