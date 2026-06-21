import { useState, useRef, useEffect, useCallback } from "react";

const API_BASE_URL = import.meta.env.VITE_API_URL || "/api";

// ── Pricing Engine ──────────────────────────────────────────────────────────
const BASE_PRICE = 19.99;

function calculateComplexity(design) {
  let score = 0;
  design.texts.forEach((t) => {
    score += Math.min(t.content.length * 0.5, 10);
    score += t.fontSize > 28 ? 3 : 1;
    score += t.bold ? 1 : 0;
  });
  design.logos.forEach((l) => {
    const area = (l.width * l.height) / 10000;
    score += Math.min(area * 5, 15);
  });
  const uniqueColors = new Set([
    design.shirtColor,
    ...design.texts.map((t) => t.color),
  ]).size;
  score += uniqueColors * 2;
  return score;
}

function calculatePrice(design) {
  const complexity = calculateComplexity(design);
  const complexityFee = Math.min(complexity * 0.75, 25);
  const logoFee = design.logos.length * 3.5;
  const textFee = design.texts.length * 1.5;
  return +(BASE_PRICE + complexityFee + logoFee + textFee).toFixed(2);
}

// ── Colour palette ───────────────────────────────────────────────────────────
const SHIRT_COLORS = [
  { name: "Chalk White", hex: "#F5F5F0" },
  { name: "Jet Black", hex: "#1A1A1A" },
  { name: "Navy Ink", hex: "#1B2A4A" },
  { name: "Slate Grey", hex: "#6B7280" },
  { name: "Scarlet", hex: "#DC2626" },
  { name: "Forest", hex: "#166534" },
  { name: "Cobalt", hex: "#2563EB" },
  { name: "Amber", hex: "#D97706" },
  { name: "Blush", hex: "#FB7185" },
  { name: "Violet", hex: "#7C3AED" },
];

const TEXT_COLORS = [
  "#1A1A1A", "#FFFFFF", "#DC2626", "#2563EB", "#166534",
  "#D97706", "#7C3AED", "#FB7185", "#0891B2", "#F59E0B",
];

const FONTS = [
  "Impact", "Arial Black", "Georgia", "Courier New",
  "Trebuchet MS", "Comic Sans MS", "Verdana",
];

// ── Auth helpers ─────────────────────────────────────────────────────────────
// Placeholder token generator. Swap this for a real call to your backend's
// /api/auth/signup endpoint, which should return a signed JWT.
function fakeIssueToken(email) {
  const payload = btoa(JSON.stringify({ email, iat: Date.now() }));
  return `demo.${payload}.token`;
}

// NOTE: This is a demo-only, in-memory "database" of registered users.
// It lives only in this component's state and resets on page refresh.
// In your real MERN app, replace signup/login with fetch() calls to your
// Express backend (e.g. POST /api/auth/signup, POST /api/auth/login),
// which would hash passwords (bcrypt) and check against MongoDB — never
// compare plaintext passwords like this demo does.
function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

// ── Signup Form ──────────────────────────────────────────────────────────────
function SignupForm({ onSignup, onSwitchToLogin }) {
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [showPw, setShowPw] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");

  const getStrength = (pw) => {
    let score = 0;
    if (pw.length >= 8) score++;
    if (/[A-Z]/.test(pw) && /[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw) && pw.length >= 10) score++;
    return score;
  };

  const strengthColor = (score) =>
    score <= 1 ? "#DC2626" : score === 2 ? "#D97706" : "#22C55E";

  const strength = getStrength(form.password);

  const handleChange = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setError("");
  };

  const handleSubmit = async () => {
    if (!form.name || !form.email || !form.password) {
      setError("Please fill in all fields");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError("Please enter a valid email address");
      return;
    }
    if (form.password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    if (form.password !== form.confirm) {
      setError("Passwords don't match");
      return;
    }
    if (!agreed) {
      setError("Please accept the Terms of Service");
      return;
    }

    try {
      await onSignup({ name: form.name, email: form.email, password: form.password });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "radial-gradient(ellipse at center, #E0E7FF 0%, #F8FAFC 70%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
        padding: 24,
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 420,
          background: "#fff",
          borderRadius: 20,
          padding: "36px 32px",
          boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
          border: "1px solid #F1F5F9",
          boxSizing: "border-box",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
          <div
            style={{
              width: 32, height: 32,
              background: "linear-gradient(135deg, #6366F1, #8B5CF6)",
              borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16,
            }}
          >
            👕
          </div>
          <span style={{ fontWeight: 800, fontSize: 18, color: "#0F172A", letterSpacing: "-0.02em" }}>PrintCraft</span>
          <span style={{ fontSize: 11, fontWeight: 600, background: "#EDE9FE", color: "#7C3AED", padding: "2px 8px", borderRadius: 20, letterSpacing: "0.05em" }}>
            STUDIO
          </span>
        </div>

        <h1 style={{ margin: "18px 0 4px", fontSize: 22, fontWeight: 800, color: "#0F172A", letterSpacing: "-0.02em" }}>
          Create your account
        </h1>
        <p style={{ margin: "0 0 24px", color: "#64748B", fontSize: 13 }}>
          Join PrintCraft to design and order custom tees
        </p>

        {[
          { label: "Full name", key: "name", type: "text", placeholder: "Jane Smith" },
          { label: "Email", key: "email", type: "email", placeholder: "jane@example.com" },
        ].map((f) => (
          <div key={f.key} style={{ marginBottom: 14 }}>
            <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 6 }}>
              {f.label}
            </label>
            <input
              type={f.type}
              value={form[f.key]}
              onChange={handleChange(f.key)}
              placeholder={f.placeholder}
              style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: "1px solid #E2E8F0", fontSize: 14, boxSizing: "border-box", outline: "none" }}
            />
          </div>
        ))}

        <div style={{ marginBottom: 14 }}>
          <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 6 }}>Password</label>
          <div style={{ position: "relative" }}>
            <input
              type={showPw ? "text" : "password"}
              value={form.password}
              onChange={handleChange("password")}
              placeholder="At least 8 characters"
              style={{ width: "100%", padding: "10px 40px 10px 14px", borderRadius: 10, border: "1px solid #E2E8F0", fontSize: 14, boxSizing: "border-box", outline: "none" }}
            />
            <button
              type="button"
              onClick={() => setShowPw((s) => !s)}
              aria-label={showPw ? "Hide password" : "Show password"}
              style={{ position: "absolute", right: 6, top: "50%", transform: "translateY(-50%)", border: "none", background: "none", cursor: "pointer", padding: 6, color: "#94A3B8", fontSize: 13 }}
            >
              {showPw ? "Hide" : "Show"}
            </button>
          </div>
          <div style={{ display: "flex", gap: 4, marginTop: 8 }}>
            {[0, 1, 2].map((i) => (
              <div key={i} style={{ height: 4, flex: 1, borderRadius: 2, background: i < strength ? strengthColor(strength) : "#E2E8F0", transition: "background .15s" }} />
            ))}
          </div>
        </div>

        <div style={{ marginBottom: 20 }}>
          <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 6 }}>Confirm password</label>
          <input
            type={showPw ? "text" : "password"}
            value={form.confirm}
            onChange={handleChange("confirm")}
            placeholder="Re-enter your password"
            style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: "1px solid #E2E8F0", fontSize: 14, boxSizing: "border-box", outline: "none" }}
          />
        </div>

        <label style={{ display: "flex", alignItems: "flex-start", gap: 8, marginBottom: 16, cursor: "pointer" }}>
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            style={{ marginTop: 2, width: 15, height: 15, accentColor: "#6366F1" }}
          />
          <span style={{ fontSize: 13, color: "#64748B", lineHeight: 1.5 }}>
            I agree to the Terms of Service and Privacy Policy
          </span>
        </label>

        {error && (
          <div style={{ background: "#FEF2F2", color: "#DC2626", fontSize: 13, fontWeight: 600, padding: "10px 14px", borderRadius: 10, marginBottom: 16 }}>
            {error}
          </div>
        )}

        <button
          onClick={handleSubmit}
          style={{ width: "100%", padding: "13px", borderRadius: 12, border: "none", background: "linear-gradient(135deg, #6366F1, #8B5CF6)", color: "#fff", cursor: "pointer", fontSize: 14, fontWeight: 700 }}
        >
          Create account
        </button>

        <p style={{ textAlign: "center", fontSize: 13, color: "#64748B", margin: "22px 0 0" }}>
          Already have an account?{" "}
          <span onClick={onSwitchToLogin} style={{ color: "#6366F1", fontWeight: 700, cursor: "pointer" }}>
            Log in
          </span>
        </p>
      </div>
    </div>
  );
}

// ── Login Form (minimal, reuses the same shell) ──────────────────────────────
function LoginForm({ onLogin, onSwitchToSignup }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!form.email || !form.password) {
      setError("Please fill in all fields");
      return;
    }

    try {
      await onLogin({ email: form.email, password: form.password });
    } catch (err) {
      setError(err.message || "Invalid email or password. Please try again.");
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "radial-gradient(ellipse at center, #E0E7FF 0%, #F8FAFC 70%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
        padding: 24,
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          width: "100%", maxWidth: 420, background: "#fff", borderRadius: 20,
          padding: "36px 32px", boxShadow: "0 1px 3px rgba(0,0,0,0.06)", border: "1px solid #F1F5F9", boxSizing: "border-box",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
          <div style={{ width: 32, height: 32, background: "linear-gradient(135deg, #6366F1, #8B5CF6)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>👕</div>
          <span style={{ fontWeight: 800, fontSize: 18, color: "#0F172A", letterSpacing: "-0.02em" }}>PrintCraft</span>
        </div>

        <h1 style={{ margin: "18px 0 4px", fontSize: 22, fontWeight: 800, color: "#0F172A", letterSpacing: "-0.02em" }}>Welcome back</h1>
        <p style={{ margin: "0 0 24px", color: "#64748B", fontSize: 13 }}>Log in to keep designing your tees</p>

        {[
          { label: "Email", key: "email", type: "email", placeholder: "jane@example.com" },
          { label: "Password", key: "password", type: "password", placeholder: "Your password" },
        ].map((f) => (
          <div key={f.key} style={{ marginBottom: 14 }}>
            <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 6 }}>{f.label}</label>
            <input
              type={f.type}
              value={form[f.key]}
              onChange={(e) => { setForm((p) => ({ ...p, [f.key]: e.target.value })); setError(""); }}
              placeholder={f.placeholder}
              style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: "1px solid #E2E8F0", fontSize: 14, boxSizing: "border-box", outline: "none" }}
            />
          </div>
        ))}

        {error && (
          <div style={{ background: "#FEF2F2", color: "#DC2626", fontSize: 13, fontWeight: 600, padding: "10px 14px", borderRadius: 10, marginBottom: 16 }}>
            {error}
          </div>
        )}

        <button
          onClick={handleSubmit}
          style={{ width: "100%", padding: "13px", borderRadius: 12, border: "none", background: "linear-gradient(135deg, #6366F1, #8B5CF6)", color: "#fff", cursor: "pointer", fontSize: 14, fontWeight: 700 }}
        >
          Log in
        </button>

        <p style={{ textAlign: "center", fontSize: 13, color: "#64748B", margin: "22px 0 0" }}>
          Don't have an account?{" "}
          <span onClick={onSwitchToSignup} style={{ color: "#6366F1", fontWeight: 700, cursor: "pointer" }}>
            Sign up
          </span>
        </p>
      </div>
    </div>
  );
}

// ── SVG T-Shirt Canvas ────────────────────────────────────────────────────────
function TShirtCanvas({ design, onUpdateText, onUpdateLogo, selectedId, onSelect }) {
  const svgRef = useRef(null);
  const [dragging, setDragging] = useState(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMouseDown = (e, id, type) => {
    e.preventDefault();
    const svg = svgRef.current;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const svgP = pt.matrixTransform(svg.getScreenCTM().inverse());
    const item =
      type === "text"
        ? design.texts.find((t) => t.id === id)
        : design.logos.find((l) => l.id === id);
    setOffset({ x: svgP.x - item.x, y: svgP.y - item.y });
    setDragging({ id, type });
    onSelect(id);
  };

  const handleMouseMove = useCallback(
    (e) => {
      if (!dragging) return;
      const svg = svgRef.current;
      const pt = svg.createSVGPoint();
      pt.x = e.clientX;
      pt.y = e.clientY;
      const svgP = pt.matrixTransform(svg.getScreenCTM().inverse());
      const nx = Math.max(80, Math.min(320, svgP.x - offset.x));
      const ny = Math.max(60, Math.min(320, svgP.y - offset.y));
      if (dragging.type === "text") onUpdateText(dragging.id, { x: nx, y: ny });
      else onUpdateLogo(dragging.id, { x: nx, y: ny });
    },
    [dragging, offset, onUpdateText, onUpdateLogo]
  );

  const handleMouseUp = useCallback(() => setDragging(null), []);

  useEffect(() => {
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp]);

  const isDark = (hex) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return (r * 299 + g * 587 + b * 114) / 1000 < 128;
  };

  const shadowColor = isDark(design.shirtColor) ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.15)";

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 400 420"
      xmlns="http://www.w3.org/2000/svg"
      style={{ width: "100%", maxWidth: 420, userSelect: "none", cursor: dragging ? "grabbing" : "default" }}
      onClick={(e) => { if (e.target === svgRef.current) onSelect(null); }}
    >
      <defs>
        <filter id="shadow" x="-5%" y="-5%" width="110%" height="115%">
          <feDropShadow dx="0" dy="6" stdDeviation="8" floodColor="rgba(0,0,0,0.25)" />
        </filter>
        <clipPath id="shirtClip">
          <path d="M80,60 L130,30 L160,55 L200,45 L240,55 L270,30 L320,60 L305,120 L290,115 L290,360 L110,360 L110,115 L95,120 Z" />
        </clipPath>
      </defs>

      <g filter="url(#shadow)">
        <path
          d="M80,60 L130,30 L160,55 L200,45 L240,55 L270,30 L320,60 L305,120 L290,115 L290,360 L110,360 L110,115 L95,120 Z"
          fill={design.shirtColor}
          stroke={isDark(design.shirtColor) ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.12)"}
          strokeWidth="1.5"
        />
        <line x1="200" y1="60" x2="200" y2="360" stroke={shadowColor} strokeWidth="1" />
        <path d="M110,180 Q150,190 200,188 Q250,190 290,180" fill="none" stroke={shadowColor} strokeWidth="1" />
        <path d="M95,120 Q87,118 80,60" fill="none" stroke={shadowColor} strokeWidth="1.5" />
        <path d="M305,120 Q313,118 320,60" fill="none" stroke={shadowColor} strokeWidth="1.5" />
      </g>

      <rect
        x="130" y="90" width="140" height="160"
        fill="none"
        stroke={isDark(design.shirtColor) ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.1)"}
        strokeWidth="1"
        strokeDasharray="4,4"
        rx="4"
      />

      {design.logos.map((logo) => (
        <g key={logo.id}>
          <image
            href={logo.src}
            x={logo.x - logo.width / 2}
            y={logo.y - logo.height / 2}
            width={logo.width}
            height={logo.height}
            style={{ cursor: "grab" }}
            onMouseDown={(e) => handleMouseDown(e, logo.id, "logo")}
            clipPath="url(#shirtClip)"
          />
          {selectedId === logo.id && (
            <rect
              x={logo.x - logo.width / 2 - 3}
              y={logo.y - logo.height / 2 - 3}
              width={logo.width + 6}
              height={logo.height + 6}
              fill="none"
              stroke="#6366F1"
              strokeWidth="2"
              strokeDasharray="5,3"
              rx="3"
            />
          )}
        </g>
      ))}

      {design.texts.map((t) => (
        <g key={t.id}>
          <text
            x={t.x}
            y={t.y}
            textAnchor="middle"
            dominantBaseline="middle"
            fill={t.color}
            fontSize={t.fontSize}
            fontFamily={t.font}
            fontWeight={t.bold ? "bold" : "normal"}
            fontStyle={t.italic ? "italic" : "normal"}
            style={{ cursor: "grab", paintOrder: "stroke" }}
            onMouseDown={(e) => handleMouseDown(e, t.id, "text")}
            clipPath="url(#shirtClip)"
          >
            {t.content || "Your Text"}
          </text>
          {selectedId === t.id && (
            <rect
              x={t.x - (t.content.length * t.fontSize * 0.32)}
              y={t.y - t.fontSize * 0.65}
              width={t.content.length * t.fontSize * 0.64 || 80}
              height={t.fontSize * 1.3}
              fill="none"
              stroke="#6366F1"
              strokeWidth="1.5"
              strokeDasharray="5,3"
              rx="3"
            />
          )}
        </g>
      ))}
    </svg>
  );
}

// ── Admin Dashboard ───────────────────────────────────────────────────────────
function AdminDashboard({ orders, onUpdateStatus }) {
  const [filter, setFilter] = useState("all");
  const statusColors = {
    pending: { bg: "#FEF3C7", text: "#92400E", label: "Pending" },
    processing: { bg: "#DBEAFE", text: "#1E40AF", label: "Processing" },
    printing: { bg: "#EDE9FE", text: "#5B21B6", label: "Printing" },
    shipped: { bg: "#D1FAE5", text: "#065F46", label: "Shipped" },
    delivered: { bg: "#F0FDF4", text: "#14532D", label: "Delivered" },
  };

  const statuses = ["pending", "processing", "printing", "shipped", "delivered"];
  const filtered = filter === "all" ? orders : orders.filter((o) => o.status === filter);

  const stats = {
    total: orders.length,
    revenue: orders.reduce((s, o) => s + o.price, 0).toFixed(2),
    pending: orders.filter((o) => o.status === "pending").length,
    shipped: orders.filter((o) => o.status === "shipped" || o.status === "delivered").length,
  };

  return (
    <div style={{ fontFamily: "'Inter', 'Segoe UI', sans-serif" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 28 }}>
        {[
          { label: "Total Orders", value: stats.total, icon: "📦" },
          { label: "Revenue", value: `$${stats.revenue}`, icon: "💰" },
          { label: "Pending", value: stats.pending, icon: "⏳" },
          { label: "Shipped", value: stats.shipped, icon: "🚚" },
        ].map((s) => (
          <div key={s.label} style={{ background: "#fff", borderRadius: 12, padding: "20px 24px", boxShadow: "0 1px 3px rgba(0,0,0,0.08)", border: "1px solid #F1F5F9" }}>
            <div style={{ fontSize: 24, marginBottom: 6 }}>{s.icon}</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: "#0F172A" }}>{s.value}</div>
            <div style={{ fontSize: 13, color: "#64748B", marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
        {["all", ...statuses].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            style={{
              padding: "6px 16px", borderRadius: 20, border: "none", cursor: "pointer",
              fontWeight: 600, fontSize: 13, transition: "all .15s",
              background: filter === s ? "#6366F1" : "#F1F5F9",
              color: filter === s ? "#fff" : "#475569",
            }}
          >
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      <div style={{ background: "#fff", borderRadius: 14, boxShadow: "0 1px 3px rgba(0,0,0,0.08)", overflow: "hidden", border: "1px solid #F1F5F9" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "#F8FAFC", borderBottom: "1px solid #E2E8F0" }}>
              {["Order ID", "Customer", "Design", "Price", "Complexity", "Status", "Action"].map((h) => (
                <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 12, fontWeight: 700, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.05em" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={7} style={{ padding: 40, textAlign: "center", color: "#94A3B8" }}>No orders found</td></tr>
            ) : (
              filtered.map((order, i) => {
                const sc = statusColors[order.status];
                return (
                  <tr key={order.id} style={{ borderBottom: "1px solid #F1F5F9", background: i % 2 === 0 ? "#fff" : "#FAFAFA" }}>
                    <td style={{ padding: "14px 16px", fontFamily: "monospace", fontSize: 13, color: "#6366F1", fontWeight: 600 }}>#{order.id.slice(-6).toUpperCase()}</td>
                    <td style={{ padding: "14px 16px" }}>
                      <div style={{ fontWeight: 600, fontSize: 14, color: "#0F172A" }}>{order.customer}</div>
                      <div style={{ fontSize: 12, color: "#94A3B8" }}>{order.email}</div>
                    </td>
                    <td style={{ padding: "14px 16px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{ width: 28, height: 28, borderRadius: 6, background: order.design.shirtColor, border: "1px solid rgba(0,0,0,0.1)" }} />
                        <div>
                          <div style={{ fontSize: 13, color: "#374151" }}>{order.design.texts.length} text{order.design.texts.length !== 1 ? "s" : ""}, {order.design.logos.length} logo{order.design.logos.length !== 1 ? "s" : ""}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: "14px 16px", fontWeight: 700, color: "#0F172A" }}>${order.price}</td>
                    <td style={{ padding: "14px 16px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <div style={{ height: 4, width: 60, background: "#E2E8F0", borderRadius: 2, overflow: "hidden" }}>
                          <div style={{ height: "100%", width: `${Math.min(100, order.complexity * 2)}%`, background: order.complexity > 30 ? "#DC2626" : order.complexity > 15 ? "#D97706" : "#22C55E", borderRadius: 2 }} />
                        </div>
                        <span style={{ fontSize: 12, color: "#64748B" }}>{order.complexity}</span>
                      </div>
                    </td>
                    <td style={{ padding: "14px 16px" }}>
                      <span style={{ padding: "4px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600, background: sc.bg, color: sc.text }}>
                        {sc.label}
                      </span>
                    </td>
                    <td style={{ padding: "14px 16px" }}>
                      <select
                        value={order.status}
                        onChange={(e) => onUpdateStatus(order.id, e.target.value)}
                        style={{ padding: "5px 10px", borderRadius: 8, border: "1px solid #E2E8F0", fontSize: 13, cursor: "pointer", background: "#fff", color: "#374151" }}
                      >
                        {statuses.map((s) => (
                          <option key={s} value={s}>{statusColors[s].label}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Checkout Modal ─────────────────────────────────────────────────────────────
function CheckoutModal({ design, price, defaultName, defaultEmail, onClose, onConfirm }) {
  const [form, setForm] = useState({ name: defaultName || "", email: defaultEmail || "", address: "", size: "M", quantity: 1 });
  const [step, setStep] = useState(1);

  const handleSubmit = () => {
    if (!form.name || !form.email || !form.address) return;
    onConfirm(form);
    setStep(2);
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, backdropFilter: "blur(4px)" }}>
      <div style={{ background: "#fff", borderRadius: 20, padding: 40, width: "100%", maxWidth: 480, boxShadow: "0 25px 50px rgba(0,0,0,0.25)" }}>
        {step === 1 ? (
          <>
            <h2 style={{ margin: "0 0 6px", fontSize: 22, color: "#0F172A" }}>Complete Your Order</h2>
            <p style={{ margin: "0 0 24px", color: "#64748B", fontSize: 14 }}>Fill in your details to finalize your custom tee</p>
            {[
              { label: "Full Name", key: "name", placeholder: "Jane Smith" },
              { label: "Email", key: "email", placeholder: "jane@example.com" },
              { label: "Shipping Address", key: "address", placeholder: "123 Main St, City, State 12345" },
            ].map((f) => (
              <div key={f.key} style={{ marginBottom: 16 }}>
                <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 6 }}>{f.label}</label>
                <input
                  value={form[f.key]}
                  onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                  placeholder={f.placeholder}
                  style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: "1px solid #E2E8F0", fontSize: 14, boxSizing: "border-box", outline: "none" }}
                />
              </div>
            ))}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>
              <div>
                <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 6 }}>Size</label>
                <select value={form.size} onChange={(e) => setForm({ ...form, size: e.target.value })}
                  style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: "1px solid #E2E8F0", fontSize: 14 }}>
                  {["XS", "S", "M", "L", "XL", "XXL"].map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 6 }}>Quantity</label>
                <input type="number" min="1" max="99" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: parseInt(e.target.value) || 1 })}
                  style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: "1px solid #E2E8F0", fontSize: 14, boxSizing: "border-box" }} />
              </div>
            </div>
            <div style={{ background: "#F8FAFC", borderRadius: 12, padding: "16px 20px", marginBottom: 24 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, color: "#64748B", marginBottom: 6 }}>
                <span>Unit price</span><span>${price}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, color: "#64748B", marginBottom: 8 }}>
                <span>Quantity</span><span>×{form.quantity}</span>
              </div>
              <div style={{ borderTop: "1px solid #E2E8F0", paddingTop: 8, display: "flex", justifyContent: "space-between", fontSize: 17, fontWeight: 700, color: "#0F172A" }}>
                <span>Total</span><span>${(price * form.quantity).toFixed(2)}</span>
              </div>
            </div>
            <div style={{ display: "flex", gap: 12 }}>
              <button onClick={onClose} style={{ flex: 1, padding: "12px", borderRadius: 12, border: "1px solid #E2E8F0", background: "#fff", cursor: "pointer", fontSize: 14, fontWeight: 600, color: "#64748B" }}>Cancel</button>
              <button onClick={handleSubmit} style={{ flex: 2, padding: "12px", borderRadius: 12, border: "none", background: "#6366F1", color: "#fff", cursor: "pointer", fontSize: 14, fontWeight: 700 }}>
                Place Order — ${(price * form.quantity).toFixed(2)}
              </button>
            </div>
          </>
        ) : (
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 56, marginBottom: 16 }}>🎉</div>
            <h2 style={{ fontSize: 24, color: "#0F172A", margin: "0 0 8px" }}>Order Confirmed!</h2>
            <p style={{ color: "#64748B", marginBottom: 24 }}>Your custom tee is on its way to production. Check your email for updates.</p>
            <button onClick={onClose} style={{ padding: "12px 32px", borderRadius: 12, border: "none", background: "#6366F1", color: "#fff", cursor: "pointer", fontSize: 15, fontWeight: 700 }}>
              Design Another Tee
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Main App ──────────────────────────────────────────────────────────────────
export default function App() {
  // ── Auth state ── this is the bridge between SignupForm/LoginForm and the rest of the app
  const [authView, setAuthView] = useState("signup"); // "signup" | "login"
  const [auth, setAuth] = useState(null); // null = logged out, otherwise { name, email, token }

  const [view, setView] = useState("designer"); // designer | admin
  const [selectedId, setSelectedId] = useState(null);
  const [showCheckout, setShowCheckout] = useState(false);

  const [design, setDesign] = useState({
    shirtColor: "#F5F5F0",
    texts: [],
    logos: [],
  });

  const [orders, setOrders] = useState([
    { id: "ord_a1b2c3d4", customer: "Alex Rivera", email: "alex@example.com", status: "pending", price: 34.99, complexity: 18, design: { shirtColor: "#1B2A4A", texts: [{ id: "t1" }], logos: [] }, createdAt: new Date().toISOString() },
    { id: "ord_e5f6g7h8", customer: "Maya Chen", email: "maya@example.com", status: "processing", price: 52.49, complexity: 42, design: { shirtColor: "#DC2626", texts: [{ id: "t1" }, { id: "t2" }], logos: [{ id: "l1" }] }, createdAt: new Date().toISOString() },
    { id: "ord_i9j0k1l2", customer: "Jordan Park", email: "jordan@example.com", status: "printing", price: 28.99, complexity: 10, design: { shirtColor: "#1A1A1A", texts: [{ id: "t1" }], logos: [] }, createdAt: new Date().toISOString() },
    { id: "ord_m3n4o5p6", customer: "Sam Torres", email: "sam@example.com", status: "shipped", price: 61.99, complexity: 55, design: { shirtColor: "#166534", texts: [{ id: "t1" }], logos: [{ id: "l1" }, { id: "l2" }] }, createdAt: new Date().toISOString() },
  ]);

  // ── Auth handlers ──────────────────────────────────────────────────────────
  const handleSignup = async ({ name, email, password }) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Signup failed");
      }
      setAuth({ name: data.data.name, email: data.data.email, token: data.data.token });
    } catch (err) {
      throw new Error(err.message || "Signup failed");
    }
  };

  const handleLogin = async ({ email, password }) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }
      setAuth({ name: data.data.name, email: data.data.email, token: data.data.token });
    } catch (err) {
      throw new Error(err.message || "Login failed");
    }
  };

  const handleLogout = () => {
    setAuth(null);
    setAuthView("signup");
    setView("designer");
    setSelectedId(null);
  };

  // ── Gate: render signup/login until authenticated ───────────────────────────
  if (!auth) {
    return authView === "signup" ? (
      <SignupForm
        onSignup={handleSignup}
        onSwitchToLogin={() => setAuthView("login")}
      />
    ) : (
      <LoginForm
        onLogin={handleLogin}
        onSwitchToSignup={() => setAuthView("signup")}
      />
    );
  }

  const price = calculatePrice(design);
  const complexity = calculateComplexity(design);

  const addText = () => {
    const id = `text_${Date.now()}`;
    setDesign((d) => ({
      ...d,
      texts: [...d.texts, { id, content: "Your Text", x: 200, y: 180, fontSize: 24, color: "#1A1A1A", font: "Arial Black", bold: false, italic: false }],
    }));
    setSelectedId(id);
  };

  const updateText = (id, changes) =>
    setDesign((d) => ({ ...d, texts: d.texts.map((t) => (t.id === id ? { ...t, ...changes } : t)) }));

  const removeSelected = () => {
    if (!selectedId) return;
    setDesign((d) => ({
      ...d,
      texts: d.texts.filter((t) => t.id !== selectedId),
      logos: d.logos.filter((l) => l.id !== selectedId),
    }));
    setSelectedId(null);
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const id = `logo_${Date.now()}`;
      setDesign((d) => ({
        ...d,
        logos: [...d.logos, { id, src: ev.target.result, x: 200, y: 170, width: 80, height: 80 }],
      }));
      setSelectedId(id);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const updateLogo = (id, changes) =>
    setDesign((d) => ({ ...d, logos: d.logos.map((l) => (l.id === id ? { ...l, ...changes } : l)) }));

  const selectedText = design.texts.find((t) => t.id === selectedId);
  const selectedLogo = design.logos.find((l) => l.id === selectedId);

  const handleOrderConfirm = (form) => {
    const newOrder = {
      id: `ord_${Math.random().toString(36).slice(2, 10)}`,
      customer: form.name,
      email: form.email,
      status: "pending",
      price,
      complexity: Math.round(complexity),
      design: { ...design },
      createdAt: new Date().toISOString(),
    };
    setOrders((o) => [newOrder, ...o]);
  };

  const updateOrderStatus = (id, status) =>
    setOrders((o) => o.map((order) => (order.id === id ? { ...order, status } : order)));

  const complexityLabel = complexity < 10 ? { label: "Simple", color: "#22C55E" } : complexity < 25 ? { label: "Moderate", color: "#F59E0B" } : { label: "Complex", color: "#DC2626" };

  // Avatar initials from the logged-in user's name
  const initials = auth.name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div style={{ minHeight: "100vh", background: "#F8FAFC", fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif" }}>
      {/* Header */}
      <header style={{ background: "#fff", borderBottom: "1px solid #E2E8F0", padding: "0 32px", display: "flex", alignItems: "center", height: 60, position: "sticky", top: 0, zIndex: 50 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginRight: "auto" }}>
          <div style={{ width: 32, height: 32, background: "linear-gradient(135deg, #6366F1, #8B5CF6)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>👕</div>
          <span style={{ fontWeight: 800, fontSize: 18, color: "#0F172A", letterSpacing: "-0.02em" }}>PrintCraft</span>
          <span style={{ fontSize: 11, fontWeight: 600, background: "#EDE9FE", color: "#7C3AED", padding: "2px 8px", borderRadius: 20, letterSpacing: "0.05em" }}>STUDIO</span>
        </div>
        <nav style={{ display: "flex", gap: 4, marginRight: 20 }}>
          {[{ id: "designer", label: "Designer", icon: "✏️" }, { id: "admin", label: "Admin", icon: "📊" }].map((v) => (
            <button key={v.id} onClick={() => setView(v.id)} style={{
              padding: "6px 18px", borderRadius: 8, border: "none", cursor: "pointer",
              fontWeight: 600, fontSize: 13, transition: "all .15s",
              background: view === v.id ? "#6366F1" : "transparent",
              color: view === v.id ? "#fff" : "#64748B",
            }}>
              {v.icon} {v.label}
            </button>
          ))}
        </nav>
        {/* Logged-in user + logout */}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: "50%", background: "#EEF2FF", color: "#6366F1", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 13 }}>
            {initials}
          </div>
          <span style={{ fontSize: 13, fontWeight: 600, color: "#374151" }}>{auth.name}</span>
          <button
            onClick={handleLogout}
            style={{ padding: "5px 12px", borderRadius: 8, border: "1px solid #E2E8F0", background: "#fff", color: "#64748B", fontSize: 12, fontWeight: 600, cursor: "pointer" }}
          >
            Log out
          </button>
        </div>
      </header>

      <main style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 24px" }}>
        {view === "designer" ? (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: 24, alignItems: "start" }}>
            <div style={{ background: "#fff", borderRadius: 20, padding: 32, boxShadow: "0 1px 3px rgba(0,0,0,0.06)", border: "1px solid #F1F5F9" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
                <div>
                  <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: "#0F172A", letterSpacing: "-0.02em" }}>Design Your Tee</h1>
                  <p style={{ margin: "4px 0 0", color: "#94A3B8", fontSize: 13 }}>Drag elements to reposition them on the canvas</p>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 26, fontWeight: 800, color: "#6366F1" }}>${price}</div>
                  <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 20, background: complexityLabel.color + "20", color: complexityLabel.color }}>
                    {complexityLabel.label} design
                  </span>
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "center", background: "radial-gradient(ellipse at center, #E0E7FF 0%, #F8FAFC 70%)", borderRadius: 16, padding: "24px 0" }}>
                <TShirtCanvas
                  design={design}
                  onUpdateText={updateText}
                  onUpdateLogo={updateLogo}
                  selectedId={selectedId}
                  onSelect={setSelectedId}
                />
              </div>

              <div style={{ marginTop: 24 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 10 }}>Shirt Color</div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {SHIRT_COLORS.map((c) => (
                    <button
                      key={c.hex}
                      title={c.name}
                      onClick={() => setDesign((d) => ({ ...d, shirtColor: c.hex }))}
                      style={{
                        width: 32, height: 32, borderRadius: 8, border: design.shirtColor === c.hex ? "3px solid #6366F1" : "2px solid #E2E8F0",
                        background: c.hex, cursor: "pointer", transition: "transform .1s",
                        transform: design.shirtColor === c.hex ? "scale(1.15)" : "scale(1)",
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div style={{ background: "#fff", borderRadius: 16, padding: 20, boxShadow: "0 1px 3px rgba(0,0,0,0.06)", border: "1px solid #F1F5F9" }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 14 }}>Add Elements</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  <button onClick={addText} style={{ padding: "12px", borderRadius: 12, border: "2px dashed #C7D2FE", background: "#EEF2FF", color: "#6366F1", cursor: "pointer", fontWeight: 700, fontSize: 14, transition: "all .15s" }}>
                    + Text
                  </button>
                  <label style={{ padding: "12px", borderRadius: 12, border: "2px dashed #BBF7D0", background: "#F0FDF4", color: "#15803D", cursor: "pointer", fontWeight: 700, fontSize: 14, textAlign: "center", display: "block" }}>
                    + Logo
                    <input type="file" accept="image/*" onChange={handleLogoUpload} style={{ display: "none" }} />
                  </label>
                </div>
              </div>

              {selectedText && (
                <div style={{ background: "#fff", borderRadius: 16, padding: 20, boxShadow: "0 1px 3px rgba(0,0,0,0.06)", border: "1px solid #F1F5F9" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.05em" }}>Edit Text</div>
                    <button onClick={removeSelected} style={{ padding: "4px 10px", borderRadius: 8, border: "none", background: "#FEF2F2", color: "#DC2626", cursor: "pointer", fontSize: 12, fontWeight: 600 }}>Remove</button>
                  </div>
                  <input
                    value={selectedText.content}
                    onChange={(e) => updateText(selectedId, { content: e.target.value })}
                    style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: "1px solid #E2E8F0", fontSize: 14, marginBottom: 12, boxSizing: "border-box" }}
                    placeholder="Enter text..."
                  />
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 600, color: "#94A3B8", marginBottom: 5 }}>FONT SIZE</div>
                      <input type="range" min="12" max="52" value={selectedText.fontSize}
                        onChange={(e) => updateText(selectedId, { fontSize: parseInt(e.target.value) })}
                        style={{ width: "100%" }} />
                      <div style={{ fontSize: 11, color: "#94A3B8", textAlign: "right" }}>{selectedText.fontSize}px</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 600, color: "#94A3B8", marginBottom: 5 }}>FONT</div>
                      <select value={selectedText.font} onChange={(e) => updateText(selectedId, { font: e.target.value })}
                        style={{ width: "100%", padding: "6px 10px", borderRadius: 8, border: "1px solid #E2E8F0", fontSize: 12 }}>
                        {FONTS.map((f) => <option key={f} value={f} style={{ fontFamily: f }}>{f}</option>)}
                      </select>
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 600, color: "#94A3B8", marginBottom: 8 }}>TEXT COLOR</div>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      {TEXT_COLORS.map((c) => (
                        <button key={c} onClick={() => updateText(selectedId, { color: c })}
                          style={{ width: 28, height: 28, borderRadius: 6, background: c, border: selectedText.color === c ? "3px solid #6366F1" : "2px solid #E2E8F0", cursor: "pointer" }} />
                      ))}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                    {[{ key: "bold", label: "B", style: { fontWeight: 900 } }, { key: "italic", label: "I", style: { fontStyle: "italic" } }].map((b) => (
                      <button key={b.key} onClick={() => updateText(selectedId, { [b.key]: !selectedText[b.key] })}
                        style={{ ...b.style, padding: "6px 14px", borderRadius: 8, border: "1px solid #E2E8F0", cursor: "pointer", background: selectedText[b.key] ? "#6366F1" : "#fff", color: selectedText[b.key] ? "#fff" : "#374151", fontSize: 14 }}>
                        {b.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {selectedLogo && (
                <div style={{ background: "#fff", borderRadius: 16, padding: 20, boxShadow: "0 1px 3px rgba(0,0,0,0.06)", border: "1px solid #F1F5F9" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.05em" }}>Edit Logo</div>
                    <button onClick={removeSelected} style={{ padding: "4px 10px", borderRadius: 8, border: "none", background: "#FEF2F2", color: "#DC2626", cursor: "pointer", fontSize: 12, fontWeight: 600 }}>Remove</button>
                  </div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: "#94A3B8", marginBottom: 5 }}>SIZE</div>
                  <input type="range" min="30" max="160" value={selectedLogo.width}
                    onChange={(e) => updateLogo(selectedId, { width: parseInt(e.target.value), height: parseInt(e.target.value) })}
                    style={{ width: "100%" }} />
                  <div style={{ fontSize: 11, color: "#94A3B8", textAlign: "right" }}>{selectedLogo.width}×{selectedLogo.height}px</div>
                </div>
              )}

              <div style={{ background: "linear-gradient(135deg, #6366F1, #8B5CF6)", borderRadius: 16, padding: 20, color: "#fff" }}>
                <div style={{ fontSize: 13, fontWeight: 700, opacity: 0.8, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 14 }}>Price Breakdown</div>
                {[
                  { label: "Base price", value: `$${BASE_PRICE}` },
                  { label: `Design complexity (${Math.round(complexity)} pts)`, value: `+$${Math.min(complexity * 0.75, 25).toFixed(2)}` },
                  { label: `Text layers (×${design.texts.length})`, value: `+$${(design.texts.length * 1.5).toFixed(2)}` },
                  { label: `Logo prints (×${design.logos.length})`, value: `+$${(design.logos.length * 3.5).toFixed(2)}` },
                ].map((row) => (
                  <div key={row.label} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6, opacity: 0.9 }}>
                    <span>{row.label}</span><span>{row.value}</span>
                  </div>
                ))}
                <div style={{ borderTop: "1px solid rgba(255,255,255,0.3)", marginTop: 10, paddingTop: 10, display: "flex", justifyContent: "space-between", fontSize: 20, fontWeight: 800 }}>
                  <span>Total</span><span>${price}</span>
                </div>
              </div>

              <button
                onClick={() => setShowCheckout(true)}
                disabled={design.texts.length === 0 && design.logos.length === 0}
                style={{
                  width: "100%", padding: "16px", borderRadius: 14, border: "none",
                  background: design.texts.length === 0 && design.logos.length === 0 ? "#E2E8F0" : "linear-gradient(135deg, #6366F1, #8B5CF6)",
                  color: design.texts.length === 0 && design.logos.length === 0 ? "#94A3B8" : "#fff",
                  cursor: design.texts.length === 0 && design.logos.length === 0 ? "not-allowed" : "pointer",
                  fontSize: 15, fontWeight: 800, letterSpacing: "-0.01em", transition: "all .2s",
                }}
              >
                {design.texts.length === 0 && design.logos.length === 0 ? "Add an element to order" : `Order Now — $${price}`}
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div style={{ marginBottom: 28 }}>
              <h1 style={{ margin: "0 0 6px", fontSize: 26, fontWeight: 800, color: "#0F172A", letterSpacing: "-0.02em" }}>Order Dashboard</h1>
              <p style={{ margin: 0, color: "#64748B", fontSize: 14 }}>Manage and fulfill custom print orders</p>
            </div>
            <AdminDashboard orders={orders} onUpdateStatus={updateOrderStatus} />
          </div>
        )}
      </main>

      {showCheckout && (
        <CheckoutModal
          design={design}
          price={price}
          defaultName={auth.name}
          defaultEmail={auth.email}
          onClose={() => setShowCheckout(false)}
          onConfirm={handleOrderConfirm}
        />
      )}
    </div>
  );
}
