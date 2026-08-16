// In-memory store — resets whenever the serverless function cold-starts / redeploys.
// Fine for a hackathon demo. Swap for a real DB (Mongo Atlas free tier, etc.) before production.
const bcrypt = require("bcryptjs");

const users = [
  { id: "u1", name: "Admin", email: "admin@demo.com", passwordHash: bcrypt.hashSync("admin123", 8), role: "admin" },
];

const tickets = [
  {
    id: 1041,
    userEmail: "seed@demo.com",
    userName: "Riya Sen",
    category: "Billing",
    description: "Double charged for August subscription",
    status: "In Progress",
    createdAt: new Date().toISOString(),
  },
];

let nextTicketId = 1042;

module.exports = {
  users,
  tickets,
  nextId: () => nextTicketId++,
};
