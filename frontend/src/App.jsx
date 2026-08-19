import React, { useState, useMemo } from "react";
import {
  Camera, Mic, MapPin, Search, LogIn, LayoutDashboard, AlertTriangle,
  CheckCircle2, Clock, FileText, Building2, TrendingUp, Users, ChevronRight,
  Upload, Square, Globe, ArrowRight, ArrowLeft, Shield, Droplets, Zap,
  Trash2, Construction, Filter, MoreHorizontal, BarChart3, Settings,
  LogOut, Eye, ChevronDown, Sparkles, Bell, Copy, Check, Sun, Moon,
  Smartphone, UserRound, KeyRound
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

/* ---------------------------------------------------------------------
   DESIGN TOKENS
   Paper ledger / municipal-file aesthetic. Navy authority, marigold
   civic-signage amber, brick for urgency, ledger green for resolved.
   Every token is a CSS custom property, so switching the value set on
   the root wrapper (see THEME_VARS + App) re-themes the whole app —
   no component below needs to know which theme is active.
--------------------------------------------------------------------- */
const T = {
  paper: "var(--jm-paper)",
  paperDeep: "var(--jm-paperDeep)",
  card: "var(--jm-card)",
  ink: "var(--jm-ink)",
  inkSoft: "var(--jm-inkSoft)",
  navy: "var(--jm-navy)",
  navyDeep: "var(--jm-navyDeep)",
  amber: "var(--jm-amber)",
  amberDeep: "var(--jm-amberDeep)",
  brick: "var(--jm-brick)",
  green: "var(--jm-green)",
  line: "var(--jm-line)",
};

const THEME_VARS = {
  light: {
    "--jm-paper": "#EDEBDF", "--jm-paperDeep": "#E3E0D0", "--jm-card": "#F8F7F0",
    "--jm-ink": "#1C1E1A", "--jm-inkSoft": "#5B5C52", "--jm-navy": "#1E3A5F",
    "--jm-navyDeep": "#142942", "--jm-amber": "#DE9A2F", "--jm-amberDeep": "#B87A1C",
    "--jm-brick": "#B3452C", "--jm-green": "#3D7A5C", "--jm-line": "#CFCBB6",
  },
  dark: {
    "--jm-paper": "#15171A", "--jm-paperDeep": "#0D0E10", "--jm-card": "#1D2023",
    "--jm-ink": "#EDEBDF", "--jm-inkSoft": "#9C9B8F", "--jm-navy": "#5087BE",
    "--jm-navyDeep": "#0B1622", "--jm-amber": "#F0AC46", "--jm-amberDeep": "#D68F28",
    "--jm-brick": "#D8785A", "--jm-green": "#5CA687", "--jm-line": "rgba(237,235,223,0.16)",
  },
};

/* ---------------------------------------------------------------------
   LANGUAGE STRINGS (EN / HI)
--------------------------------------------------------------------- */
const STRINGS = {
  nav: { report: { EN: "Report an issue", HI: "शिकायत दर्ज करें" }, track: { EN: "Track complaint", HI: "शिकायत ट्रैक करें" }, feedback: { EN: "Feedback", HI: "प्रतिक्रिया" }, citizenLogin: { EN: "Login", HI: "लॉगिन" }, officerLogin: { EN: "Officer login", HI: "अधिकारी लॉगिन" } },
  landing: {
    kicker: { EN: "Public complaint desk · District administration", HI: "जन शिकायत डेस्क · जिला प्रशासन" },
    h1a: { EN: "Report a civic problem.", HI: "किसी नागरिक समस्या की शिकायत करें।" },
    h1b: { EN: "Let AI take it to the right desk.", HI: "AI उसे सही विभाग तक पहुँचाएगा।" },
    sub: { EN: "No more calling three departments to find the right one. Describe the problem once — JanMitra reads it, files it, and hands it to the officer who can actually fix it.", HI: "अब तीन-तीन विभागों में फ़ोन लगाने की ज़रूरत नहीं। समस्या एक बार बताइए — JanMitra उसे पढ़ता है, दर्ज करता है, और सही अधिकारी तक पहुँचाता है।" },
    ctaReport: { EN: "Report an issue", HI: "शिकायत दर्ज करें" },
    ctaTrack: { EN: "Track a complaint", HI: "शिकायत ट्रैक करें" },
    statFiled: { EN: "complaints filed", HI: "शिकायतें दर्ज" },
    statResolved: { EN: "resolved", HI: "सुलझाई गईं" },
    statAI: { EN: "routed correctly by AI", HI: "AI द्वारा सही रूट की गईं" },
    processTitle: { EN: "How a complaint moves through the system", HI: "एक शिकायत सिस्टम में कैसे आगे बढ़ती है" },
    featTitle: { EN: "Built for how citizens actually report problems", HI: "नागरिक जैसे शिकायत करते हैं, उसी के लिए बनाया गया" },
    featSub: { EN: "Every complaint goes through the same AI pipeline, whatever form it arrives in.", HI: "चाहे शिकायत किसी भी रूप में आए, हर एक उसी AI प्रक्रिया से गुज़रती है।" },
    footer: { EN: "JanMitra · District Administration Public Grievance Portal · Available in English & हिंदी", HI: "JanMitra · जिला प्रशासन जन शिकायत पोर्टल · English व हिंदी में उपलब्ध" },
  },
};
function t(section, key, lang) {
  return (STRINGS[section] && STRINGS[section][key] && STRINGS[section][key][lang]) || (STRINGS[section] && STRINGS[section][key] && STRINGS[section][key].EN) || "";
}

const FONTS = `
@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap');

.janmitra * { box-sizing: border-box; }
.janmitra { font-family: 'Inter', sans-serif; color: ${T.ink}; }
.janmitra .disp { font-family: 'Space Grotesk', sans-serif; }
.janmitra .mono { font-family: 'JetBrains Mono', monospace; }

.janmitra .stamp {
  border: 2.5px solid currentColor;
  border-radius: 999px;
  transform: rotate(-8deg);
  position: relative;
}
.janmitra .stamp::before {
  content: "";
  position: absolute;
  inset: 4px;
  border: 1px solid currentColor;
  border-radius: 999px;
  opacity: .5;
}

.janmitra .ticket {
  position: relative;
  background: ${T.card};
  border: 1.5px solid ${T.line};
}
.janmitra .ticket::before, .janmitra .ticket::after {
  content: "";
  position: absolute;
  width: 22px; height: 22px;
  background: ${T.paper};
  border: 1.5px solid ${T.line};
  border-radius: 999px;
  top: 50%;
  transform: translateY(-50%);
}
.janmitra .ticket::before { left: -12px; }
.janmitra .ticket::after { right: -12px; }
.janmitra .perf {
  border-left: 2px dashed ${T.line};
}

.janmitra button { font-family: inherit; cursor: pointer; }
.janmitra input, .janmitra textarea { font-family: inherit; }
.janmitra input:focus, .janmitra textarea:focus, .janmitra button:focus-visible {
  outline: 2px solid ${T.amber};
  outline-offset: 2px;
}
.janmitra .btn-primary {
  background: ${T.navy}; color: #fff; border: none;
  transition: background .15s ease, transform .1s ease;
}
.janmitra .btn-primary:hover { background: ${T.navyDeep}; }
.janmitra .btn-primary:active { transform: scale(.98); }

.janmitra .card-hover { transition: transform .15s ease, box-shadow .15s ease; }
.janmitra .card-hover:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(30,58,95,.1); }

.janmitra .tab-underline {
  position: relative;
}
.janmitra .tab-underline.active::after {
  content: "";
  position: absolute;
  left: 0; right: 0; bottom: -1px;
  height: 2px;
  background: ${T.amber};
}

.janmitra .scrollbar-thin::-webkit-scrollbar { height: 6px; width: 6px; }
.janmitra .scrollbar-thin::-webkit-scrollbar-thumb { background: ${T.line}; border-radius: 4px; }

.janmitra .fade-in { animation: civicFadeIn .35s ease both; }
@keyframes civicFadeIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }

@media (prefers-reduced-motion: reduce) {
  .janmitra * { animation: none !important; transition: none !important; }
}
`;

/* ---------------------------------------------------------------------
   MOCK DATA
--------------------------------------------------------------------- */
/* Fixed categorical accent colors — deliberately not theme-linked, like
   most dashboard category colors, so chart segments stay identifiable
   whichever theme is active. */
const DEPTS = [
  { name: "Public Works", icon: Construction, color: "#3E74B0", pct: 34 },
  { name: "Sanitation", icon: Trash2, color: "#4F9E78", pct: 26 },
  { name: "Water Supply", icon: Droplets, color: "#3B9EC7", pct: 18 },
  { name: "Electricity", icon: Zap, color: "#D6972F", pct: 14 },
  { name: "Others", icon: Building2, color: "#8A8A7C", pct: 8 },
];

const PRIORITY = [
  { name: "Critical", color: "#C1523A", pct: 12 },
  { name: "High", color: "#D6972F", pct: 31 },
  { name: "Medium", color: "#3B9EC7", pct: 40 },
  { name: "Low", color: "#4F9E78", pct: 17 },
];

const COMPLAINTS = [
  { id: "JM-2K26-0847", issue: "Large pothole near Civil Lines crossing", dept: "Public Works", priority: "High", status: "In Progress", date: "09 Aug" },
  { id: "JM-2K26-0846", issue: "Overflowing garbage bin, MG Road", dept: "Sanitation", priority: "Medium", status: "Assigned", date: "09 Aug" },
  { id: "JM-2K26-0845", issue: "No water supply for 3 days, Sector 12", dept: "Water Supply", priority: "Critical", status: "In Progress", date: "08 Aug" },
  { id: "JM-2K26-0844", issue: "Streetlight not working, Park Road", dept: "Electricity", priority: "Low", status: "Resolved", date: "08 Aug" },
  { id: "JM-2K26-0843", issue: "Broken footpath tiles near school", dept: "Public Works", priority: "Medium", status: "Submitted", date: "07 Aug" },
  { id: "JM-2K26-0842", issue: "Sewage leak, Rajapur Colony", dept: "Sanitation", priority: "Critical", status: "Resolved", date: "06 Aug" },
];

const STATUS_STYLE = {
  Submitted: { bg: `color-mix(in srgb, ${T.inkSoft} 16%, transparent)`, fg: T.inkSoft },
  Assigned: { bg: "color-mix(in srgb, #3B9EC7 16%, transparent)", fg: "#3B9EC7" },
  "In Progress": { bg: `color-mix(in srgb, ${T.amberDeep} 18%, transparent)`, fg: T.amberDeep },
  Resolved: { bg: `color-mix(in srgb, ${T.green} 16%, transparent)`, fg: T.green },
};
const PRIORITY_STYLE = {
  Critical: T.brick, High: T.amberDeep, Medium: "#3B9EC7", Low: T.green,
};

/* ---------------------------------------------------------------------
   SMALL SHARED PIECES
--------------------------------------------------------------------- */
function Badge({ children, color, style }) {
  return (
    <span
      className="mono"
      style={{
        display: "inline-flex", alignItems: "center", gap: 6,
        padding: "3px 10px", borderRadius: 999, fontSize: 11,
        fontWeight: 600, letterSpacing: ".03em", textTransform: "uppercase",
        background: color ? `color-mix(in srgb, ${color} 14%, transparent)` : STATUS_STYLE[children]?.bg,
        color: color || STATUS_STYLE[children]?.fg,
        ...style,
      }}
    >
      {children}
    </span>
  );
}

function StampBadge({ label, color = T.green }) {
  return (
    <div
      className="stamp disp"
      style={{
        color, width: 92, height: 92, display: "flex", alignItems: "center",
        justifyContent: "center", textAlign: "center", fontSize: 11,
        fontWeight: 700, letterSpacing: ".04em", textTransform: "uppercase",
        lineHeight: 1.25, padding: 8, flexShrink: 0,
      }}
    >
      {label}
    </div>
  );
}

function DonutChart({ data, size = 168 }) {
  const r = size / 2 - 16;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <g transform={`translate(${size / 2},${size / 2}) rotate(-90)`}>
        <circle r={r} fill="none" stroke={T.paperDeep} strokeWidth="20" />
        {data.map((d, i) => {
          const dash = (d.pct / 100) * c;
          const el = (
            <circle
              key={i} r={r} fill="none" stroke={d.color} strokeWidth="20"
              strokeDasharray={`${dash} ${c - dash}`}
              strokeDashoffset={-offset}
              strokeLinecap="butt"
            />
          );
          offset += dash;
          return el;
        })}
      </g>
      <text x="50%" y="47%" textAnchor="middle" className="disp" fontSize="22" fontWeight="700" fill={T.ink}>1,284</text>
      <text x="50%" y="60%" textAnchor="middle" fontSize="10" fill={T.inkSoft}>total filed</text>
    </svg>
  );
}

function BarRow({ label, pct, color, icon: Icon }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
      {Icon && <Icon size={14} color={color} style={{ flexShrink: 0 }} />}
      <div style={{ width: 96, fontSize: 12.5, color: T.inkSoft, flexShrink: 0 }}>{label}</div>
      <div style={{ flex: 1, height: 8, background: T.paperDeep, borderRadius: 4, overflow: "hidden" }}>
        <div style={{ width: `${pct}%`, height: "100%", background: color, borderRadius: 4 }} />
      </div>
      <div className="mono" style={{ width: 34, textAlign: "right", fontSize: 12, fontWeight: 600 }}>{pct}%</div>
    </div>
  );
}

function TrendLine() {
  const pts = [22, 30, 26, 38, 44, 40, 52, 48, 60, 56, 66, 72];
  const w = 560, h = 160, pad = 12;
  const max = Math.max(...pts), min = Math.min(...pts);
  const norm = (v) => h - pad - ((v - min) / (max - min)) * (h - pad * 2);
  const step = (w - pad * 2) / (pts.length - 1);
  const path = pts.map((v, i) => `${i === 0 ? "M" : "L"} ${pad + i * step} ${norm(v)}`).join(" ");
  const area = `${path} L ${pad + (pts.length - 1) * step} ${h} L ${pad} ${h} Z`;
  return (
    <svg width="100%" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{ display: "block" }}>
      <defs>
        <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={T.navy} stopOpacity="0.18" />
          <stop offset="100%" stopColor={T.navy} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#trendFill)" />
      <path d={path} fill="none" stroke={T.navy} strokeWidth="2.5" />
      {pts.map((v, i) => (
        <circle key={i} cx={pad + i * step} cy={norm(v)} r="3.5" fill={T.card} stroke={T.navy} strokeWidth="2" />
      ))}
    </svg>
  );
}

/* ---------------------------------------------------------------------
   TOP-LEVEL CHROME (prototype switcher)
--------------------------------------------------------------------- */
const CITIZEN_PAGES = [
  ["landing", "Landing"], ["report", "Report"], ["result", "AI Result"], ["track", "Track"], ["feedback", "Feedback"], ["citizenLogin", "Citizen Login"],
];
const OFFICER_PAGES = [
  ["login", "Officer Login"], ["dashboard", "Dashboard"], ["details", "Complaint"], ["analytics", "Analytics"],
];

function ProtoSwitcher({ page, setPage, theme, toggleTheme }) {
  return (
    <div style={{
      position: "sticky", top: 0, zIndex: 50, background: T.navyDeep, color: "#EDEBDF",
      padding: "8px 16px", display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap",
      fontSize: 12, borderBottom: `3px solid ${T.amber}`,
    }}>
      <span className="disp" style={{ fontWeight: 700, letterSpacing: ".03em", opacity: .9 }}>
        JanMitra PROTOTYPE —
      </span>
      <div style={{ display: "flex", gap: 4, flexWrap: "wrap", alignItems: "center" }}>
        <span style={{ opacity: .55, marginRight: 2 }}>Citizen:</span>
        {CITIZEN_PAGES.map(([id, label]) => (
          <button key={id} onClick={() => setPage(id)}
            style={{
              background: page === id ? T.amber : "transparent",
              color: page === id ? T.navyDeep : "#EDEBDF",
              border: `1px solid ${page === id ? T.amber : "rgba(237,235,223,.3)"}`,
              borderRadius: 999, padding: "3px 10px", fontWeight: 600,
            }}>{label}</button>
        ))}
        <span style={{ opacity: .55, margin: "0 2px 0 10px" }}>Officer:</span>
        {OFFICER_PAGES.map(([id, label]) => (
          <button key={id} onClick={() => setPage(id)}
            style={{
              background: page === id ? T.amber : "transparent",
              color: page === id ? T.navyDeep : "#EDEBDF",
              border: `1px solid ${page === id ? T.amber : "rgba(237,235,223,.3)"}`,
              borderRadius: 999, padding: "3px 10px", fontWeight: 600,
            }}>{label}</button>
        ))}
        <span style={{ marginLeft: 10 }}>
          <ThemeToggle theme={theme} toggleTheme={toggleTheme} light />
        </span>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------
   CITIZEN NAV
--------------------------------------------------------------------- */
function ThemeToggle({ theme, toggleTheme, light }) {
  const border = light ? "rgba(255,255,255,.3)" : T.line;
  const bg = light ? "rgba(255,255,255,.08)" : T.card;
  const fg = light ? "#fff" : T.ink;
  return (
    <button onClick={toggleTheme} aria-label="Toggle dark mode"
      style={{ background: bg, border: `1px solid ${border}`, color: fg, borderRadius: 999, width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
      {theme === "dark" ? <Sun size={14} /> : <Moon size={14} />}
    </button>
  );
}

function CitizenNav({ setPage, lang, setLang, theme, toggleTheme }) {
  return (
    <header style={{ background: T.navy, color: "#fff" }}>
      <div style={{ maxWidth: 1120, margin: "0 auto", padding: "16px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
        <button onClick={() => setPage("landing")} style={{ background: "none", border: "none", display: "flex", alignItems: "center", gap: 9, color: "#fff" }}>
          <div className="stamp" style={{ width: 30, height: 30, borderWidth: 2, transform: "rotate(0deg)" }}>
            <Shield size={14} style={{ position: "absolute", top: 6, left: 6 }} />
          </div>
          <span className="disp" style={{ fontSize: 18, fontWeight: 700, letterSpacing: "-.01em" }}>JanMitra</span>
        </button>
        <nav style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 14, flexWrap: "wrap" }}>
          <button onClick={() => setPage("report")} style={{ background: "none", border: "none", color: "#EDEBDF" }}>{t("nav", "report", lang)}</button>
          <button onClick={() => setPage("track")} style={{ background: "none", border: "none", color: "#EDEBDF" }}>{t("nav", "track", lang)}</button>
          <button onClick={() => setPage("feedback")} style={{ background: "none", border: "none", color: "#EDEBDF" }}>{t("nav", "feedback", lang)}</button>
          <button onClick={() => setPage("citizenLogin")} style={{ background: "none", border: "none", color: "#EDEBDF", display: "flex", alignItems: "center", gap: 5 }}>
            <UserRound size={14} /> {t("nav", "citizenLogin", lang)}
          </button>
          <button onClick={() => setLang(lang === "EN" ? "HI" : "EN")}
            style={{ background: "rgba(255,255,255,.08)", border: "1px solid rgba(255,255,255,.25)", color: "#fff", borderRadius: 999, padding: "5px 12px", display: "flex", alignItems: "center", gap: 6 }}>
            <Globe size={13} /> {lang === "EN" ? "हिंदी" : "English"}
          </button>
          <ThemeToggle theme={theme} toggleTheme={toggleTheme} light />
          <button onClick={() => setPage("login")}
            className="btn-primary" style={{ background: T.amber, color: T.navyDeep, borderRadius: 8, padding: "8px 16px", fontWeight: 600, display: "flex", alignItems: "center", gap: 6 }}>
            <LogIn size={14} /> {t("nav", "officerLogin", lang)}
          </button>
        </nav>
      </div>
    </header>
  );
}

/* ---------------------------------------------------------------------
   1. LANDING PAGE
--------------------------------------------------------------------- */
function Landing({ setPage, lang, setLang, theme, toggleTheme }) {
  const stepsEN = [
    { n: "01", title: "File your complaint", d: "Snap a photo, record a voice note, or type it out — in Hindi or English." },
    { n: "02", title: "AI reads and routes it", d: "Groq-powered Llama 3 identifies the issue, the right department, and how urgent it is." },
    { n: "03", title: "An officer takes it up", d: "Your complaint lands directly on the right desk — no manual forwarding, no lost paperwork." },
    { n: "04", title: "You track it to resolution", d: "Follow progress with your complaint ID until the issue is marked resolved." },
  ];
  const stepsHI = [
    { n: "01", title: "अपनी शिकायत दर्ज करें", d: "फ़ोटो खींचें, वॉइस नोट रिकॉर्ड करें, या टाइप करें — हिंदी या अंग्रेज़ी में।" },
    { n: "02", title: "AI इसे पढ़ता और भेजता है", d: "Groq-संचालित Llama 3 समस्या, सही विभाग और उसकी गंभीरता पहचानता है।" },
    { n: "03", title: "अधिकारी इसे संभालते हैं", d: "आपकी शिकायत सीधे सही डेस्क तक पहुँचती है — कोई मैनुअल फॉरवर्डिंग नहीं, कोई कागज़ी कार्रवाई गुम नहीं।" },
    { n: "04", title: "समाधान तक ट्रैक करें", d: "अपनी शिकायत ID से प्रगति देखें, जब तक समस्या हल न हो जाए।" },
  ];
  const featuresEN = [
    { icon: Camera, title: "Photo, voice or text", d: "Report however is easiest — JanMitra reads all three." },
    { icon: Sparkles, title: "Instant AI analysis", d: "Issue, department and priority, generated in seconds." },
    { icon: Copy, title: "Duplicate detection", d: "Nearby reports of the same issue are linked, not lost." },
    { icon: MapPin, title: "Location-aware", d: "GPS tagging so field teams know exactly where to go." },
  ];
  const featuresHI = [
    { icon: Camera, title: "फ़ोटो, आवाज़ या टेक्स्ट", d: "जो भी आसान लगे उसमें शिकायत करें — JanMitra तीनों को समझता है।" },
    { icon: Sparkles, title: "तुरंत AI विश्लेषण", d: "समस्या, विभाग और प्राथमिकता, कुछ ही सेकंड में तैयार।" },
    { icon: Copy, title: "डुप्लीकेट पहचान", d: "पास की एक जैसी शिकायतें जोड़ दी जाती हैं, गुम नहीं होतीं।" },
    { icon: MapPin, title: "लोकेशन-अवेयर", d: "GPS टैगिंग से फील्ड टीम को सही जगह का पता चलता है।" },
  ];
  const steps = lang === "HI" ? stepsHI : stepsEN;
  const features = lang === "HI" ? featuresHI : featuresEN;
  return (
    <div className="fade-in" style={{ background: T.paper, minHeight: "100%" }}>
      <CitizenNav setPage={setPage} lang={lang} setLang={setLang} theme={theme} toggleTheme={toggleTheme} />

      {/* HERO */}
      <section style={{ maxWidth: 1120, margin: "0 auto", padding: "72px 24px 56px", display: "grid", gridTemplateColumns: "1.15fr .85fr", gap: 48, alignItems: "center" }}>
        <div>
          <Badge color={T.navy}>{t("landing", "kicker", lang)}</Badge>
          <h1 className="disp" style={{ fontSize: 48, lineHeight: 1.05, margin: "18px 0 20px", fontWeight: 700, letterSpacing: "-.02em" }}>
            {t("landing", "h1a", lang)}<br />{t("landing", "h1b", lang)}
          </h1>
          <p style={{ fontSize: 17, color: T.inkSoft, maxWidth: 480, marginBottom: 30 }}>
            {t("landing", "sub", lang)}
          </p>
          <div style={{ display: "flex", gap: 14 }}>
            <button onClick={() => setPage("report")} className="btn-primary" style={{ borderRadius: 8, padding: "13px 22px", fontWeight: 600, fontSize: 15, display: "flex", alignItems: "center", gap: 8 }}>
              {t("landing", "ctaReport", lang)} <ArrowRight size={16} />
            </button>
            <button onClick={() => setPage("track")} style={{ background: "transparent", border: `1.5px solid ${T.line}`, borderRadius: 8, padding: "13px 22px", fontWeight: 600, fontSize: 15 }}>
              {t("landing", "ctaTrack", lang)}
            </button>
          </div>
          <div style={{ display: "flex", gap: 28, marginTop: 40, fontSize: 13 }}>
            <div><div className="disp" style={{ fontSize: 22, fontWeight: 700 }}>1,284</div><div style={{ color: T.inkSoft }}>{t("landing", "statFiled", lang)}</div></div>
            <div><div className="disp" style={{ fontSize: 22, fontWeight: 700 }}>714</div><div style={{ color: T.inkSoft }}>{t("landing", "statResolved", lang)}</div></div>
            <div><div className="disp" style={{ fontSize: 22, fontWeight: 700 }}>94%</div><div style={{ color: T.inkSoft }}>{t("landing", "statAI", lang)}</div></div>
          </div>
        </div>

        {/* signature element: a filled AI-verified stamp on a complaint ticket */}
        <div className="ticket" style={{ padding: "28px 30px", borderRadius: 4 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <div style={{ fontSize: 11, color: T.inkSoft, textTransform: "uppercase", letterSpacing: ".05em" }}>Complaint ID</div>
              <div className="mono" style={{ fontSize: 20, fontWeight: 600 }}>JM-2K26-0847</div>
            </div>
            <StampBadge label="AI Verified" color={T.green} />
          </div>
          <div className="perf" style={{ marginTop: 20, paddingTop: 20, paddingLeft: 20 }}>
            <div style={{ fontSize: 11, color: T.inkSoft, textTransform: "uppercase", letterSpacing: ".05em", marginBottom: 6 }}>Detected issue</div>
            <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 14 }}>Large pothole near Civil Lines crossing</div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <Badge color={T.navy}>Public Works</Badge>
              <Badge color={T.amberDeep}>High priority</Badge>
              <Badge color={T.green}>94% confidence</Badge>
            </div>
          </div>
        </div>
      </section>

      {/* PROCESS — numbering is justified: this is the literal pipeline order */}
      <section style={{ background: T.navy, color: "#fff", padding: "56px 24px" }}>
        <div style={{ maxWidth: 1120, margin: "0 auto" }}>
          <h2 className="disp" style={{ fontSize: 26, fontWeight: 700, marginBottom: 36 }}>{t("landing", "processTitle", lang)}</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 28 }}>
            {steps.map((s, i) => (
              <div key={i}>
                <div className="disp" style={{ fontSize: 34, fontWeight: 700, color: T.amber, marginBottom: 10 }}>{s.n}</div>
                <div style={{ fontWeight: 600, marginBottom: 6 }}>{s.title}</div>
                <div style={{ fontSize: 13.5, color: "#C7CFDA", lineHeight: 1.5 }}>{s.d}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section style={{ maxWidth: 1120, margin: "0 auto", padding: "56px 24px" }}>
        <h2 className="disp" style={{ fontSize: 26, fontWeight: 700, marginBottom: 8 }}>{t("landing", "featTitle", lang)}</h2>
        <p style={{ color: T.inkSoft, marginBottom: 32 }}>{t("landing", "featSub", lang)}</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 20 }}>
          {features.map((f, i) => (
            <div key={i} className="card-hover" style={{ background: T.card, border: `1px solid ${T.line}`, borderRadius: 10, padding: 22 }}>
              <f.icon size={20} color={T.navy} />
              <div style={{ fontWeight: 600, margin: "14px 0 6px" }}>{f.title}</div>
              <div style={{ fontSize: 13, color: T.inkSoft, lineHeight: 1.5 }}>{f.d}</div>
            </div>
          ))}
        </div>
      </section>

      <footer style={{ borderTop: `1px solid ${T.line}`, padding: "24px", textAlign: "center", fontSize: 12.5, color: T.inkSoft }}>
        {t("landing", "footer", lang)}
      </footer>
    </div>
  );
}

/* ---------------------------------------------------------------------
   2. REPORT COMPLAINT
--------------------------------------------------------------------- */
function Report({ setPage, lang, setLang, theme, toggleTheme, onSubmitted }) {
  const [mode, setMode] = useState("photo");
  const [text, setText] = useState("");
  const [located, setLocated] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const submitComplaint = async () => {
    if (text.trim().length < 5) { setMode("text"); setError("Please describe the issue (at least 5 characters)."); return; }
    setSubmitting(true); setError("");
    try {
      const response = await fetch(`${API_URL}/api/complaints`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, language: lang === "HI" ? "Hindi" : "English" }) });
      if (!response.ok) throw new Error("The service could not process the complaint.");
      onSubmitted(await response.json()); setPage("result");
    } catch (requestError) { setError(requestError.message || "Could not connect to JanMitra. Please try again."); }
    finally { setSubmitting(false); }
  };

  return (
    <div className="fade-in" style={{ background: T.paper, minHeight: "100%" }}>
      <CitizenNav setPage={setPage} lang={lang} setLang={setLang} theme={theme} toggleTheme={toggleTheme} />
      <div style={{ maxWidth: 680, margin: "0 auto", padding: "48px 24px 80px" }}>
        <button onClick={() => setPage("landing")} style={{ background: "none", border: "none", color: T.inkSoft, display: "flex", alignItems: "center", gap: 6, fontSize: 13, marginBottom: 18 }}>
          <ArrowLeft size={14} /> {lang === "HI" ? "वापस" : "Back"}
        </button>
        <h1 className="disp" style={{ fontSize: 30, fontWeight: 700, marginBottom: 6 }}>{lang === "HI" ? "नागरिक समस्या दर्ज करें" : "Report a civic issue"}</h1>
        <p style={{ color: T.inkSoft, marginBottom: 28, fontSize: 14.5 }}>{lang === "HI" ? "जो भी आसान लगे, हमें बताएं क्या गलत है। AI फ़ोटो, वॉइस नोट और सादा टेक्स्ट — तीनों समान रूप से पढ़ लेता है।" : "Tell us what's wrong, however is easiest. AI reads photos, voice notes and plain text equally well."}</p>

        <div style={{ background: T.card, border: `1px solid ${T.line}`, borderRadius: 12, padding: 28 }}>
          <div style={{ display: "flex", gap: 22, borderBottom: `1px solid ${T.line}`, marginBottom: 22 }}>
            {(lang === "HI"
              ? [["photo", "फ़ोटो", Camera], ["voice", "वॉइस नोट", Mic], ["text", "टाइप करें", FileText]]
              : [["photo", "Photo", Camera], ["voice", "Voice note", Mic], ["text", "Write it out", FileText]]
            ).map(([id, label, Icon]) => (
              <button key={id} onClick={() => setMode(id)}
                className={`tab-underline ${mode === id ? "active" : ""}`}
                style={{ background: "none", border: "none", padding: "0 0 12px", display: "flex", alignItems: "center", gap: 7, fontWeight: 600, fontSize: 14, color: mode === id ? T.ink : T.inkSoft }}>
                <Icon size={15} /> {label}
              </button>
            ))}
          </div>

          {mode === "photo" && (
            <div style={{ border: `2px dashed ${T.line}`, borderRadius: 10, padding: "40px 20px", textAlign: "center", background: T.paper }}>
              <Upload size={26} color={T.inkSoft} style={{ marginBottom: 10 }} />
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{lang === "HI" ? "फ़ोटो यहाँ छोड़ें, या क्लिक करके अपलोड करें" : "Drop a photo, or click to upload"}</div>
              <div style={{ fontSize: 12.5, color: T.inkSoft }}>{lang === "HI" ? "JPG या PNG, 10MB तक" : "JPG or PNG, up to 10MB"}</div>
            </div>
          )}

          {mode === "voice" && (
            <div style={{ border: `1.5px solid ${T.line}`, borderRadius: 10, padding: "34px 20px", textAlign: "center", background: T.paper }}>
              <button style={{ width: 60, height: 60, borderRadius: "50%", background: T.brick, border: "none", color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 12 }}>
                <Square size={18} fill="#fff" />
              </button>
              <div style={{ fontWeight: 600, fontSize: 14 }}>{lang === "HI" ? "रिकॉर्ड करने के लिए टैप करें" : "Tap to record"}</div>
              <div style={{ fontSize: 12.5, color: T.inkSoft, marginTop: 3 }}>{lang === "HI" ? "हिंदी या अंग्रेज़ी में बोलें — JanMitra दोनों को समझता है" : "Speak in Hindi or English — JanMitra transcribes both"}</div>
            </div>
          )}

          {mode === "text" && (
            <textarea value={text} onChange={(e) => setText(e.target.value)}
              placeholder={lang === "HI" ? "उदाहरण: सेक्टर 12 में पिछले तीन दिनों से पानी नहीं आ रहा है…" : "Example: There has been no water supply in Sector 12 for the last three days…"}
              rows={6}
              style={{ width: "100%", border: `1.5px solid ${T.line}`, borderRadius: 10, padding: 14, fontSize: 14, resize: "vertical", background: T.paper }} />
          )}

          <div style={{ marginTop: 22 }}>
            <label style={{ fontSize: 12.5, fontWeight: 600, color: T.inkSoft, display: "block", marginBottom: 8 }}>{lang === "HI" ? "लोकेशन" : "LOCATION"}</label>
            <button onClick={() => setLocated(true)}
              style={{ width: "100%", display: "flex", alignItems: "center", gap: 8, border: `1.5px solid ${T.line}`, borderRadius: 8, padding: "11px 14px", background: located ? `color-mix(in srgb, ${T.green} 14%, transparent)` : T.paper, fontSize: 13.5, color: located ? T.green : T.inkSoft, fontWeight: 500 }}>
              <MapPin size={15} />
              {located ? (lang === "HI" ? "लोकेशन मिल गई — सिविल लाइंस, प्रयागराज" : "Location captured — Civil Lines, Prayagraj") : (lang === "HI" ? "मेरी वर्तमान लोकेशन इस्तेमाल करें" : "Use my current location")}
            </button>

            {/* ============================================================
                MAP SLOT — reserved space to plug in a real map.
                id="jm-map-slot" — target this div to mount Google Maps,
                Leaflet, Mapbox GL, etc. Example (Google Maps JS API):
                  new google.maps.Map(document.getElementById('jm-map-slot'), {
                    center: { lat: 25.4358, lng: 81.8463 }, zoom: 15
                  });
                Example (Leaflet):
                  L.map('jm-map-slot').setView([25.4358, 81.8463], 15);
                  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);
                Or simply drop an <iframe src="...google maps embed url..."
                style={{width:"100%",height:"100%",border:0}} /> inside this div.
               ============================================================ */}
            {located && (
              <div
                id="jm-map-slot"
                className="fade-in"
                style={{
                  marginTop: 12, width: "100%", height: 220, borderRadius: 10,
                  border: `1.5px dashed ${T.line}`, background: T.paper,
                  backgroundImage: `linear-gradient(${T.line} 1px, transparent 1px), linear-gradient(90deg, ${T.line} 1px, transparent 1px)`,
                  backgroundSize: "28px 28px",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  position: "relative", overflow: "hidden",
                }}
              >
                <div style={{ textAlign: "center", color: T.inkSoft }}>
                  <div className="stamp" style={{ width: 44, height: 44, color: T.navy, margin: "0 auto 10px" }}>
                    <MapPin size={18} style={{ position: "absolute", top: 12, left: 12 }} />
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: T.ink }}>
                    {lang === "HI" ? "मैप यहाँ दिखेगा" : "Map will render here"}
                  </div>
                  <div className="mono" style={{ fontSize: 11.5, marginTop: 4 }}>25.4358° N, 81.8463° E</div>
                  <div style={{ fontSize: 11, marginTop: 6, opacity: 0.75 }}>
                    {lang === "HI" ? "id=\"jm-map-slot\" — यहाँ Google Maps / Leaflet जोड़ें" : "id=\"jm-map-slot\" — mount Google Maps / Leaflet here"}
                  </div>
                </div>
              </div>
            )}
          </div>

          {error && <p role="alert" style={{ color: T.brick, fontSize: 13, margin: "16px 0 0" }}>{error}</p>}
          <button onClick={submitComplaint} disabled={submitting} className="btn-primary" style={{ width: "100%", marginTop: 24, borderRadius: 8, padding: "14px", fontWeight: 600, fontSize: 15, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, opacity: submitting ? .7 : 1 }}>
            <Sparkles size={16} /> {submitting ? "Processing…" : (lang === "HI" ? "AI विश्लेषण के लिए सबमिट करें" : "Submit for AI analysis")}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------
   3. COMPLAINT RESULT
--------------------------------------------------------------------- */
function Result({ setPage, lang, setLang, theme, toggleTheme, complaint }) {
  const [copied, setCopied] = useState(false);
  const report = complaint || { id: "JM-DEMO-000000", issue: "Complaint details", authority: "Municipal Control Room", priority: "Medium", confidence: 0, original_text: "No complaint data available." };
  return (
    <div className="fade-in" style={{ background: T.paper, minHeight: "100%" }}>
      <CitizenNav setPage={setPage} lang={lang} setLang={setLang} theme={theme} toggleTheme={toggleTheme} />
      <div style={{ maxWidth: 640, margin: "0 auto", padding: "48px 24px 80px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 22 }}>
          <CheckCircle2 size={20} color={T.green} />
          <span style={{ fontWeight: 600, fontSize: 15 }}>Complaint filed successfully</span>
        </div>

        <div className="ticket" style={{ padding: "30px 32px", borderRadius: 4, marginBottom: 24 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <div style={{ fontSize: 11, color: T.inkSoft, textTransform: "uppercase", letterSpacing: ".05em" }}>Your complaint ID</div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 3 }}>
                <span className="mono" style={{ fontSize: 22, fontWeight: 600 }}>{report.id}</span>
                <button onClick={() => { navigator.clipboard?.writeText(report.id); setCopied(true); }} style={{ background: "none", border: "none", color: T.inkSoft }}>
                  {copied ? <Check size={15} color={T.green} /> : <Copy size={15} />}
                </button>
              </div>
            </div>
            <StampBadge label="AI Verified" color={T.green} />
          </div>

          <div className="perf" style={{ marginTop: 22, paddingTop: 22, paddingLeft: 22 }}>
            <Field label="Detected issue" value={report.issue} />
            <div style={{ display: "flex", gap: 24, margin: "16px 0" }}>
              <Field label="Department" value={<Badge color={T.navy}>{report.authority}</Badge>} />
              <Field label="Priority" value={<Badge color={T.amberDeep}>{report.priority}</Badge>} />
              <Field label="Confidence" value={<Badge color={T.green}>{report.confidence}%</Badge>} />
            </div>
            <Field label="AI summary" value={report.original_text} />
          </div>
        </div>

        <div style={{ background: `color-mix(in srgb, ${T.amber} 18%, transparent)`, border: `1px solid ${T.amber}`, borderRadius: 10, padding: "14px 16px", display: "flex", gap: 10, marginBottom: 24, fontSize: 13.5 }}>
          <AlertTriangle size={17} color={T.amberDeep} style={{ flexShrink: 0, marginTop: 1 }} />
          <div><strong>2 similar complaints</strong> were filed near this location in the last 7 days. They've been linked to this report so field teams aren't dispatched twice.</div>
        </div>

        <div style={{ display: "flex", gap: 12 }}>
          <button onClick={() => setPage("track")} className="btn-primary" style={{ flex: 1, borderRadius: 8, padding: "13px", fontWeight: 600, fontSize: 14.5 }}>Track this complaint</button>
          <button onClick={() => setPage("report")} style={{ flex: 1, background: "transparent", border: `1.5px solid ${T.line}`, borderRadius: 8, padding: "13px", fontWeight: 600, fontSize: 14.5 }}>File another</button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, value }) {
  return (
    <div>
      <div style={{ fontSize: 11, color: T.inkSoft, textTransform: "uppercase", letterSpacing: ".05em", marginBottom: 5 }}>{label}</div>
      <div style={{ fontSize: 14.5, lineHeight: 1.5 }}>{value}</div>
    </div>
  );
}

/* ---------------------------------------------------------------------
   4. COMPLAINT TRACKING
--------------------------------------------------------------------- */
function Track({ setPage, lang, setLang, theme, toggleTheme }) {
  const [searched, setSearched] = useState(true);
  const timeline = [
    { t: "Complaint submitted", d: "07 Aug, 10:42 AM", done: true },
    { t: "AI analysis complete", d: "07 Aug, 10:42 AM — routed to Public Works", done: true },
    { t: "Assigned to field officer", d: "07 Aug, 3:15 PM — R. Sharma, Zone 4", done: true },
    { t: "Work in progress", d: "09 Aug, 9:00 AM — repair crew dispatched", done: true, current: true },
    { t: "Resolved", d: "Pending", done: false },
  ];
  return (
    <div className="fade-in" style={{ background: T.paper, minHeight: "100%" }}>
      <CitizenNav setPage={setPage} lang={lang} setLang={setLang} theme={theme} toggleTheme={toggleTheme} />
      <div style={{ maxWidth: 640, margin: "0 auto", padding: "48px 24px 80px" }}>
        <h1 className="disp" style={{ fontSize: 28, fontWeight: 700, marginBottom: 6 }}>{lang === "HI" ? "अपनी शिकायत ट्रैक करें" : "Track your complaint"}</h1>
        <p style={{ color: T.inkSoft, marginBottom: 24, fontSize: 14.5 }}>{lang === "HI" ? "दर्ज करते समय मिली शिकायत ID डालें।" : "Enter the complaint ID you received after filing."}</p>

        <div style={{ display: "flex", gap: 10, marginBottom: 32 }}>
          <div style={{ flex: 1, position: "relative" }}>
            <Search size={16} color={T.inkSoft} style={{ position: "absolute", left: 14, top: 13 }} />
            <input defaultValue="JM-2K26-0847" className="mono"
              style={{ width: "100%", border: `1.5px solid ${T.line}`, borderRadius: 8, padding: "12px 14px 12px 38px", fontSize: 14, background: T.card }} />
          </div>
          <button onClick={() => setSearched(true)} className="btn-primary" style={{ borderRadius: 8, padding: "0 22px", fontWeight: 600, fontSize: 14 }}>{lang === "HI" ? "ट्रैक करें" : "Track"}</button>
        </div>

        {searched && (
          <div className="fade-in">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: T.card, border: `1px solid ${T.line}`, borderRadius: 10, padding: "16px 20px", marginBottom: 28 }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 15 }}>Large pothole near Civil Lines crossing</div>
                <div style={{ fontSize: 12.5, color: T.inkSoft, marginTop: 3 }}>Public Works · Filed 07 Aug</div>
              </div>
              <Badge color={T.amberDeep}>In Progress</Badge>
            </div>

            <div>
              {timeline.map((s, i) => (
                <div key={i} style={{ display: "flex", gap: 16 }}>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                    <div style={{
                      width: 26, height: 26, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                      background: s.done ? (s.current ? T.amber : T.green) : T.card,
                      border: s.done ? "none" : `2px solid ${T.line}`, color: "#fff", flexShrink: 0,
                    }}>
                      {s.done ? <CheckCircle2 size={15} /> : <div style={{ width: 6, height: 6, borderRadius: "50%", background: T.line }} />}
                    </div>
                    {i < timeline.length - 1 && <div style={{ width: 2, flex: 1, minHeight: 34, background: s.done ? T.green : T.line }} />}
                  </div>
                  <div style={{ paddingBottom: 28 }}>
                    <div style={{ fontWeight: 600, fontSize: 14.5, color: s.done ? T.ink : T.inkSoft }}>{s.t}</div>
                    <div style={{ fontSize: 12.5, color: T.inkSoft, marginTop: 2 }}>{s.d}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------
   5. FEEDBACK
--------------------------------------------------------------------- */
function Feedback({ setPage, lang, setLang, theme, toggleTheme }) {
  const [rating, setRating] = useState(4);
  const [hover, setHover] = useState(0);
  const [tags, setTags] = useState(["Resolved quickly"]);
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(false);

  const TAGS = ["Resolved quickly", "Officer was helpful", "Kept me updated", "Took too long", "Issue reopened", "Wrong department"];

  function toggleTag(t) {
    setTags((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  }

  if (sent) {
    return (
      <div className="fade-in" style={{ background: T.paper, minHeight: "100%" }}>
        <CitizenNav setPage={setPage} lang={lang} setLang={setLang} theme={theme} toggleTheme={toggleTheme} />
        <div style={{ maxWidth: 480, margin: "0 auto", padding: "100px 24px", textAlign: "center" }}>
          <div className="stamp" style={{ width: 84, height: 84, color: T.green, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 22px" }}>
            <Check size={28} />
          </div>
          <h1 className="disp" style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>Thanks for the feedback</h1>
          <p style={{ color: T.inkSoft, fontSize: 14, marginBottom: 26 }}>
            It's linked to complaint <span className="mono">JM-2K26-0847</span> and helps the department improve response times.
          </p>
          <button onClick={() => setPage("landing")} className="btn-primary" style={{ borderRadius: 8, padding: "11px 22px", fontWeight: 600, fontSize: 14 }}>
            Back to home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fade-in" style={{ background: T.paper, minHeight: "100%" }}>
      <CitizenNav setPage={setPage} lang={lang} setLang={setLang} theme={theme} toggleTheme={toggleTheme} />
      <div style={{ maxWidth: 560, margin: "0 auto", padding: "48px 24px 80px" }}>
        <h1 className="disp" style={{ fontSize: 28, fontWeight: 700, marginBottom: 6 }}>{lang === "HI" ? "बताइए आपकी शिकायत कैसे संभाली गई" : "Rate how your complaint was handled"}</h1>
        <p style={{ color: T.inkSoft, marginBottom: 24, fontSize: 14.5 }}>{lang === "HI" ? "आपकी प्रतिक्रिया सीधे विभाग तक जाती है, सिर्फ़ फ़ाइल में नहीं रहती।" : "Your feedback goes straight to the department, not just the file."}</p>

        <div className="ticket" style={{ padding: "26px 30px", borderRadius: 4, marginBottom: 20 }}>
          <div style={{ fontSize: 11, color: T.inkSoft, textTransform: "uppercase", letterSpacing: ".05em" }}>Complaint</div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 4 }}>
            <div>
              <span className="mono" style={{ fontWeight: 600, fontSize: 15 }}>JM-2K26-0847</span>
              <span style={{ color: T.inkSoft, fontSize: 13.5 }}> — Large pothole near Civil Lines crossing</span>
            </div>
            <Badge color={T.green}>Resolved</Badge>
          </div>
        </div>

        <div style={{ background: T.card, border: `1px solid ${T.line}`, borderRadius: 12, padding: 28 }}>
          <label style={{ fontSize: 12.5, fontWeight: 600, color: T.inkSoft, display: "block", marginBottom: 10 }}>OVERALL RATING</label>
          <div style={{ display: "flex", gap: 6, marginBottom: 24 }}>
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} onClick={() => setRating(n)} onMouseEnter={() => setHover(n)} onMouseLeave={() => setHover(0)}
                style={{ background: "none", border: "none", padding: 2 }} aria-label={`${n} star`}>
                <StarIcon filled={(hover || rating) >= n} />
              </button>
            ))}
            <span style={{ alignSelf: "center", marginLeft: 8, fontSize: 13, color: T.inkSoft }}>
              {["", "Poor", "Fair", "Good", "Very good", "Excellent"][hover || rating]}
            </span>
          </div>

          <label style={{ fontSize: 12.5, fontWeight: 600, color: T.inkSoft, display: "block", marginBottom: 10 }}>WHAT STOOD OUT? (OPTIONAL)</label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 24 }}>
            {TAGS.map((tag) => (
              <button key={tag} onClick={() => toggleTag(tag)}
                style={{
                  border: `1.5px solid ${tags.includes(tag) ? T.navy : T.line}`,
                  background: tags.includes(tag) ? `color-mix(in srgb, ${T.navy} 12%, transparent)` : "transparent",
                  color: tags.includes(tag) ? T.navy : T.inkSoft,
                  borderRadius: 999, padding: "6px 13px", fontSize: 12.5, fontWeight: 500,
                }}>
                {tag}
              </button>
            ))}
          </div>

          <label style={{ fontSize: 12.5, fontWeight: 600, color: T.inkSoft, display: "block", marginBottom: 10 }}>ANYTHING ELSE? (OPTIONAL)</label>
          <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={4}
            placeholder="Tell us more about your experience…"
            style={{ width: "100%", border: `1.5px solid ${T.line}`, borderRadius: 10, padding: 14, fontSize: 14, resize: "vertical", background: T.paper, marginBottom: 22 }} />

          <button onClick={() => setSent(true)} className="btn-primary" style={{ width: "100%", borderRadius: 8, padding: "14px", fontWeight: 600, fontSize: 15 }}>
            Submit feedback
          </button>
        </div>
      </div>
    </div>
  );
}

function StarIcon({ filled }) {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill={filled ? T.amber : "none"} stroke={filled ? T.amber : T.line} strokeWidth="1.5">
      <path d="M12 2.5l2.9 6.3 6.9.7-5.2 4.7 1.5 6.8L12 17.7l-6.1 3.3 1.5-6.8L2.2 9.5l6.9-.7L12 2.5z" strokeLinejoin="round" />
    </svg>
  );
}

/* ---------------------------------------------------------------------
   6. CITIZEN LOGIN
--------------------------------------------------------------------- */
function CitizenLogin({ setPage, lang, setLang, theme, toggleTheme }) {
  const [step, setStep] = useState("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);

  function handleOtpChange(i, val) {
    if (!/^[0-9]?$/.test(val)) return;
    const next = [...otp];
    next[i] = val;
    setOtp(next);
    if (val && i < 5) {
      const el = document.getElementById(`jm-otp-${i + 1}`);
      if (el) el.focus();
    }
  }

  const copy = lang === "HI"
    ? {
        title: "नागरिक लॉगिन",
        sub: "अपनी शिकायतें और उनकी स्थिति देखने के लिए साइन इन करें।",
        phoneLabel: "मोबाइल नंबर",
        sendOtp: "OTP भेजें",
        otpSentTo: "इस नंबर पर 6-अंकों का OTP भेजा गया",
        verify: "सत्यापित करें और जारी रखें",
        resend: "OTP दोबारा भेजें",
        change: "नंबर बदलें",
        officerNote: "आप सरकारी अधिकारी हैं?",
        officerLink: "अधिकारी लॉगिन यहाँ",
      }
    : {
        title: "Citizen login",
        sub: "Sign in to view your complaints and their status.",
        phoneLabel: "MOBILE NUMBER",
        sendOtp: "Send OTP",
        otpSentTo: "6-digit OTP sent to",
        verify: "Verify & continue",
        resend: "Resend OTP",
        change: "Change number",
        officerNote: "Are you a government officer?",
        officerLink: "Officer login here",
      };

  return (
    <div className="fade-in" style={{ background: T.paper, minHeight: "100%" }}>
      <CitizenNav setPage={setPage} lang={lang} setLang={setLang} theme={theme} toggleTheme={toggleTheme} />
      <div style={{ maxWidth: 420, margin: "0 auto", padding: "64px 24px 80px" }}>
        <div className="ticket" style={{ padding: "32px 30px", borderRadius: 4 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
            <div className="stamp" style={{ width: 40, height: 40, color: T.navy, flexShrink: 0 }}>
              <UserRound size={17} style={{ position: "absolute", top: 10, left: 10 }} />
            </div>
            <div>
              <h1 className="disp" style={{ fontSize: 20, fontWeight: 700 }}>{copy.title}</h1>
            </div>
          </div>
          <p style={{ fontSize: 13, color: T.inkSoft, margin: "10px 0 24px" }}>{copy.sub}</p>

          {step === "phone" && (
            <>
              <label style={{ fontSize: 12, fontWeight: 600, color: T.inkSoft, display: "block", marginBottom: 8, letterSpacing: ".04em" }}>{copy.phoneLabel}</label>
              <div style={{ display: "flex", alignItems: "center", gap: 8, border: `1.5px solid ${T.line}`, borderRadius: 8, padding: "11px 13px", marginBottom: 20, background: T.paper }}>
                <Smartphone size={15} color={T.inkSoft} />
                <span className="mono" style={{ fontSize: 14, color: T.inkSoft }}>+91</span>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                  placeholder="98765 43210"
                  className="mono"
                  style={{ border: "none", background: "transparent", fontSize: 14, flex: 1, outline: "none", color: T.ink }}
                />
              </div>
              <button
                onClick={() => phone.length === 10 && setStep("otp")}
                className="btn-primary"
                style={{ width: "100%", borderRadius: 8, padding: "13px", fontWeight: 600, fontSize: 14.5, opacity: phone.length === 10 ? 1 : 0.5 }}
              >
                {copy.sendOtp}
              </button>
            </>
          )}

          {step === "otp" && (
            <>
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, color: T.inkSoft, marginBottom: 16 }}>
                <KeyRound size={13} />
                {copy.otpSentTo} <span className="mono" style={{ color: T.ink, fontWeight: 600 }}>+91 {phone.slice(0, 5)} {phone.slice(5)}</span>
              </div>
              <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
                {otp.map((d, i) => (
                  <input
                    key={i}
                    id={`jm-otp-${i}`}
                    value={d}
                    onChange={(e) => handleOtpChange(i, e.target.value)}
                    maxLength={1}
                    className="mono"
                    style={{
                      width: "100%", textAlign: "center", fontSize: 18, fontWeight: 600,
                      border: `1.5px solid ${T.line}`, borderRadius: 8, padding: "10px 0", background: T.paper, color: T.ink,
                    }}
                  />
                ))}
              </div>
              <button onClick={() => setPage("landing")} className="btn-primary" style={{ width: "100%", borderRadius: 8, padding: "13px", fontWeight: 600, fontSize: 14.5, marginBottom: 12 }}>
                {copy.verify}
              </button>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5 }}>
                <button onClick={() => setStep("phone")} style={{ background: "none", border: "none", color: T.inkSoft }}>{copy.change}</button>
                <button onClick={() => {}} style={{ background: "none", border: "none", color: T.navy, fontWeight: 600 }}>{copy.resend}</button>
              </div>
            </>
          )}
        </div>

        <div style={{ textAlign: "center", marginTop: 20, fontSize: 12.5, color: T.inkSoft }}>
          {copy.officerNote}{" "}
          <button onClick={() => setPage("login")} style={{ background: "none", border: "none", color: T.navy, fontWeight: 600 }}>
            {copy.officerLink}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------
   7. OFFICER LOGIN
--------------------------------------------------------------------- */
function Login({ setPage, theme, toggleTheme }) {
  return (
    <div className="fade-in" style={{ background: T.navy, minHeight: "100%", display: "flex", alignItems: "center", justifyContent: "center", padding: 24, position: "relative" }}>
      <div style={{ position: "absolute", top: 20, right: 20 }}>
        <ThemeToggle theme={theme} toggleTheme={toggleTheme} light />
      </div>
      <div style={{ width: 380 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 9, justifyContent: "center", marginBottom: 28, color: "#fff" }}>
          <div className="stamp" style={{ width: 32, height: 32, borderWidth: 2 }}>
            <Shield size={15} style={{ position: "absolute", top: 7, left: 7 }} />
          </div>
          <span className="disp" style={{ fontSize: 19, fontWeight: 700 }}>JanMitra</span>
        </div>
        <div style={{ background: T.card, borderRadius: 12, padding: 30 }}>
          <h1 className="disp" style={{ fontSize: 21, fontWeight: 700, marginBottom: 4 }}>Officer sign in</h1>
          <p style={{ fontSize: 13, color: T.inkSoft, marginBottom: 22 }}>Access the department dashboard.</p>

          <label style={{ fontSize: 12.5, fontWeight: 600, color: T.inkSoft, display: "block", marginBottom: 6 }}>EMAIL</label>
          <input defaultValue="admin@janmitra.in" style={{ width: "100%", border: `1.5px solid ${T.line}`, borderRadius: 8, padding: "11px 13px", fontSize: 14, marginBottom: 16, background: T.paper }} />

          <label style={{ fontSize: 12.5, fontWeight: 600, color: T.inkSoft, display: "block", marginBottom: 6 }}>PASSWORD</label>
          <input type="password" defaultValue="admin123" style={{ width: "100%", border: `1.5px solid ${T.line}`, borderRadius: 8, padding: "11px 13px", fontSize: 14, marginBottom: 22, background: T.paper }} />

          <button onClick={() => setPage("dashboard")} className="btn-primary" style={{ width: "100%", borderRadius: 8, padding: "12px", fontWeight: 600, fontSize: 14.5, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
            <LogIn size={15} /> Sign in
          </button>

          <div style={{ marginTop: 18, fontSize: 12, color: T.inkSoft, background: T.paper, borderRadius: 8, padding: "10px 12px" }}>
            <strong>Demo credentials</strong> are pre-filled above — just sign in.
          </div>
        </div>
        <button onClick={() => setPage("landing")} style={{ display: "block", margin: "18px auto 0", background: "none", border: "none", color: "#C7CFDA", fontSize: 13 }}>
          ← Back to citizen portal
        </button>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------
   OFFICER SHELL (sidebar)
--------------------------------------------------------------------- */
function OfficerShell({ page, setPage, children, theme, toggleTheme }) {
  const items = [
    ["dashboard", "Dashboard", LayoutDashboard],
    ["details", "Complaints", FileText],
    ["analytics", "Analytics", BarChart3],
  ];
  return (
    <div style={{ display: "flex", minHeight: "100%", background: T.paper }}>
      <aside style={{ width: 220, background: T.navyDeep, color: "#fff", padding: "22px 16px", flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 30, padding: "0 6px" }}>
          <div className="stamp" style={{ width: 28, height: 28, borderWidth: 2 }}>
            <Shield size={13} style={{ position: "absolute", top: 6, left: 6 }} />
          </div>
          <span className="disp" style={{ fontSize: 16, fontWeight: 700 }}>JanMitra</span>
        </div>
        <nav style={{ display: "flex", flexDirection: "column", gap: 3 }}>
          {items.map(([id, label, Icon]) => (
            <button key={id} onClick={() => setPage(id)}
              style={{
                display: "flex", alignItems: "center", gap: 10, background: page === id ? "rgba(222,154,47,.16)" : "none",
                border: "none", color: page === id ? T.amber : "#C7CFDA", borderRadius: 8, padding: "10px 12px",
                fontSize: 13.5, fontWeight: 600, textAlign: "left",
              }}>
              <Icon size={15} /> {label}
            </button>
          ))}
        </nav>
        <div style={{ marginTop: "auto", paddingTop: 200 }} />
        <button onClick={() => setPage("login")} style={{ display: "flex", alignItems: "center", gap: 10, background: "none", border: "none", color: "#C7CFDA", padding: "10px 12px", fontSize: 13.5, fontWeight: 600 }}>
          <LogOut size={15} /> Sign out
        </button>
      </aside>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 28px", borderBottom: `1px solid ${T.line}`, background: T.card }}>
          <div style={{ fontWeight: 600, fontSize: 14.5 }}>Public Works Department</div>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <ThemeToggle theme={theme} toggleTheme={toggleTheme} />
            <Bell size={17} color={T.inkSoft} />
            <div style={{ width: 30, height: 30, borderRadius: "50%", background: T.navy, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 600 }}>RS</div>
          </div>
        </div>
        <div style={{ padding: 28 }}>{children}</div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------
   8. DASHBOARD
--------------------------------------------------------------------- */
function StatCard({ label, value, delta, icon: Icon, color }) {
  return (
    <div className="card-hover" style={{ background: T.card, border: `1px solid ${T.line}`, borderRadius: 10, padding: "18px 20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontSize: 12.5, color: T.inkSoft, fontWeight: 500 }}>{label}</div>
          <div className="disp" style={{ fontSize: 28, fontWeight: 700, marginTop: 6 }}>{value}</div>
        </div>
        <div style={{ width: 34, height: 34, borderRadius: 8, background: `color-mix(in srgb, ${color} 14%, transparent)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon size={16} color={color} />
        </div>
      </div>
      {delta && <div style={{ fontSize: 12, color: T.green, marginTop: 8, fontWeight: 600 }}>{delta}</div>}
    </div>
  );
}

function Dashboard({ page, setPage, theme, toggleTheme }) {
  return (
    <OfficerShell page={page} setPage={setPage} theme={theme} toggleTheme={toggleTheme}>
      <div className="fade-in">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
          <div>
            <h1 className="disp" style={{ fontSize: 24, fontWeight: 700 }}>Dashboard</h1>
            <p style={{ color: T.inkSoft, fontSize: 13.5, marginTop: 2 }}>Tuesday, 11 August — Zone 4 overview</p>
          </div>
        </div>

        <div style={{ background: `color-mix(in srgb, ${T.brick} 14%, transparent)`, border: `1px solid color-mix(in srgb, ${T.brick} 55%, transparent)`, borderRadius: 10, padding: "12px 16px", display: "flex", alignItems: "center", gap: 10, marginBottom: 22, fontSize: 13.5 }}>
          <AlertTriangle size={16} color={T.brick} />
          <div><strong>3 critical complaints</strong> have been open for over 48 hours and need attention.</div>
          <button onClick={() => setPage("details")} style={{ marginLeft: "auto", background: "none", border: "none", color: T.brick, fontWeight: 600, fontSize: 13 }}>Review →</button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 24 }}>
          <StatCard label="Total complaints" value="1,284" delta="+42 this week" icon={FileText} color={T.navy} />
          <StatCard label="Submitted" value="214" icon={Clock} color={T.inkSoft} />
          <StatCard label="Processing" value="356" icon={Construction} color={T.amberDeep} />
          <StatCard label="Resolved" value="714" delta="55.6% resolution rate" icon={CheckCircle2} color={T.green} />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>
          <div style={{ background: T.card, border: `1px solid ${T.line}`, borderRadius: 10, padding: 20 }}>
            <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 16 }}>Complaints by department</div>
            {DEPTS.map((d) => <BarRow key={d.name} label={d.name} pct={d.pct} color={d.color} icon={d.icon} />)}
          </div>
          <div style={{ background: T.card, border: `1px solid ${T.line}`, borderRadius: 10, padding: 20, display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div style={{ fontWeight: 600, fontSize: 14, alignSelf: "flex-start", marginBottom: 8 }}>Priority distribution</div>
            <DonutChart data={PRIORITY} />
            <div style={{ display: "flex", gap: 14, flexWrap: "wrap", justifyContent: "center", marginTop: 10 }}>
              {PRIORITY.map((p) => (
                <div key={p.name} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12 }}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: p.color }} /> {p.name}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ background: T.card, border: `1px solid ${T.line}`, borderRadius: 10, overflow: "hidden" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 20px", borderBottom: `1px solid ${T.line}` }}>
            <div style={{ fontWeight: 600, fontSize: 14 }}>Recent complaints</div>
            <button style={{ background: "none", border: `1px solid ${T.line}`, borderRadius: 6, padding: "6px 10px", fontSize: 12.5, display: "flex", alignItems: "center", gap: 5, color: T.inkSoft }}>
              <Filter size={12} /> Filter
            </button>
          </div>
          <ComplaintsTable onOpen={() => setPage("details")} />
        </div>
      </div>
    </OfficerShell>
  );
}

function ComplaintsTable({ onOpen }) {
  return (
    <div className="scrollbar-thin" style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.5 }}>
        <thead>
          <tr style={{ textAlign: "left", color: T.inkSoft, fontSize: 11.5, textTransform: "uppercase", letterSpacing: ".04em" }}>
            <th style={{ padding: "10px 20px" }}>ID</th>
            <th style={{ padding: "10px 8px" }}>Issue</th>
            <th style={{ padding: "10px 8px" }}>Department</th>
            <th style={{ padding: "10px 8px" }}>Priority</th>
            <th style={{ padding: "10px 8px" }}>Status</th>
            <th style={{ padding: "10px 8px" }}>Date</th>
            <th style={{ padding: "10px 20px" }}></th>
          </tr>
        </thead>
        <tbody>
          {COMPLAINTS.map((c) => (
            <tr key={c.id} onClick={onOpen} style={{ borderTop: `1px solid ${T.line}`, cursor: "pointer" }}>
              <td className="mono" style={{ padding: "12px 20px", fontWeight: 600 }}>{c.id}</td>
              <td style={{ padding: "12px 8px", maxWidth: 240 }}>{c.issue}</td>
              <td style={{ padding: "12px 8px", color: T.inkSoft }}>{c.dept}</td>
              <td style={{ padding: "12px 8px" }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontWeight: 600, color: PRIORITY_STYLE[c.priority] }}>
                  <div style={{ width: 6, height: 6, borderRadius: "50%", background: PRIORITY_STYLE[c.priority] }} /> {c.priority}
                </span>
              </td>
              <td style={{ padding: "12px 8px" }}><Badge>{c.status}</Badge></td>
              <td style={{ padding: "12px 8px", color: T.inkSoft }}>{c.date}</td>
              <td style={{ padding: "12px 20px" }}><ChevronRight size={15} color={T.inkSoft} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ---------------------------------------------------------------------
   9. COMPLAINT DETAILS
--------------------------------------------------------------------- */
function Details({ page, setPage, theme, toggleTheme }) {
  const [status, setStatus] = useState("In Progress");
  return (
    <OfficerShell page={page} setPage={setPage} theme={theme} toggleTheme={toggleTheme}>
      <div className="fade-in">
        <button onClick={() => setPage("dashboard")} style={{ background: "none", border: "none", color: T.inkSoft, display: "flex", alignItems: "center", gap: 6, fontSize: 13, marginBottom: 16 }}>
          <ArrowLeft size={14} /> Back to dashboard
        </button>

        <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 20 }}>
          <div>
            <div style={{ background: T.card, border: `1px solid ${T.line}`, borderRadius: 10, padding: 24, marginBottom: 18 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <div className="mono" style={{ fontSize: 12.5, color: T.inkSoft, marginBottom: 6 }}>JM-2K26-0845</div>
                  <h1 className="disp" style={{ fontSize: 21, fontWeight: 700 }}>No water supply for 3 days, Sector 12</h1>
                </div>
                <Badge color={T.brick}>Critical</Badge>
              </div>
              <div style={{ display: "flex", gap: 18, marginTop: 16, fontSize: 13, color: T.inkSoft }}>
                <span style={{ display: "flex", alignItems: "center", gap: 5 }}><MapPin size={13} /> Sector 12, Prayagraj</span>
                <span style={{ display: "flex", alignItems: "center", gap: 5 }}><Clock size={13} /> Filed 08 Aug, 7:20 AM</span>
                <span style={{ display: "flex", alignItems: "center", gap: 5 }}><Droplets size={13} /> Water Supply</span>
              </div>
              <div style={{ height: 200, background: T.paperDeep, borderRadius: 8, marginTop: 18, display: "flex", alignItems: "center", justifyContent: "center", color: T.inkSoft, fontSize: 13 }}>
                <Camera size={18} style={{ marginRight: 8 }} /> Submitted photo
              </div>
            </div>

            <div style={{ background: T.card, border: `1px solid ${T.line}`, borderRadius: 10, padding: 24 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
                <Sparkles size={16} color={T.navy} />
                <div style={{ fontWeight: 600, fontSize: 14 }}>AI analysis</div>
              </div>
              <p style={{ fontSize: 14, lineHeight: 1.6, color: T.inkSoft, marginBottom: 16 }}>
                Resident reports a complete water outage across Sector 12 lasting three days, affecting an estimated 40+
                households. Language and context suggest a supply-line fault rather than scheduled maintenance. Historical
                data shows two prior outages in this sector in the last six months — flagged for infrastructure review.
              </p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
                <MiniStat label="Confidence" value="97%" />
                <MiniStat label="Est. resolution" value="24–48 hrs" />
                <MiniStat label="Similar reports" value="2 linked" />
              </div>
            </div>
          </div>

          <div>
            <div style={{ background: T.card, border: `1px solid ${T.line}`, borderRadius: 10, padding: 22, marginBottom: 16 }}>
              <div style={{ fontWeight: 600, fontSize: 13.5, marginBottom: 12 }}>Update status</div>
              {["Submitted", "Assigned", "In Progress", "Resolved"].map((s) => (
                <button key={s} onClick={() => setStatus(s)}
                  style={{
                    width: "100%", textAlign: "left", padding: "10px 12px", borderRadius: 7, marginBottom: 6,
                    border: `1.5px solid ${status === s ? T.navy : T.line}`,
                    background: status === s ? `color-mix(in srgb, ${T.navy} 12%, transparent)` : "transparent", fontSize: 13.5, fontWeight: 500,
                    display: "flex", alignItems: "center", gap: 8,
                  }}>
                  {status === s && <CheckCircle2 size={13} color={T.navy} />} {s}
                </button>
              ))}
            </div>
            <div style={{ background: T.card, border: `1px solid ${T.line}`, borderRadius: 10, padding: 22 }}>
              <div style={{ fontWeight: 600, fontSize: 13.5, marginBottom: 12 }}>Assigned officer</div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: "50%", background: T.navy, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 600 }}>RS</div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13.5 }}>R. Sharma</div>
                  <div style={{ fontSize: 12, color: T.inkSoft }}>Field Officer, Zone 4</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </OfficerShell>
  );
}

function MiniStat({ label, value }) {
  return (
    <div style={{ background: T.paper, borderRadius: 8, padding: "10px 12px" }}>
      <div style={{ fontSize: 10.5, color: T.inkSoft, textTransform: "uppercase", letterSpacing: ".04em" }}>{label}</div>
      <div className="disp" style={{ fontSize: 16, fontWeight: 700, marginTop: 2 }}>{value}</div>
    </div>
  );
}

/* ---------------------------------------------------------------------
   10. ANALYTICS
--------------------------------------------------------------------- */
function Analytics({ page, setPage, theme, toggleTheme }) {
  return (
    <OfficerShell page={page} setPage={setPage} theme={theme} toggleTheme={toggleTheme}>
      <div className="fade-in">
        <h1 className="disp" style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>Analytics</h1>
        <p style={{ color: T.inkSoft, fontSize: 13.5, marginBottom: 22 }}>Last 12 weeks · District-wide</p>

        <div style={{ background: T.card, border: `1px solid ${T.line}`, borderRadius: 10, padding: 22, marginBottom: 18 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
            <div style={{ fontWeight: 600, fontSize: 14 }}>Complaints filed per week</div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, color: T.green, fontWeight: 600 }}>
              <TrendingUp size={13} /> up 27% vs. previous quarter
            </div>
          </div>
          <TrendLine />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 18 }}>
          <div style={{ background: T.card, border: `1px solid ${T.line}`, borderRadius: 10, padding: 20 }}>
            <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 16 }}>Average resolution time by department</div>
            <BarRow label="Electricity" pct={92} color={T.green} icon={Zap} />
            <BarRow label="Sanitation" pct={78} color={T.green} icon={Trash2} />
            <BarRow label="Public Works" pct={54} color={T.amberDeep} icon={Construction} />
            <BarRow label="Water Supply" pct={41} color={T.brick} icon={Droplets} />
            <div style={{ fontSize: 11.5, color: T.inkSoft, marginTop: 4 }}>Bars show share resolved within SLA target.</div>
          </div>
          <div style={{ background: T.card, border: `1px solid ${T.line}`, borderRadius: 10, padding: 20 }}>
            <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 16 }}>AI routing accuracy</div>
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <DonutChart data={[{ pct: 94, color: T.green }, { pct: 6, color: T.paperDeep }]} size={140} />
              <div style={{ fontSize: 13, color: T.inkSoft, lineHeight: 1.6 }}>
                <div style={{ fontSize: 26, fontWeight: 700, color: T.ink }} className="disp">94%</div>
                complaints routed to the correct department without manual reassignment, based on officer feedback.
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16 }}>
          <StatCard label="Avg. time to assign" value="2.1 hrs" icon={Clock} color={T.navy} />
          <StatCard label="Duplicate reports linked" value="186" icon={Copy} color={T.amberDeep} />
          <StatCard label="Citizen re-opens" value="3.2%" icon={AlertTriangle} color={T.brick} />
          <StatCard label="Active officers" value="42" icon={Users} color={T.green} />
        </div>
      </div>
    </OfficerShell>
  );
}

/* ---------------------------------------------------------------------
   APP ROOT
--------------------------------------------------------------------- */
export default function App() {
  const [page, setPage] = useState("landing");
  const [lang, setLang] = useState("EN");
  const [theme, setTheme] = useState("light");
  const [complaint, setComplaint] = useState(null);
  const toggleTheme = () => setTheme((t) => (t === "light" ? "dark" : "light"));

  const Body = useMemo(() => {
    switch (page) {
      case "landing": return <Landing setPage={setPage} lang={lang} setLang={setLang} theme={theme} toggleTheme={toggleTheme} />;
      case "report": return <Report setPage={setPage} lang={lang} setLang={setLang} theme={theme} toggleTheme={toggleTheme} onSubmitted={setComplaint} />;
      case "result": return <Result setPage={setPage} lang={lang} setLang={setLang} theme={theme} toggleTheme={toggleTheme} complaint={complaint} />;
      case "track": return <Track setPage={setPage} lang={lang} setLang={setLang} theme={theme} toggleTheme={toggleTheme} />;
      case "feedback": return <Feedback setPage={setPage} lang={lang} setLang={setLang} theme={theme} toggleTheme={toggleTheme} />;
      case "citizenLogin": return <CitizenLogin setPage={setPage} lang={lang} setLang={setLang} theme={theme} toggleTheme={toggleTheme} />;
      case "login": return <Login setPage={setPage} theme={theme} toggleTheme={toggleTheme} />;
      case "dashboard": return <Dashboard page={page} setPage={setPage} theme={theme} toggleTheme={toggleTheme} />;
      case "details": return <Details page={page} setPage={setPage} theme={theme} toggleTheme={toggleTheme} />;
      case "analytics": return <Analytics page={page} setPage={setPage} theme={theme} toggleTheme={toggleTheme} />;
      default: return null;
    }
  }, [page, lang, theme, complaint]);

  return (
    <div
      className="janmitra"
      style={{
        minHeight: "100vh",
        background: T.paper,
        color: T.ink,
        transition: "background .25s ease, color .25s ease",
        ...THEME_VARS[theme],
      }}
    >
      <style>{FONTS}</style>
      <ProtoSwitcher page={page} setPage={setPage} theme={theme} toggleTheme={toggleTheme} />
      {Body}
    </div>
  );
}
