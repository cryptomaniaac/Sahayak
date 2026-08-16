import React, { useState, useEffect, useRef } from "react";
import {
  MessageCircle, Send, Ticket, LayoutDashboard, LogOut, User,
  Lock, Mail, CheckCircle2, Clock, AlertCircle, ShieldCheck, Sparkles
} from "lucide-react";

// ---------- Design tokens ----------
const C = {
  ink: "#1B2A4A",
  inkSoft: "#3D4451",
  marigold: "#E8912D",
  paper: "#F7F5F0",
  paperDim: "#EDE9DF",
  green: "#2F855A",
  red: "#C53030",
  amber: "#B7791F",
  line: "#D8D2C2",
};
const FONT_DISPLAY = "'Fraunces', 'Georgia', serif";
const FONT_BODY = "'Inter', system-ui, sans-serif";
const FONT_MONO = "'IBM Plex Mono', monospace";

// ---------- Small API helper ----------
async function api(path, opts = {}) {
  const res = await fetch(path, {
    method: opts.method || "GET",
    headers: opts.body ? { "Content-Type": "application/json" } : undefined,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  let data = null;
  try { data = await res.json(); } catch { /* no body */ }
  if (!res.ok) throw new Error(data?.error || "Something went wrong.");
  return data;
}

// ---------- UI atoms ----------
function StatusPill({ status }) {
  const map = {
    Open: { bg: "#FFF4E5", fg: C.amber, icon: Clock },
    Escalated: { bg: "#FDEAEA", fg: C.red, icon: AlertCircle },
    "In Progress": { bg: "#EAF1FF", fg: "#2B5CB8", icon: Clock },
    Resolved: { bg: "#E9F6EE", fg: C.green, icon: CheckCircle2 },
  };
  const s = map[status] || map.Open;
  const Icon = s.icon;
  return (
    <span style={{ background: s.bg, color: s.fg, fontFamily: FONT_BODY }} className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full">
      <Icon size={12} strokeWidth={2.5} />
      {status}
    </span>
  );
}

function TicketStub({ t }) {
  const created = new Date(t.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
  return (
    <div className="relative flex rounded-xl overflow-hidden shadow-sm" style={{ background: "#fff", border: `1px solid ${C.line}` }}>
      <div className="flex flex-col items-center justify-center px-3 py-4 shrink-0" style={{ background: C.ink, width: 64 }}>
        <span style={{ fontFamily: FONT_MONO, color: C.marigold }} className="text-[10px] tracking-widest">TOKEN</span>
        <span style={{ fontFamily: FONT_MONO }} className="text-white text-lg font-bold">#{t.id}</span>
      </div>
      <div className="relative w-0">
        <div className="absolute inset-y-0 -left-[1px] w-px" style={{ backgroundImage: `radial-gradient(circle, ${C.paper} 2.5px, transparent 2.6px)`, backgroundSize: "1px 12px", backgroundRepeat: "repeat-y" }} />
      </div>
      <div className="flex-1 px-4 py-3 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span style={{ fontFamily: FONT_BODY, color: C.inkSoft }} className="text-xs font-semibold uppercase tracking-wide">{t.category}</span>
          <StatusPill status={t.status} />
        </div>
        <p style={{ fontFamily: FONT_BODY, color: C.ink }} className="text-sm mt-1 truncate">{t.description}</p>
        <p style={{ fontFamily: FONT_MONO, color: "#8A8577" }} className="text-[11px] mt-1">{created} · raised by {t.userName}</p>
      </div>
    </div>
  );
}

// ---------- Auth screen (real signup/login against the backend) ----------
function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setError("");
    if (!form.email.match(/^\S+@\S+\.\S+$/)) return setError("Enter a valid email address.");
    if (form.password.length < 4) return setError("Password must be at least 4 characters.");
    if (mode === "signup" && !form.name.trim()) return setError("Enter your name.");

    setBusy(true);
    try {
      const data = mode === "signup"
        ? await api("/api/auth/signup", { method: "POST", body: { name: form.name, email: form.email, password: form.password } })
        : await api("/api/auth/login", { method: "POST", body: { email: form.email, password: form.password } });
      onAuth(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center px-4" style={{ background: C.paper }}>
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full mb-3" style={{ background: C.ink }}>
            <Ticket size={24} color={C.marigold} />
          </div>
          <h1 style={{ fontFamily: FONT_DISPLAY, color: C.ink }} className="text-3xl">Sahayak</h1>
          <p style={{ fontFamily: FONT_BODY, color: C.inkSoft }} className="text-sm mt-1">Raise a query. Get a token. Track it end to end.</p>
        </div>

        <div className="rounded-2xl p-6" style={{ background: "#fff", border: `1px solid ${C.line}` }}>
          <div className="flex mb-5 rounded-lg p-1" style={{ background: C.paperDim }}>
            {["login", "signup"].map((m) => (
              <button key={m} onClick={() => { setMode(m); setError(""); }}
                style={{ fontFamily: FONT_BODY, color: mode === m ? "#fff" : C.inkSoft, background: mode === m ? C.ink : "transparent" }}
                className="flex-1 py-2 text-sm font-semibold rounded-md capitalize transition-colors">
                {m}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {mode === "signup" && (
              <div className="relative">
                <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2" color="#9A9585" />
                <input placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                  style={{ fontFamily: FONT_BODY, borderColor: C.line }} className="w-full pl-9 pr-3 py-2.5 text-sm rounded-lg border outline-none focus:ring-2" />
              </div>
            )}
            <div className="relative">
              <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2" color="#9A9585" />
              <input placeholder="Email address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                style={{ fontFamily: FONT_BODY, borderColor: C.line }} className="w-full pl-9 pr-3 py-2.5 text-sm rounded-lg border outline-none focus:ring-2" />
            </div>
            <div className="relative">
              <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2" color="#9A9585" />
              <input type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
                onKeyDown={(e) => e.key === "Enter" && submit()}
                style={{ fontFamily: FONT_BODY, borderColor: C.line }} className="w-full pl-9 pr-3 py-2.5 text-sm rounded-lg border outline-none focus:ring-2" />
            </div>

            {error && <p style={{ color: C.red, fontFamily: FONT_BODY }} className="text-xs">{error}</p>}

            <button onClick={submit} disabled={busy} style={{ background: C.marigold, fontFamily: FONT_BODY, opacity: busy ? 0.7 : 1 }}
              className="w-full py-2.5 rounded-lg text-white text-sm font-semibold mt-2 hover:brightness-95 transition">
              {busy ? "Please wait..." : mode === "login" ? "Log in" : "Create account"}
            </button>
          </div>
        </div>
        <p style={{ fontFamily: FONT_MONO, color: "#9A9585" }} className="text-[11px] text-center mt-4">
          Demo admin — admin@demo.com / admin123
        </p>
      </div>
    </div>
  );
}

// ---------- Chat view (talks to /api/chat) ----------
function ChatView({ user, onTicketsChanged }) {
  const [messages, setMessages] = useState([
    { sender: "bot", text: `Namaste ${user.name.split(" ")[0]}. I'm Sahayak — tell me what's going on and I'll sort a token or an answer for you.` },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, typing]);

  const send = async () => {
    const text = input.trim();
    if (!text) return;
    setMessages((m) => [...m, { sender: "user", text }]);
    setInput("");
    setTyping(true);
    try {
      const result = await api("/api/chat", { method: "POST", body: { message: text } });
      setMessages((m) => [...m, { sender: "bot", text: result.reply }]);
      if (result.action === "create_ticket" || result.action === "escalate") onTicketsChanged();
    } catch (e) {
      setMessages((m) => [...m, { sender: "bot", text: `Sorry, something went wrong: ${e.message}` }]);
    } finally {
      setTyping(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-3">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.sender === "user" ? "justify-end" : "justify-start"}`}>
            <div style={{ fontFamily: FONT_BODY, background: m.sender === "user" ? C.ink : "#fff", color: m.sender === "user" ? "#fff" : C.ink, border: m.sender === "bot" ? `1px solid ${C.line}` : "none" }}
              className="max-w-[75%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed">
              {m.sender === "bot" && (
                <div className="flex items-center gap-1.5 mb-1" style={{ color: C.marigold }}>
                  <Sparkles size={12} />
                  <span className="text-[11px] font-semibold tracking-wide">SAHAYAK</span>
                </div>
              )}
              {m.text}
            </div>
          </div>
        ))}
        {typing && (
          <div className="flex justify-start">
            <div style={{ background: "#fff", border: `1px solid ${C.line}` }} className="px-4 py-2.5 rounded-2xl text-sm flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full animate-bounce" style={{ background: C.marigold, animationDelay: "0ms" }} />
              <span className="w-1.5 h-1.5 rounded-full animate-bounce" style={{ background: C.marigold, animationDelay: "150ms" }} />
              <span className="w-1.5 h-1.5 rounded-full animate-bounce" style={{ background: C.marigold, animationDelay: "300ms" }} />
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>
      <div className="px-6 py-4" style={{ borderTop: `1px solid ${C.line}` }}>
        <div className="flex items-center gap-2">
          <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder="Describe your issue, or ask about an existing token..."
            style={{ fontFamily: FONT_BODY, borderColor: C.line }} className="flex-1 px-4 py-2.5 text-sm rounded-full border outline-none focus:ring-2" />
          <button onClick={send} style={{ background: C.marigold }} className="w-10 h-10 rounded-full flex items-center justify-center text-white shrink-0 hover:brightness-95 transition">
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------- Tickets view ----------
function TicketsView({ tickets }) {
  return (
    <div className="px-6 py-6 overflow-y-auto h-full">
      <h2 style={{ fontFamily: FONT_DISPLAY, color: C.ink }} className="text-2xl mb-4">My tokens</h2>
      {tickets.length === 0 ? (
        <p style={{ fontFamily: FONT_BODY, color: C.inkSoft }} className="text-sm">
          No tokens yet. Head to Chat and describe an issue — Sahayak will raise one automatically.
        </p>
      ) : (
        <div className="space-y-3">{tickets.map((t) => <TicketStub key={t.id} t={t} />)}</div>
      )}
    </div>
  );
}

// ---------- Admin view ----------
function AdminView({ tickets, onTicketsChanged }) {
  const updateStatus = async (id, status) => {
    try {
      await api(`/api/tickets/${id}`, { method: "PATCH", body: { status } });
      onTicketsChanged();
    } catch (e) {
      alert(e.message);
    }
  };
  return (
    <div className="px-6 py-6 overflow-y-auto h-full">
      <div className="flex items-center gap-2 mb-4">
        <ShieldCheck size={20} color={C.marigold} />
        <h2 style={{ fontFamily: FONT_DISPLAY, color: C.ink }} className="text-2xl">Admin desk</h2>
      </div>
      <div className="rounded-xl overflow-hidden" style={{ border: `1px solid ${C.line}` }}>
        <table className="w-full text-sm" style={{ fontFamily: FONT_BODY }}>
          <thead>
            <tr style={{ background: C.paperDim, color: C.inkSoft }} className="text-left text-xs uppercase tracking-wide">
              <th className="px-4 py-3">Token</th>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Description</th>
              <th className="px-4 py-3">Raised</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {tickets.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-6 text-center" style={{ color: C.inkSoft }}>No tokens raised yet.</td></tr>
            )}
            {tickets.map((t) => (
              <tr key={t.id} style={{ borderTop: `1px solid ${C.line}` }}>
                <td className="px-4 py-3" style={{ fontFamily: FONT_MONO, color: C.ink }}>#{t.id}</td>
                <td className="px-4 py-3" style={{ color: C.ink }}>{t.userName}</td>
                <td className="px-4 py-3" style={{ color: C.inkSoft }}>{t.category}</td>
                <td className="px-4 py-3 max-w-[220px] truncate" style={{ color: C.inkSoft }}>{t.description}</td>
                <td className="px-4 py-3" style={{ fontFamily: FONT_MONO, color: "#8A8577" }}>{new Date(t.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}</td>
                <td className="px-4 py-3">
                  <select value={t.status} onChange={(e) => updateStatus(t.id, e.target.value)}
                    style={{ fontFamily: FONT_BODY, borderColor: C.line, color: C.ink }} className="text-xs rounded-md border px-2 py-1 outline-none">
                    {["Open", "In Progress", "Escalated", "Resolved"].map((s) => <option key={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ---------- Page ----------
export default function Home() {
  const [checking, setChecking] = useState(true);
  const [user, setUser] = useState(null);
  const [view, setView] = useState("chat");
  const [tickets, setTickets] = useState([]);

  const refreshTickets = async () => {
    try { setTickets(await api("/api/tickets")); } catch { /* not logged in yet */ }
  };

  useEffect(() => {
    (async () => {
      try {
        const me = await api("/api/auth/me");
        setUser(me);
      } catch {
        setUser(null);
      } finally {
        setChecking(false);
      }
    })();
  }, []);

  useEffect(() => { if (user) refreshTickets(); }, [user]);

  if (checking) {
    return <div className="min-h-screen w-full flex items-center justify-center" style={{ background: C.paper, fontFamily: FONT_BODY, color: C.inkSoft }}>Loading…</div>;
  }
  if (!user) return <AuthScreen onAuth={setUser} />;

  const logout = async () => {
    try { await api("/api/auth/logout", { method: "POST" }); } catch { /* ignore */ }
    setUser(null);
    setTickets([]);
  };

  const navItems = [
    { key: "chat", label: "Chat", icon: MessageCircle },
    { key: "tickets", label: "My Tokens", icon: Ticket },
    ...(user.role === "admin" ? [{ key: "admin", label: "Admin Desk", icon: LayoutDashboard }] : []),
  ];

  return (
    <div className="h-screen w-full flex" style={{ background: C.paper, fontFamily: FONT_BODY }}>
      <div className="w-56 shrink-0 flex flex-col justify-between py-6 px-4" style={{ background: C.ink }}>
        <div>
          <div className="flex items-center gap-2 px-2 mb-8">
            <Ticket size={20} color={C.marigold} />
            <span style={{ fontFamily: FONT_DISPLAY, color: "#fff" }} className="text-lg">Sahayak</span>
          </div>
          <nav className="space-y-1">
            {navItems.map((n) => (
              <button key={n.key} onClick={() => setView(n.key)}
                style={{ background: view === n.key ? "rgba(232,145,45,0.15)" : "transparent", color: view === n.key ? C.marigold : "#C9CEDA" }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors">
                <n.icon size={16} />
                {n.label}
              </button>
            ))}
          </nav>
        </div>
        <div>
          <div className="px-3 py-2 rounded-lg mb-2" style={{ background: "rgba(255,255,255,0.06)" }}>
            <p style={{ color: "#fff" }} className="text-sm font-semibold truncate">{user.name}</p>
            <p style={{ color: "#9AA3B8" }} className="text-xs truncate">{user.email}</p>
          </div>
          <button onClick={logout} className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm" style={{ color: "#C9CEDA" }}>
            <LogOut size={15} /> Log out
          </button>
        </div>
      </div>

      <div className="flex-1 min-w-0 flex flex-col">
        <div className="px-6 py-4 flex items-center justify-between" style={{ borderBottom: `1px solid ${C.line}` }}>
          <h1 style={{ fontFamily: FONT_DISPLAY, color: C.ink }} className="text-xl capitalize">
            {view === "chat" ? "Chat with Sahayak" : view === "tickets" ? "My Tokens" : "Admin Desk"}
          </h1>
          {user.role === "admin" && (
            <span style={{ background: "#FDEAEA", color: C.red, fontFamily: FONT_BODY }} className="text-[11px] font-semibold px-2.5 py-1 rounded-full">ADMIN VIEW</span>
          )}
        </div>
        <div className="flex-1 min-h-0">
          {view === "chat" && <ChatView user={user} onTicketsChanged={refreshTickets} />}
          {view === "tickets" && <TicketsView tickets={tickets} />}
          {view === "admin" && user.role === "admin" && <AdminView tickets={tickets} onTicketsChanged={refreshTickets} />}
        </div>
      </div>
    </div>
  );
}
