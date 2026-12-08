import { store, isCloud, resetDemo } from "./store.js";

/* ================= أدوات ================= */
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const toNum = (v) => {
  if (v === null || v === undefined) return null;
  const s = String(v).replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[٫,]/g, ".").trim();
  if (s === "") return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
};
const today = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};
const monthKey = (d) => (d || "").slice(0, 7);
const thisMonth = () => today().slice(0, 7);
const shiftMonth = (key, n) => {
  const [y, m] = key.split("-").map(Number);
  const d = new Date(y, m - 1 + n, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
};
const MONTHS = ["كانون الثاني", "شباط", "آذار", "نيسان", "أيار", "حزيران", "تموز", "آب", "أيلول", "تشرين الأول", "تشرين الثاني", "كانون الأول"];
const monthName = (key) => MONTHS[Number(key.slice(5, 7)) - 1];
const fmtDate = (d) => {
  if (!d) return "";
  const [y, m, day] = d.slice(0, 10).split("-").map(Number);
  return `${day} ${MONTHS[m - 1]}${String(y) !== today().slice(0, 4) ? " " + y : ""}`;
};
const daysUntil = (d) => Math.round((new Date(d) - new Date(today())) / 86400000);

const settings = {
  get cur() { return S.settings?.currency || localStorage.getItem("shughli-cur") || "₪"; },
  set cur(v) { localStorage.setItem("shughli-cur", v); },
  get goal() { return Number(S.settings?.monthly_goal) || 0; },
  get cc() { return localStorage.getItem("shughli-cc") || "970"; },
  set cc(v) { localStorage.setItem("shughli-cc", v); },
};
const fmtN = (n) => (Number(n) || 0).toLocaleString("en-US", { maximumFractionDigits: 2 });
const money = (n, small = true) =>
  small ? `<span class="num">${fmtN(n)}</span><small>${esc(settings.cur)}</small>` : `${fmtN(n)} ${settings.cur}`;

/* ================= أيقونات ================= */
const P = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.8c2 .7 3.2 2.4 3.6 5.2"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  wallet: '<path d="M3 7a2 2 0 0 1 2-2h12v4"/><rect x="3" y="7" width="18" height="13" rx="2"/><circle cx="16.5" cy="13.5" r="1.3"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  done: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  coins: '<ellipse cx="9" cy="7" rx="6" ry="3"/><path d="M3 7v5c0 1.7 2.7 3 6 3s6-1.3 6-3V7"/><path d="M9 15v2c0 1.7 2.7 3 6 3s6-1.3 6-3v-5c0-1.6-2.4-2.9-5.5-3"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  cog: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M5 7l1 13a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1l1-13M9 7V4h6v3"/>',
  edit: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
  chevR: '<path d="m9 6 6 6-6 6"/>',
  chevL: '<path d="m15 6-6 6 6 6"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  out: '<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 17l-5-5 5-5M5 12h11"/>',
  down: '<path d="M12 4v12M6 10l6 6 6-6M4 20h16"/>',
  up: '<path d="M12 20V8M6 14l6-6 6 6M4 4h16"/>',
  alert: '<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  trend: '<path d="m3 17 6-6 4 4 8-8"/><path d="M14 7h7v7"/>',
  rocket: '<path d="M5 15c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.8-.9.8-2.2 0-3s-2.2-.8-3 0z"/><path d="M12 15 9 12a22 22 0 0 1 2-4A12.9 12.9 0 0 1 22 2c0 2.7-.8 7.5-6 11a22 22 0 0 1-4 2z"/>',
  wa: '<path d="M3.5 20.5 5 16.3A8.5 8.5 0 1 1 8 19z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1.2-1.3-2-1-1 .8a4 4 0 0 1-2.2-2.2l.8-1-1-2z"/>',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  tag: '<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1.3"/>',
  sheet: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 9h16M4 15h16M10 3v18"/>',
  star: '<path d="M12 2.8l2.8 5.8 6.4.9-4.6 4.5 1.1 6.3L12 17.3l-5.7 3 1.1-6.3-4.6-4.5 6.4-.9z"/>',
};
const ic = (n, cls = "i") => `<svg class="${cls}" viewBox="0 0 24 24">${P[n] || ""}</svg>`;
const starsView = (n) =>
  `<span class="stars" title="${n || 0} من 5">${[1, 2, 3, 4, 5]
    .map((i) => `<svg viewBox="0 0 24 24" class="${i <= (n || 0) ? "" : "off"}"><path fill="currentColor" d="${P.star.match(/d="([^"]+)"/)[1]}"/></svg>`)
    .join("")}</span>`;
const initials = (name) => esc((name || "؟").trim().charAt(0));

/* ================= الحالة ================= */
const S = {
  data: { clients: [], projects: [], payments: [], pitches: [] },
  user: null,
  projFilter: "active",
  projQuery: "",
  clientQuery: "",
  pitchFilter: "open",
  month: thisMonth(),
  projView: "list",
  calMonth: thisMonth(),
  settings: {},
  v2: false,
};
const db = store();

const clientById = (id) => S.data.clients.find((c) => c.id === id);
const projectById = (id) => S.data.projects.find((p) => p.id === id);
const paymentsOf = (pid) => S.data.payments.filter((p) => p.project_id === pid).sort((a, b) => (b.paid_at || "").localeCompare(a.paid_at || ""));
const paidOf = (pid) => paymentsOf(pid).reduce((s, p) => s + Number(p.amount || 0), 0);
const owedOf = (p) => Math.max(0, Number(p.price || 0) - paidOf(p.id));
const projDate = (p) => p.order_date || (p.created_at || "").slice(0, 10);
const projectsOfClient = (cid) => S.data.projects.filter((p) => p.client_id === cid);
const costOf = (p) => Number(p.cost || 0);
const costMonth = (p) => monthKey(p.done_at || projDate(p));
const DEFAULT_CATS = ["أبحاث", "تصميم", "برمجة", "سوشال ميديا", "عروض تقديمية", "ترجمة", "أخرى"];
const allCats = () => [...new Set([...S.data.projects.map((p) => p.category).filter(Boolean), ...DEFAULT_CATS])];

/* واتساب */
function waNumber(phone) {
  let d = String(phone || "").replace(/[٠-٩]/g, (x) => "٠١٢٣٤٥٦٧٨٩".indexOf(x)).replace(/\D/g, "");
  if (!d) return "";
  if (d.startsWith("00")) d = d.slice(2);
  else if (d.startsWith("0")) d = settings.cc + d.slice(1);
  return d;
}
function waReminder(cid) {
  const c = clientById(cid);
  const owing = projectsOfClient(cid).filter((p) => owedOf(p) > 0);
  const total = owing.reduce((s, p) => s + owedOf(p), 0);
  const first = (c?.name || "").trim().split(/\s+/)[0];
  const what = owing.length === 1 ? `مشروع "${owing[0].title}"` : owing.map((p) => `• ${p.title}: ${money(owedOf(p), false)}`).join("\n");
  const text = `مرحبا ${first} 🌷\nبس تذكير لطيف إنه ضايل ${money(total, false)} من ${owing.length === 1 ? what : "المشاريع:\n" + what}\nإذا في أي إشي، احكيلي. شكراً إلك 🙏`;
  const n = waNumber(c?.phone);
  window.open(`https://wa.me/${n}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  if (!n) setTimeout(() => toast("ما في رقم محفوظ لهاد الزبون، اختاريه من واتساب"), 300);
}

function dueBadge(p) {
  if (p.status === "done") return `<span class="badge b-done">${ic("check")} خلص</span>`;
  if (!p.due_date) return `<span class="badge b-active">قيد المعالجة</span>`;
  const d = daysUntil(p.due_date);
  if (d < 0) return `<span class="badge b-late">${ic("alert")} متأخر ${-d} يوم</span>`;
  if (d === 0) return `<span class="badge b-soon">${ic("clock")} التسليم اليوم</span>`;
  if (d <= 3) return `<span class="badge b-soon">${ic("clock")} باقي ${d === 1 ? "يوم" : d === 2 ? "يومين" : d + " أيام"}</span>`;
  return `<span class="badge b-active">${ic("cal")} ${fmtDate(p.due_date)}</span>`;
}

/* ================= تواصل مع البيانات ================= */
async function act(fn, okMsg) {
  try {
    const r = await fn();
    if (okMsg) toast(okMsg);
    render();
    return r;
  } catch (e) {
    console.error(e);
    toast("صار خطأ: " + (e.message || e), true);
    throw e;
  }
}
async function ins(table, row) {
  const r = await db.insert(table, row);
  S.data[table].unshift(r);
  return r;
}
async function upd(table, id, patch) {
  const r = await db.update(table, id, patch);
  const arr = S.data[table];
  arr[arr.findIndex((x) => x.id === id)] = r;
  return r;
}
async function del(table, id) {
  await db.remove(table, id);
  S.data[table] = S.data[table].filter((x) => x.id !== id);
  if (table === "projects") {
    S.data.payments = S.data.payments.filter((p) => p.project_id !== id);
    S.data.pitches.forEach((p) => p.project_id === id && (p.project_id = null));
  }
  if (table === "clients") S.data.projects.forEach((p) => p.client_id === id && (p.client_id = null));
}

/* ================= toast & sheet ================= */
function toast(msg, bad) {
  const t = document.createElement("div");
  t.className = "toast";
  t.innerHTML = (bad ? ic("alert") : ic("check")) + `<span>${esc(msg)}</span>`;
  $("#toast-root").appendChild(t);
  setTimeout(() => t.classList.add("out"), 2400);
  setTimeout(() => t.remove(), 2750);
}

let closeTop = null;
function sheet({ title, body, foot = "", onMount }) {
  const root = $("#sheet-root");
  const ov = document.createElement("div");
  ov.className = "overlay";
  ov.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">
      <div class="sheet-h"><h3>${title}</h3><button class="x" data-close aria-label="سكّر">${ic("x")}</button></div>
      <div class="sheet-b">${body}</div>
      ${foot ? `<div class="sheet-f">${foot}</div>` : ""}
    </div>`;
  root.appendChild(ov);
  document.body.style.overflow = "hidden";
  const close = () => {
    ov.classList.add("out");
    setTimeout(() => {
      ov.remove();
      if (!root.children.length) document.body.style.overflow = "";
    }, 190);
    closeTop = null;
  };
  ov.addEventListener("click", (e) => {
    if (e.target === ov || e.target.closest("[data-close]")) close();
  });
  closeTop = close;
  onMount && onMount(ov, close);
  const first = ov.querySelector("input:not([type=hidden]),textarea");
  if (first && window.innerWidth > 720) setTimeout(() => first.focus(), 250);
  return close;
}
document.addEventListener("keydown", (e) => e.key === "Escape" && closeTop && closeTop());

function confirmSheet(msg, yes = "أكيد، احذفي") {
  return new Promise((res) => {
    let answered = false;
    sheet({
      title: "متأكدة؟",
      body: `<p style="margin:0">${msg}</p>`,
      foot: `<button class="btn btn-danger" data-yes style="flex:1">${ic("trash")} ${yes}</button><button class="btn btn-soft" data-close>لأ، رجعيني</button>`,
      onMount(ov, close) {
        ov.querySelector("[data-yes]").onclick = () => { answered = true; close(); res(true); };
        ov.addEventListener("click", (e) => { if (!answered && (e.target === ov || e.target.closest("[data-close]"))) res(false); });
      },
    });
  });
}

const field = (label, input, { opt, hint } = {}) =>
  `<div class="f"><label>${label}${opt ? ' <span class="opt">(اختياري)</span>' : ""}</label>${input}${hint ? `<div class="hint">${hint}</div>` : ""}</div>`;
const numIn = (name, val, ph = "0") =>
  `<input name="${name}" inputmode="decimal" autocomplete="off" placeholder="${ph}" value="${val ?? ""}" />`;
const formVals = (form) => Object.fromEntries(new FormData(form).entries());

/* ================= الصفحات ================= */
const NAV = [
  ["home", "الرئيسية", "home"],
  ["projects", "المشاريع", "folder"],
  ["clients", "الزباين", "users"],
  ["pitches", "العروض", "bulb"],
  ["stats", "الإحصائيات", "chart"],
];
const route = () => (location.hash.replace(/^#\/?/, "") || "home").split("/")[0];

function render() {
  const r = NAV.some((n) => n[0] === route()) ? route() : "home";
  const pages = { home: pageHome, projects: pageProjects, clients: pageClients, pitches: pagePitches, stats: pageStats };
  const { title, sub, html } = pages[r]();
  const fabLabel = { clients: "زبون جديد", pitches: "عرض جديد" }[r] || "مشروع جديد";
  $("#app").innerHTML = `
  <div class="shell">
    <aside class="side">
      <div class="brand"><img src="assets/icon.png" alt="" /><div>شغلي<small>ServUp · لوحة شغلي الخاصة</small></div></div>
      <nav>${NAV.map(([k, l, i]) => `<a href="#/${k}" class="${k === r ? "on" : ""}">${ic(i)}${l}</a>`).join("")}</nav>
      <button class="new" data-act="fab">${ic("plus")} ${fabLabel}</button>
      <div class="bottom">
        <a data-act="settings">${ic("cog")} الإعدادات والنسخ الاحتياطي</a>
        <div class="who">${esc(S.user?.email || "")}</div>
      </div>
    </aside>
    <main class="main">
      <header class="topbar">
        <div class="topbar-row">
          <div class="brand"><img src="assets/icon.png" alt="" /><div>شغلي<small>ServUp</small></div></div>
          <button class="icon-btn" data-act="settings" aria-label="الإعدادات">${ic("cog")}</button>
        </div>
        <div class="page-title"><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ""}</div>
      </header>
      <div class="lift">
        ${!isCloud() ? `<div class="demo-banner">${ic("alert")}<span><b>وضع التجربة:</b> هاي بيانات تجريبية ومحفوظة على هاد الجهاز بس. لما نربط قاعدة البيانات بتصير بياناتك الحقيقية على كل أجهزتك.</span></div>` : ""}
        ${html}
      </div>
    </main>
    <nav class="bnav">${NAV.map(([k, l, i]) => `<a href="#/${k}" class="${k === r ? "on" : ""}">${ic(i)}<span>${l}</span></a>`).join("")}</nav>
    <button class="fab" data-act="fab">${ic("plus")} ${fabLabel}</button>
  </div>`;
  bindPage(r);
}

/* ---------- الرئيسية ---------- */
function monthIncome(key) {
  return S.data.payments.filter((p) => monthKey(p.paid_at) === key).reduce((s, p) => s + Number(p.amount || 0), 0);
}
function pageHome() {
  const m = thisMonth();
  const inc = monthIncome(m);
  const prev = monthIncome(shiftMonth(m, -1));
  const diff = prev ? Math.round(((inc - prev) / prev) * 100) : null;
  const active = S.data.projects.filter((p) => p.status === "active");
  const doneM = S.data.projects.filter((p) => p.status === "done" && monthKey(p.done_at) === m);
  const owedAll = S.data.projects.reduce((s, p) => s + owedOf(p), 0);
  const owingClients = new Set(S.data.projects.filter((p) => owedOf(p) > 0).map((p) => p.client_id)).size;

  const upcoming = [...active].sort((a, b) => (a.due_date || "9999").localeCompare(b.due_date || "9999")).slice(0, 5);

  const debts = {};
  S.data.projects.forEach((p) => {
    const o = owedOf(p);
    if (o > 0) debts[p.client_id || "_"] = (debts[p.client_id || "_"] || 0) + o;
  });
  const debtList = Object.entries(debts).sort((a, b) => b[1] - a[1]).slice(0, 5);

  const follow = S.data.pitches
    .filter((p) => ["idea", "sent", "negotiating"].includes(p.status))
    .sort((a, b) => (a.follow_up || "9999").localeCompare(b.follow_up || "9999"))
    .slice(0, 4);

  const h = new Date().getHours();
  const hello = h < 12 ? "صباح الخير" : "مسا الخير";

  return {
    title: `${hello} 👋`,
    sub: `هاد ملخص شغلك لشهر ${monthName(m)}`,
    html: `
    <div class="kpis">
      <div class="card kpi hero"><div class="ico">${ic("wallet")}</div><div class="lbl">دخل هالشهر</div><div class="val">${money(inc)}</div>
        ${settings.goal ? `<div class="goal"><div class="goal-bar"><i style="width:${Math.min(100, Math.round((inc / settings.goal) * 100))}%"></i></div>
          <div class="sub">${inc >= settings.goal ? "🎉 وصلتي هدف الشهر!" : `${Math.round((inc / settings.goal) * 100)}% من هدف ${fmtN(settings.goal)} · ضايل ${fmtN(settings.goal - inc)}`}</div></div>`
          : `<div class="sub">${diff === null ? "أول شهر بنقارن فيه" : `${diff >= 0 ? "▲" : "▼"} ${Math.abs(diff)}% عن الشهر الماضي`} · <a class="goal-set" data-act="settings">${ic("target")} حطي هدف</a></div>`}</div>
      <div class="card kpi"><div class="ico">${ic("clock")}</div><div class="lbl">مشاريع شغالة</div><div class="val num">${active.length}</div><div class="sub">${active.filter((p) => p.due_date && daysUntil(p.due_date) < 0).length || "ولا"} متأخر</div></div>
      <div class="card kpi"><div class="ico">${ic("done")}</div><div class="lbl">خلصت هالشهر</div><div class="val num">${doneM.length}</div><div class="sub">مشروع</div></div>
      <div class="card kpi"><div class="ico">${ic("coins")}</div><div class="lbl">مصاري لسا ما انقبضت</div><div class="val">${money(owedAll)}</div><div class="sub">عند ${owingClients} زبون</div></div>
    </div>

    <div class="dash-cols">
      <div>
        <div class="section"><h2>التسليمات الجاية</h2><a class="link" href="#/projects">كل المشاريع</a></div>
        <div class="card list">${
          upcoming.length
            ? upcoming.map((p) => `
            <div class="row" data-act="project" data-id="${p.id}">
              <div class="avatar">${initials(clientById(p.client_id)?.name)}</div>
              <div class="grow"><div class="t">${esc(p.title)}</div><div class="s">${esc(clientById(p.client_id)?.name || "بدون زبون")} · ${money(p.price, false)}</div></div>
              ${dueBadge(p)}
            </div>`).join("")
            : `<div class="empty">${ic("done")}ما في شغل معلّق، يسلمو إيديكِ ✨</div>`
        }</div>

        <div class="section"><h2>آخر ٦ شهور</h2><a class="link" href="#/stats">الإحصائيات</a></div>
        <div class="card chart">${barChart(m, 6)}</div>
      </div>
      <div>
        <div class="section"><h2>مصاري عند الزباين</h2></div>
        <div class="card list">${
          debtList.length
            ? debtList.map(([cid, amt]) => {
                const c = clientById(cid);
                return `<div class="row" ${c ? `data-act="client" data-id="${cid}"` : ""}>
                  <div class="avatar">${initials(c?.name)}</div>
                  <div class="grow"><div class="t">${esc(c?.name || "بدون زبون")}</div><div class="s">${c ? starsView(c.rating) : ""}</div></div>
                  <span class="badge b-owed num">${money(amt, false)}</span>
                  ${c ? `<button class="btn btn-wa btn-sm" data-act="wa" data-id="${cid}" title="ذكّريه بواتساب">${ic("wa")}</button>` : ""}</div>`;
              }).join("")
            : `<div class="empty">${ic("coins")}كل المصاري واصلة 👌</div>`
        }</div>

        <div class="section"><h2>عروض بدها متابعة</h2><a class="link" href="#/pitches">كل العروض</a></div>
        <div class="card list">${
          follow.length
            ? follow.map((p) => `<div class="row" data-act="pitch" data-id="${p.id}">
                <div class="avatar">${ic("bulb")}</div>
                <div class="grow"><div class="t">${esc(p.org)}</div><div class="s">${esc(p.idea || "")}</div></div>
                ${p.follow_up ? `<span class="badge ${daysUntil(p.follow_up) <= 0 ? "b-soon" : "b-silver"}">${fmtDate(p.follow_up)}</span>` : pitchBadge(p.status)}
              </div>`).join("")
            : `<div class="empty">${ic("bulb")}ما في عروض مفتوحة. عندك فكرة؟ سجّليها!</div>`
        }</div>
      </div>
    </div>`,
  };
}

/* ---------- المشاريع ---------- */
function pageProjects() {
  const all = S.data.projects;
  const q = S.projQuery.trim().toLowerCase();
  const counts = {
    active: all.filter((p) => p.status === "active").length,
    done: all.filter((p) => p.status === "done").length,
    owed: all.filter((p) => owedOf(p) > 0).length,
    all: all.length,
  };
  let list = all.filter((p) =>
    S.projFilter === "all" ? true : S.projFilter === "owed" ? owedOf(p) > 0 : p.status === S.projFilter
  );
  if (q) list = list.filter((p) => (p.title + " " + (clientById(p.client_id)?.name || "") + " " + (p.note || "")).toLowerCase().includes(q));
  list.sort((a, b) =>
    S.projFilter === "active"
      ? (a.due_date || "9999").localeCompare(b.due_date || "9999")
      : projDate(b).localeCompare(projDate(a))
  );
  const chips = [["active", "قيد المعالجة"], ["done", "خلصت"], ["owed", "عليها مصاري"], ["all", "الكل"]];
  return {
    title: "المشاريع",
    sub: `${counts.active} شغالة · ${counts.done} خلصت`,
    html: `
    <div class="seg viewseg"><button class="${S.projView === "list" ? "on" : ""}" data-act="pview" data-k="list">${ic("list")} قائمة</button><button class="${S.projView === "cal" ? "on" : ""}" data-act="pview" data-k="cal">${ic("cal")} تقويم التسليمات</button></div>
    ${S.projView === "cal" ? calendarView() : `
    <div class="toolbar">
      <label class="search">${ic("search")}<input id="pq" placeholder="دوري على مشروع أو زبون…" value="${esc(S.projQuery)}" /></label>
      <div class="chips">${chips.map(([k, l]) => `<button class="chip ${S.projFilter === k ? "on" : ""}" data-act="pf" data-k="${k}">${l}<span class="c num">${counts[k]}</span></button>`).join("")}</div>
    </div>
    <div class="grid">${list.length ? list.map(projectCard).join("") : `<div class="card empty" style="grid-column:1/-1">${ic("folder")}ما في مشاريع هون</div>`}</div>`}`,
  };
}
function projectCard(p, i = 0) {
  const c = clientById(p.client_id);
  const paid = paidOf(p.id);
  const pct = p.price > 0 ? Math.min(100, Math.round((paid / p.price) * 100)) : 100;
  const owed = owedOf(p);
  return `
  <div class="card pcard ${p.status === "done" ? "is-done" : ""}" data-act="project" data-id="${p.id}" style="animation-delay:${Math.min(i, 10) * 30}ms">
    <div class="head">
      <div class="avatar">${initials(c?.name)}</div>
      <div class="grow"><h3>${esc(p.title)}</h3><div class="who">${esc(c?.name || "بدون زبون")} ${c?.rating ? starsView(c.rating) : ""}</div></div>
    </div>
    <div>
      <div class="money"><span>انقبض <b>${fmtN(paid)}</b> من ${money(p.price, false)}</span><span>${owed > 0 ? `ضايل ${money(owed, false)}` : "✓ واصل كامل"}</span></div>
      <div class="bar ${pct >= 100 ? "full" : ""}" style="margin-top:6px"><i style="width:${pct}%"></i></div>
    </div>
    <div class="foot">
      <div class="meta">${dueBadge(p)}${p.category ? `<span class="badge b-silver">${ic("tag")} ${esc(p.category)}</span>` : ""}${p.order_date ? `<span class="badge b-silver">${ic("cal")} طلب ${fmtDate(p.order_date)}</span>` : ""}</div>
      <div class="actions">
        ${owed > 0 ? `<button class="btn btn-soft btn-sm" data-act="quickpay" data-id="${p.id}">${ic("wallet")} دفعة</button>` : ""}
        ${p.status === "active"
          ? `<button class="btn btn-ok btn-sm" data-act="toggle" data-id="${p.id}">${ic("check")} Done</button>`
          : `<button class="btn btn-ghost btn-sm" data-act="toggle" data-id="${p.id}" title="رجعيه قيد المعالجة">${ic("undo")}</button>`}
      </div>
    </div>
  </div>`;
}

function projectForm(p = {}, presetClient) {
  const c = p.client_id ? clientById(p.client_id) : presetClient;
  const isNew = !p.id;
  const close = sheet({
    title: isNew ? "مشروع جديد" : "تعديل المشروع",
    body: `<form class="form" id="pf">
      ${field("اسم الزبون", `<div class="ac"><input name="client" required autocomplete="off" placeholder="اكتبي أول حرفين من الاسم…" value="${esc(c?.name || "")}" /><div class="ac-list" hidden></div></div><div class="hint" data-ac-hint>اختاري زبون قديم من الاقتراحات، أو اكتبي اسم جديد وبينضاف لحاله</div>`)}
      ${field("المادة / شو المشروع", `<input name="title" required placeholder="مثلاً: بحث تخرج - إدارة أعمال" value="${esc(p.title || "")}" />`)}
      <div class="two">
        ${field(`السعر (${esc(settings.cur)})`, numIn("price", p.price))}
        ${isNew ? field("قديش دفع هلأ", numIn("paid", ""), { opt: true }) : `<div></div>`}
      </div>
      ${S.v2 ? `<div class="two">
        ${field("قديش كلّفني", numIn("cost", p.cost, "0"), { opt: true, hint: "طباعة، أدوات، مساعد…" })}
        <div></div>
      </div>
      ${field("نوع الشغل / القسم", `<input name="category" autocomplete="off" placeholder="اختاري من تحت أو اكتبي قسم جديد" value="${esc(p.category || "")}" />
        <div class="chips wrap" data-cats>${allCats().map((x) => `<button type="button" class="chip ${x === p.category ? "on" : ""}" data-cat="${esc(x)}">${esc(x)}</button>`).join("")}</div>`, { opt: true, hint: "قسم مش موجود؟ اكتبي اسمه بالخانة وبينضاف للأزرار لحاله" })}` : ""}
      <div class="two">
        ${field("تاريخ الطلب", `<input type="date" name="order_date" value="${p.order_date || (isNew ? today() : "")}" />`, { opt: true })}
        ${field("تاريخ التسليم", `<input type="date" name="due_date" value="${p.due_date || ""}" />`, { opt: true })}
      </div>
      ${field("الحالة", `<div class="seg" data-seg="status"><button type="button" data-v="active" class="${p.status !== "done" ? "on" : ""}">قيد المعالجة</button><button type="button" data-v="done" class="${p.status === "done" ? "on" : ""}">Done ✓</button></div><input type="hidden" name="status" value="${p.status || "active"}" />`)}
      ${field("ملاحظات", `<textarea name="note" placeholder="أي تفاصيل بدك تتذكريها">${esc(p.note || "")}</textarea>`, { opt: true })}
    </form>`,
    foot: `<button class="btn btn-primary" data-save>${ic("check")} ${isNew ? "ضيفي المشروع" : "احفظي"}</button><button class="btn btn-soft" data-close>إلغاء</button>`,
    onMount(ov) {
      bindSeg(ov);
      bindClientAutocomplete(ov);
      const catIn = ov.querySelector('input[name="category"]');
      if (catIn) {
        const sync = () => ov.querySelectorAll("[data-cat]").forEach((b) => b.classList.toggle("on", b.dataset.cat === catIn.value.trim()));
        ov.querySelectorAll("[data-cat]").forEach((b) => (b.onclick = () => { catIn.value = catIn.value.trim() === b.dataset.cat ? "" : b.dataset.cat; sync(); }));
        catIn.addEventListener("input", sync);
      }
      ov.querySelector("[data-save]").onclick = async (e) => {
        const f = ov.querySelector("#pf");
        if (!f.reportValidity()) return;
        const v = formVals(f);
        e.currentTarget.disabled = true;
        try {
          await act(async () => {
            const client = await ensureClient(v.client);
            const row = {
              client_id: client?.id || null,
              title: v.title.trim(),
              price: toNum(v.price) || 0,
              order_date: v.order_date || null,
              due_date: v.due_date || null,
              status: v.status,
              done_at: v.status === "done" ? p.done_at || (isNew ? v.due_date || v.order_date || today() : today()) : null,
              note: v.note || null,
            };
            if (S.v2) { row.cost = toNum(v.cost); row.category = (v.category || "").trim() || null; }
            if (isNew) {
              const np = await ins("projects", row);
              const paid = toNum(v.paid);
              if (paid) await ins("payments", { project_id: np.id, amount: paid, paid_at: today(), note: "دفعة أولى" });
              if (row.status === "done") await settleDone(np.id);
            } else {
              await upd("projects", p.id, row);
              if (row.status === "done" && p.status !== "done") await settleDone(p.id);
              if (row.status !== "done" && p.status === "done") await unsettle(p.id);
            }
          }, isNew ? "انضاف المشروع 🎉" : "انحفظ ✓");
          close();
        } catch { e.currentTarget.disabled = false; }
      };
    },
  });
}
function bindClientAutocomplete(ov) {
  const inp = ov.querySelector('input[name="client"]');
  const list = ov.querySelector(".ac-list");
  const hint = ov.querySelector("[data-ac-hint]");
  const norm = (x) => (x || "").trim().toLowerCase().replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");
  let items = [], active = -1;
  const pick = (c) => { inp.value = c.name; list.hidden = true; update(); };
  const update = () => {
    const q = norm(inp.value);
    const exact = S.data.clients.find((c) => norm(c.name) === q);
    if (!q) hint.innerHTML = "اختاري زبون قديم من الاقتراحات، أو اكتبي اسم جديد وبينضاف لحاله";
    else if (exact) {
      const st = clientStats(exact.id);
      hint.innerHTML = `<span style="color:var(--ok)">✓ زبون قديم</span> · ${st.count} مشاريع قبل${st.owed > 0 ? ` · <span style="color:var(--warn)">عليه ${money(st.owed, false)}</span>` : ""}${exact.note ? ` · ${esc(exact.note)}` : ""}`;
    } else hint.innerHTML = `<span style="color:var(--royal)">＋ زبون جديد</span>، رح ينضاف لقائمة الزباين`;
  };
  const show = () => {
    const q = norm(inp.value);
    items = S.data.clients
      .filter((c) => !q || norm(c.name).includes(q))
      .map((c) => ({ c, n: projectsOfClient(c.id).length, starts: norm(c.name).startsWith(q) }))
      .sort((a, b) => b.starts - a.starts || b.n - a.n)
      .slice(0, 6);
    active = -1;
    if (!items.length || (items.length === 1 && norm(items[0].c.name) === q)) { list.hidden = true; return; }
    list.innerHTML = items.map(({ c, n }, i) => `<button type="button" class="ac-item" data-i="${i}">
      <span class="avatar" style="width:32px;height:32px;border-radius:10px;font-size:13px">${initials(c.name)}</span>
      <span class="grow"><b>${esc(c.name)}</b><small>${n} مشاريع${c.rating ? " · " + "★".repeat(c.rating) : ""}</small></span></button>`).join("");
    list.hidden = false;
  };
  list.addEventListener("mousedown", (e) => e.preventDefault());
  list.addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (b) pick(items[+b.dataset.i].c); });
  inp.addEventListener("input", () => { show(); update(); });
  inp.addEventListener("focus", show);
  inp.addEventListener("blur", () => setTimeout(() => (list.hidden = true), 120));
  inp.addEventListener("keydown", (e) => {
    if (list.hidden) return;
    const btns = list.querySelectorAll(".ac-item");
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      active = (active + (e.key === "ArrowDown" ? 1 : -1) + btns.length) % btns.length;
      btns.forEach((b, i) => b.classList.toggle("on", i === active));
    } else if (e.key === "Enter" && active >= 0) { e.preventDefault(); pick(items[active].c); }
    else if (e.key === "Escape") { e.stopPropagation(); list.hidden = true; }
  });
  update();
}
async function ensureClient(name) {
  name = (name || "").trim();
  if (!name) return null;
  const nz = (x) => (x || "").trim().toLowerCase().replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");
  const found = S.data.clients.find((c) => nz(c.name) === nz(name));
  if (found) return found;
  return ins("clients", { name, rating: 0 });
}
function bindSeg(ov) {
  ov.querySelectorAll("[data-seg]").forEach((seg) => {
    const hidden = seg.parentElement.querySelector(`input[name="${seg.dataset.seg}"]`);
    seg.querySelectorAll("button").forEach((b) =>
      b.addEventListener("click", () => {
        seg.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
        hidden.value = b.dataset.v;
        hidden.dispatchEvent(new Event("change", { bubbles: true }));
      })
    );
  });
}

function projectDetail(id) {
  const p = projectById(id);
  if (!p) return;
  const c = clientById(p.client_id);
  const pays = paymentsOf(p.id);
  const paid = paidOf(p.id);
  const owed = owedOf(p);
  const close = sheet({
    title: esc(p.title),
    body: `
      <div class="detail-top">
        <div class="avatar lg">${initials(c?.name)}</div>
        <div style="flex:1;min-width:0">
          <div style="font-family:'Readex Pro';color:var(--ink);font-weight:600">${esc(c?.name || "بدون زبون")}</div>
          <div>${c ? starsView(c.rating) : ""}</div>
        </div>
        ${dueBadge(p)}
      </div>
      <div class="kv kv3">
        <div><div class="l">السعر</div><div class="v">${money(p.price, false)}</div></div>
        <div><div class="l">انقبض</div><div class="v" style="color:var(--ok)">${money(paid, false)}</div></div>
        <div><div class="l">ضايل</div><div class="v" style="color:${owed ? "var(--warn)" : "var(--ok)"}">${owed ? money(owed, false) : "ولا إشي ✓"}</div></div>
      </div>
      <div class="kv">
        <div><div class="l">تاريخ الطلب</div><div class="v" style="font-size:14px">${fmtDate(p.order_date) || "—"}</div></div>
        <div><div class="l">تاريخ التسليم</div><div class="v" style="font-size:14px">${fmtDate(p.due_date) || "—"}</div></div>
      </div>
      ${S.v2 && (p.cost || p.category) ? `<div class="kv">
        <div><div class="l">${p.category ? `${ic("tag")} ${esc(p.category)}` : "التكلفة"}</div><div class="v" style="font-size:14px">${p.cost ? "كلّف " + money(p.cost, false) : "—"}</div></div>
        <div><div class="l">صافي الربح</div><div class="v" style="color:var(--ok)">${money(Number(p.price || 0) - costOf(p), false)}</div></div>
      </div>` : ""}
      <div class="quick">
        <button class="btn btn-silver btn-sm" data-receipt>${ic("receipt")} إيصال / فاتورة</button>
        ${owed > 0 && c ? `<button class="btn btn-wa btn-sm" data-wa>${ic("wa")} ذكّريه بواتساب</button>` : ""}
      </div>
      ${p.done_at ? `<p style="margin:-4px 0 14px;font-size:13px;color:var(--ok)">${ic("done")} خلص بتاريخ ${fmtDate(p.done_at)}</p>` : ""}
      ${p.note ? `<div class="ccard" style="padding:0;cursor:default;margin-bottom:14px"><div class="note">${esc(p.note)}</div></div>` : ""}
      <div class="group">
        <div class="group-t">${ic("wallet")} الدفعات</div>
        <div>${pays.length ? pays.map((x) => `
          <div class="pay-row"><div class="grow"><b class="num" style="color:var(--ink)">${money(x.amount, false)}</b><div class="s" style="font-size:12px;color:var(--muted)">${fmtDate(x.paid_at)}${x.note ? " · " + esc(x.note) : ""}</div></div>
          <button class="btn btn-ghost btn-sm" data-delpay="${x.id}" aria-label="احذفي الدفعة">${ic("trash")}</button></div>`).join("")
          : `<div class="s" style="font-size:13px;color:var(--faint)">لسا ما في دفعات</div>`}</div>
        <form class="pay-add" id="payf">
          ${field("دفعة جديدة", numIn("amount", owed || "", "المبلغ"))}
          ${field("التاريخ", `<input type="date" name="paid_at" value="${today()}" />`)}
          <button class="btn btn-primary" type="submit" style="height:46px">${ic("plus")}</button>
        </form>
      </div>`,
    foot: `
      ${p.status === "active"
        ? `<button class="btn btn-ok solid" data-toggle style="flex:1">${ic("check")} خلص، Done</button>`
        : `<button class="btn btn-soft" data-toggle style="flex:1">${ic("undo")} رجعيه قيد المعالجة</button>`}
      <button class="btn btn-silver" data-edit>${ic("edit")} تعديل</button>
      <button class="btn btn-danger" data-del aria-label="احذفي">${ic("trash")}</button>`,
    onMount(ov, close) {
      ov.querySelector("#payf").onsubmit = async (e) => {
        e.preventDefault();
        const v = formVals(e.target);
        const amt = toNum(v.amount);
        if (!amt) return toast("اكتبي المبلغ", true);
        await act(() => ins("payments", { project_id: p.id, amount: amt, paid_at: v.paid_at || today() }), "انسجلت الدفعة 💰");
        close(); setTimeout(() => projectDetail(p.id), 200);
      };
      ov.querySelectorAll("[data-delpay]").forEach((b) => (b.onclick = async () => {
        await act(() => del("payments", b.dataset.delpay), "انحذفت الدفعة");
        close(); setTimeout(() => projectDetail(p.id), 200);
      }));
      ov.querySelector("[data-toggle]").onclick = async () => { close(); await toggleDone(p.id); };
      ov.querySelector("[data-receipt]").onclick = () => openReceipt(p.id);
      ov.querySelector("[data-wa]")?.addEventListener("click", () => waReminder(p.client_id));
      ov.querySelector("[data-edit]").onclick = () => { close(); setTimeout(() => projectForm(p), 200); };
      ov.querySelector("[data-del]").onclick = async () => {
        close();
        if (await confirmSheet(`بدك تحذفي مشروع <b>${esc(p.title)}</b> مع كل دفعاته؟`)) await act(() => del("projects", p.id), "انحذف المشروع");
      };
    },
  });
}
const AUTO_NOTE = "انقبض عند التسليم (Done)";
// لما المشروع يخلص: الباقي بينسجل كمقبوض. ولما يرجع قيد المعالجة: بتنشال الدفعة التلقائية
async function settleDone(id) {
  const p = projectById(id);
  const owed = owedOf(p);
  if (owed > 0) await ins("payments", { project_id: id, amount: owed, paid_at: p.done_at || today(), note: AUTO_NOTE });
  return owed;
}
// مرة وحدة: المشاريع اللي انحطت Done قبل هالميزة بتنسجل مقبوضة بتاريخ تسليمها
async function backfillDone() {
  const key = "shughli-backfill-done-v1:" + (S.user?.id || S.user?.email || "x");
  if (localStorage.getItem(key)) return;
  const list = S.data.projects.filter((p) => p.status === "done" && owedOf(p) > 0);
  let total = 0;
  for (const p of list) total += await settleDone(p.id);
  localStorage.setItem(key, "1");
  if (list.length) { render(); toast(`💰 ${list.length} مشاريع خلصانة انسجلت مقبوضة (${money(total, false)})`); }
}
async function unsettle(id) {
  for (const x of paymentsOf(id).filter((x) => x.note === AUTO_NOTE)) await del("payments", x.id);
}
async function toggleDone(id) {
  const p = projectById(id);
  const done = p.status !== "done";
  let got = 0;
  await act(async () => {
    await upd("projects", id, { status: done ? "done" : "active", done_at: done ? today() : null });
    if (done) got = await settleDone(id);
    else await unsettle(id);
  }, done ? "يعطيكِ العافية، خلص ✓" : "رجع قيد المعالجة");
  if (got > 0) setTimeout(() => toast(`💰 ${money(got, false)} انقبضوا ودخلوا على دخل هالشهر`), 500);
}
function quickPay(id) {
  const p = projectById(id);
  sheet({
    title: "دفعة جديدة",
    body: `<p style="margin:0 0 12px;color:var(--muted)">${esc(p.title)} · ضايل <b>${money(owedOf(p), false)}</b></p>
      <form class="form" id="qp">${field("المبلغ", numIn("amount", owedOf(p)))}${field("التاريخ", `<input type="date" name="paid_at" value="${today()}" />`)}${field("ملاحظة", `<input name="note" placeholder="مثلاً: كاش / تحويل" />`, { opt: true })}</form>`,
    foot: `<button class="btn btn-primary" data-save>${ic("check")} سجّلي الدفعة</button><button class="btn btn-soft" data-close>إلغاء</button>`,
    onMount(ov, close) {
      ov.querySelector("[data-save]").onclick = async () => {
        const v = formVals(ov.querySelector("#qp"));
        const amt = toNum(v.amount);
        if (!amt) return toast("اكتبي المبلغ", true);
        await act(() => ins("payments", { project_id: id, amount: amt, paid_at: v.paid_at || today(), note: v.note || null }), "انسجلت الدفعة 💰");
        close();
      };
    },
  });
}

/* ---------- الزباين ---------- */
function clientStats(cid) {
  const ps = projectsOfClient(cid);
  const paid = ps.reduce((s, p) => s + paidOf(p.id), 0);
  const owed = ps.reduce((s, p) => s + owedOf(p), 0);
  return { count: ps.length, paid, owed };
}
function pageClients() {
  const q = S.clientQuery.trim().toLowerCase();
  let list = S.data.clients.map((c) => ({ c, st: clientStats(c.id) }));
  if (q) list = list.filter(({ c }) => (c.name + " " + (c.note || "")).toLowerCase().includes(q));
  list.sort((a, b) => b.st.paid - a.st.paid);
  return {
    title: "الزباين",
    sub: `${S.data.clients.length} زبون · تقييمك وملاحظاتك عن كل واحد`,
    html: `
    <div class="toolbar"><label class="search">${ic("search")}<input id="cq" placeholder="دوري على زبون…" value="${esc(S.clientQuery)}" /></label></div>
    <div class="grid">${list.length ? list.map(({ c, st }, i) => `
      <div class="card ccard" data-act="client" data-id="${c.id}" style="animation-delay:${Math.min(i, 10) * 30}ms">
        <div class="head"><div class="avatar">${initials(c.name)}</div>
          <div style="flex:1;min-width:0"><h3 style="font-size:16px">${esc(c.name)}</h3>${c.rating ? starsView(c.rating) : `<span class="s" style="font-size:12px;color:var(--faint)">بدون تقييم</span>`}</div>
          ${st.owed > 0 ? `<span class="badge b-owed">عليه ${money(st.owed, false)}</span>` : ""}
          <button class="btn btn-soft btn-sm" data-act="newpfor" data-id="${c.id}" title="مشروع جديد لهاد الزبون">${ic("plus")} مشروع</button>
        </div>
        ${c.note ? `<div class="note">${esc(c.note)}</div>` : ""}
        <div class="stats3">
          <div class="mini"><div class="v num">${st.count}</div><div class="l">مشاريع</div></div>
          <div class="mini"><div class="v num">${fmtN(st.paid)}</div><div class="l">دفع ${esc(settings.cur)}</div></div>
          <div class="mini"><div class="v num">${fmtN(st.owed)}</div><div class="l">ضايل ${esc(settings.cur)}</div></div>
        </div>
      </div>`).join("") : `<div class="card empty" style="grid-column:1/-1">${ic("users")}لسا ما في زباين</div>`}</div>`,
  };
}
function clientSheet(c = {}) {
  const isNew = !c.id;
  const ps = isNew ? [] : projectsOfClient(c.id).sort((a, b) => projDate(b).localeCompare(projDate(a)));
  const st = isNew ? null : clientStats(c.id);
  let rating = c.rating || 0;
  sheet({
    title: isNew ? "زبون جديد" : esc(c.name),
    body: `
      ${st ? `<div class="kv"><div><div class="l">مشاريع</div><div class="v">${st.count}</div></div><div><div class="l">دفع لحد هلأ</div><div class="v">${money(st.paid, false)}</div></div></div>` : ""}
      ${st && st.owed > 0 ? `<button class="btn btn-wa btn-block" data-wa style="margin-bottom:14px">${ic("wa")} عليه ${money(st.owed, false)} · ذكّريه بواتساب</button>` : ""}
      <form class="form" id="cf">
        ${field("الاسم", `<input name="name" required value="${esc(c.name || "")}" />`)}
        ${field("التقييم", `<div class="star-input">${[1, 2, 3, 4, 5].map((i) => `<button type="button" data-star="${i}" class="${i <= rating ? "on" : ""}" aria-label="${i} نجوم"><svg viewBox="0 0 24 24"><path fill="currentColor" d="${P.star.match(/d="([^"]+)"/)[1]}"/></svg></button>`).join("")}</div>`)}
        ${field("ملاحظة عنه", `<textarea name="note" placeholder="مثلاً: غلبني بالدفع / بيدفع على الوقت / بيطلب تعديلات كتير">${esc(c.note || "")}</textarea>`, { opt: true })}
        ${field("رقم الواتساب", `<input name="phone" inputmode="tel" dir="ltr" style="text-align:right" placeholder="059xxxxxxx" value="${esc(c.phone || "")}" />`, { opt: true, hint: "عشان تبعتيله تذكير بكبسة" })}
      </form>
      ${ps.length ? `<div class="section" style="margin-top:18px"><h2 style="font-size:15px">مشاريعه</h2></div>
        <div class="card list">${ps.map((p) => `<div class="row" data-goto="${p.id}"><div class="grow"><div class="t">${esc(p.title)}</div><div class="s">${fmtDate(projDate(p))} · ${money(p.price, false)}</div></div>${dueBadge(p)}</div>`).join("")}</div>` : ""}`,
    foot: `<button class="btn btn-primary" data-save>${ic("check")} احفظي</button>
      ${isNew ? `<button class="btn btn-soft" data-close>إلغاء</button>` : `<button class="btn btn-silver" data-newp>${ic("plus")} مشروع إله</button><button class="btn btn-danger" data-del aria-label="احذفي">${ic("trash")}</button>`}`,
    onMount(ov, close) {
      ov.querySelectorAll("[data-star]").forEach((b) => (b.onclick = () => {
        const n = Number(b.dataset.star);
        rating = rating === n ? 0 : n;
        ov.querySelectorAll("[data-star]").forEach((x) => x.classList.toggle("on", Number(x.dataset.star) <= rating));
      }));
      ov.querySelectorAll("[data-goto]").forEach((r) => (r.onclick = () => { close(); setTimeout(() => projectDetail(r.dataset.goto), 200); }));
      ov.querySelector("[data-save]").onclick = async () => {
        const f = ov.querySelector("#cf");
        if (!f.reportValidity()) return;
        const v = formVals(f);
        const row = { name: v.name.trim(), rating, note: v.note || null, phone: v.phone || null };
        await act(() => (isNew ? ins("clients", row) : upd("clients", c.id, row)), "انحفظ ✓");
        close();
      };
      ov.querySelector("[data-newp]")?.addEventListener("click", () => { close(); setTimeout(() => projectForm({}, c), 200); });
      ov.querySelector("[data-wa]")?.addEventListener("click", () => waReminder(c.id));
      ov.querySelector("[data-del]")?.addEventListener("click", async () => {
        close();
        if (await confirmSheet(`بدك تحذفي <b>${esc(c.name)}</b>؟ مشاريعه بتضل بس بدون اسم زبون.`)) await act(() => del("clients", c.id), "انحذف");
      });
    },
  });
}

/* ---------- العروض والصفقات ---------- */
const PST = { idea: "فكرة", sent: "انعرض، بستنى الرد", negotiating: "تفاوض", accepted: "انقبل 🎉", rejected: "انرفض" };
const PST_ORDER = ["idea", "sent", "negotiating", "accepted"];
const pitchBadge = (s) => `<span class="badge st-${s}">${PST[s]}</span>`;
const pitchFinal = (p) => toNum(p.final_price) ?? toNum(p.their_offer) ?? toNum(p.ask_price) ?? 0;

function pagePitches() {
  const all = S.data.pitches;
  const open = all.filter((p) => ["idea", "sent", "negotiating"].includes(p.status));
  const filters = [["open", "مفتوحة", open.length], ["accepted", "انقبلت", all.filter((p) => p.status === "accepted").length], ["rejected", "انرفضت", all.filter((p) => p.status === "rejected").length], ["all", "الكل", all.length]];
  const list = (S.pitchFilter === "open" ? open : S.pitchFilter === "all" ? all : all.filter((p) => p.status === S.pitchFilter))
    .slice().sort((a, b) => PST_ORDER.indexOf(b.status) - PST_ORDER.indexOf(a.status));
  const potential = open.reduce((s, p) => s + pitchFinal(p), 0);
  const potentialProfit = open.reduce((s, p) => s + (pitchFinal(p) - (toNum(p.cost) || 0)), 0);
  const decided = all.filter((p) => p.status === "accepted" || p.status === "rejected");
  const winRate = decided.length ? Math.round((all.filter((p) => p.status === "accepted").length / decided.length) * 100) : null;

  return {
    title: "العروض والصفقات",
    sub: "أفكار ومشاريع بدك تعرضيها على شركات، مؤسسات أو محلات",
    html: `
    <div class="card pipe-sum">
      <div><div class="l">لو انقبلوا كلهم</div><div class="v num">${money(potential, false)}</div></div>
      <div><div class="l">صافي ربح متوقع</div><div class="v num">${money(potentialProfit, false)}</div></div>
      <div><div class="l">نسبة القبول</div><div class="v num">${winRate === null ? "—" : winRate + "%"}</div></div>
    </div>
    <div class="toolbar"><div class="chips">${filters.map(([k, l, n]) => `<button class="chip ${S.pitchFilter === k ? "on" : ""}" data-act="pif" data-k="${k}">${l}<span class="c num">${n}</span></button>`).join("")}</div></div>
    <div class="grid">${list.length ? list.map(pitchCard).join("") : `<div class="card empty" style="grid-column:1/-1">${ic("bulb")}ما في عروض هون. اكبسي "عرض جديد" وسجّلي فكرتك</div>`}</div>`,
  };
}
function pitchCard(p, i = 0) {
  const cost = toNum(p.cost) || 0;
  const fin = pitchFinal(p);
  const profit = fin - cost;
  const stepIdx = p.status === "rejected" ? 4 : PST_ORDER.indexOf(p.status) + 1;
  const v = (n) => (toNum(n) === null ? `<div class="v dim">—</div>` : `<div class="v num">${fmtN(n)}</div>`);
  return `
  <div class="card pitch" data-act="pitch" data-id="${p.id}" style="animation-delay:${Math.min(i, 10) * 30}ms">
    <div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start">
      <div style="min-width:0"><h3 style="font-size:16px">${esc(p.org)}</h3><div class="idea">${esc(p.idea || "")}</div></div>
      ${pitchBadge(p.status)}
    </div>
    <div class="steps ${p.status === "rejected" ? "rej" : p.status === "accepted" ? "acc" : ""}">${[1, 2, 3, 4].map((n) => `<i class="${n <= stepIdx ? "on" : ""}"></i>`).join("")}</div>
    <div class="ladder">
      <div><div class="l">التكلفة</div>${v(p.cost)}</div>
      <div><div class="l">طلبت</div>${v(p.ask_price)}</div>
      <div><div class="l">عرضوا</div>${v(p.their_offer)}</div>
      <div class="profit ${profit < 0 ? "neg" : ""}"><div class="l">${p.final_price != null ? "الصافي" : "صافي متوقع"}</div><div class="v num">${fmtN(profit)}</div></div>
    </div>
    ${p.follow_up && !["accepted", "rejected"].includes(p.status) ? `<div class="s" style="font-size:12.5px;color:${daysUntil(p.follow_up) <= 0 ? "var(--warn)" : "var(--muted)"}">${ic("cal")} تابعي معهم ${fmtDate(p.follow_up)}</div>` : ""}
    ${p.status === "accepted" && !p.project_id ? `<button class="btn btn-ok btn-sm" data-act="convert" data-id="${p.id}">${ic("rocket")} حوّليه لمشروع</button>` : ""}
    ${p.project_id ? `<span class="badge b-done" style="align-self:flex-start">${ic("folder")} صار مشروع</span>` : ""}
  </div>`;
}
function pitchSheet(p = {}) {
  const isNew = !p.id;
  sheet({
    title: isNew ? "عرض / فكرة جديدة" : esc(p.org),
    body: `<form class="form" id="pif">
      ${field("اسم المؤسسة / الشركة / المحل", `<input name="org" required value="${esc(p.org || "")}" placeholder="مثلاً: مطعم بيت ستي" />`)}
      ${field("شو الفكرة أو المشروع", `<textarea name="idea" placeholder="مثلاً: منيو رقمي + إدارة صفحة انستغرام">${esc(p.idea || "")}</textarea>`)}
      ${field("مين بتحكي معه", `<input name="contact" value="${esc(p.contact || "")}" placeholder="اسم أو رقم" />`, { opt: true })}
      <div class="group">
        <div class="group-t">${ic("bulb")} المرحلة الأولى: التخطيط</div>
        <div class="two">${field("قديش رح يكلّف", numIn("cost", p.cost))}${field("قديش بدي أطلب", numIn("ask_price", p.ask_price))}</div>
        <div class="calc"><span>صافي الربح المتوقع</span><b class="num" data-calc="plan">0</b></div>
      </div>
      <div class="group">
        <div class="group-t">${ic("users")} المرحلة الثانية: بعد ما حكيت معهم</div>
        <div class="two">${field("قديش عرضوا عليّ", numIn("their_offer", p.their_offer, "—"))}${field("السعر النهائي المتفق", numIn("final_price", p.final_price, "—"))}</div>
        <div class="calc"><span>الصافي الفعلي</span><b class="num" data-calc="real">—</b></div>
      </div>
      ${field("الحالة", `<div class="seg" data-seg="status">${Object.entries(PST).map(([k, l]) => `<button type="button" data-v="${k}" class="${(p.status || "idea") === k ? "on" : ""}">${l.replace(" 🎉", "").replace("، بستنى الرد", "")}</button>`).join("")}</div><input type="hidden" name="status" value="${p.status || "idea"}" />`)}
      ${field("موعد المتابعة", `<input type="date" name="follow_up" value="${p.follow_up || ""}" />`, { opt: true, hint: "بيطلعلك بالرئيسية عشان ما تنسي" })}
      ${field("ملاحظات", `<textarea name="note">${esc(p.note || "")}</textarea>`, { opt: true })}
    </form>`,
    foot: `<button class="btn btn-primary" data-save>${ic("check")} احفظي</button>
      ${!isNew && p.status === "accepted" && !p.project_id ? `<button class="btn btn-ok" data-convert>${ic("rocket")} حوّليه لمشروع</button>` : ""}
      ${isNew ? `<button class="btn btn-soft" data-close>إلغاء</button>` : `<button class="btn btn-danger" data-del aria-label="احذفي">${ic("trash")}</button>`}`,
    onMount(ov, close) {
      bindSeg(ov);
      const f = ov.querySelector("#pif");
      const recalc = () => {
        const v = formVals(f);
        const cost = toNum(v.cost) || 0;
        const plan = (toNum(v.ask_price) || 0) - cost;
        const realBase = toNum(v.final_price) ?? toNum(v.their_offer);
        const a = ov.querySelector('[data-calc="plan"]');
        const b = ov.querySelector('[data-calc="real"]');
        a.textContent = money(plan, false);
        a.classList.toggle("neg", plan < 0);
        b.textContent = realBase === null ? "—" : money(realBase - cost, false);
        b.classList.toggle("neg", realBase !== null && realBase - cost < 0);
      };
      f.addEventListener("input", recalc);
      recalc();
      const save = async () => {
        if (!f.reportValidity()) return null;
        const v = formVals(f);
        const row = {
          org: v.org.trim(), idea: v.idea || null, contact: v.contact || null,
          cost: toNum(v.cost), ask_price: toNum(v.ask_price), their_offer: toNum(v.their_offer), final_price: toNum(v.final_price),
          status: v.status, follow_up: v.follow_up || null, note: v.note || null,
        };
        return act(() => (isNew ? ins("pitches", row) : upd("pitches", p.id, row)), "انحفظ ✓");
      };
      ov.querySelector("[data-save]").onclick = async () => { if (await save()) close(); };
      ov.querySelector("[data-convert]")?.addEventListener("click", async () => { const r = await save(); if (r) { close(); convertPitch(r.id); } });
      ov.querySelector("[data-del]")?.addEventListener("click", async () => {
        close();
        if (await confirmSheet(`بدك تحذفي عرض <b>${esc(p.org)}</b>؟`)) await act(() => del("pitches", p.id), "انحذف");
      });
    },
  });
}
async function convertPitch(id) {
  const p = S.data.pitches.find((x) => x.id === id);
  await act(async () => {
    const client = await ensureClient(p.org);
    const proj = await ins("projects", {
      client_id: client.id, title: p.idea || p.org, price: pitchFinal(p), order_date: today(), due_date: null,
      status: "active", done_at: null, note: p.note || null,
    });
    await upd("pitches", p.id, { project_id: proj.id, status: "accepted", final_price: pitchFinal(p) });
    return proj;
  }, "صار مشروع حقيقي 🚀");
}

/* ---------- الإحصائيات ---------- */
function monthStats(key) {
  const pays = S.data.payments.filter((p) => monthKey(p.paid_at) === key);
  const income = pays.reduce((s, p) => s + Number(p.amount || 0), 0);
  const newP = S.data.projects.filter((p) => monthKey(projDate(p)) === key);
  const doneP = S.data.projects.filter((p) => p.status === "done" && monthKey(p.done_at) === key);
  const clientIds = new Set([...newP.map((p) => p.client_id), ...pays.map((x) => projectById(x.project_id)?.client_id)].filter(Boolean));
  const byClient = {};
  pays.forEach((x) => {
    const cid = projectById(x.project_id)?.client_id || "_";
    byClient[cid] = (byClient[cid] || 0) + Number(x.amount || 0);
  });
  const costs = S.data.projects.filter((p) => costMonth(p) === key).reduce((s, p) => s + costOf(p), 0);
  const byCat = {};
  pays.forEach((x) => {
    const c = projectById(x.project_id)?.category || "بدون نوع";
    byCat[c] = (byCat[c] || 0) + Number(x.amount || 0);
  });
  return { income, costs, net: income - costs, newP, doneP, clients: clientIds.size, newValue: newP.reduce((s, p) => s + Number(p.price || 0), 0), byClient, byCat };
}
function barChart(endKey, n) {
  const keys = Array.from({ length: n }, (_, i) => shiftMonth(endKey, i - n + 1));
  const vals = keys.map(monthIncome);
  const max = Math.max(...vals, 1);
  const W = 600, H = 200, padT = 22, padB = 26, gap = n > 8 ? 10 : 18;
  const bw = (W - gap * (n - 1)) / n;
  const bars = keys.map((k, i) => {
    const h = Math.max(3, ((H - padT - padB) * vals[i]) / max);
    const x = W - (i + 1) * bw - i * gap; // RTL: الأحدث على اليسار
    const y = H - padB - h;
    const sel = k === endKey;
    return `<g data-month="${k}" style="cursor:pointer">
      <rect class="bar-r ${sel ? "sel" : ""}" x="${x}" y="${y}" width="${bw}" height="${h}" rx="${Math.min(10, bw / 3)}"><title>${monthName(k)}: ${money(vals[i], false)}</title></rect>
      ${vals[i] ? `<text class="v" x="${x + bw / 2}" y="${y - 6}" text-anchor="middle">${fmtN(Math.round(vals[i]))}</text>` : ""}
      <text class="${sel ? "sel" : ""}" x="${x + bw / 2}" y="${H - 6}" text-anchor="middle">${Number(k.slice(5))}/${k.slice(2, 4)}</text>
    </g>`;
  });
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="الدخل حسب الشهر">
    <defs>
      <linearGradient id="gRoyal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2bd1"/><stop offset="1" stop-color="#1800ad"/></linearGradient>
      <linearGradient id="gSilver" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d4d7e0"/><stop offset="1" stop-color="#b5b9c8"/></linearGradient>
    </defs>
    <line x1="0" x2="${W}" y1="${H - padB}" y2="${H - padB}" stroke="#dedceb"/>
    ${bars.join("")}
  </svg>`;
}
function pageStats() {
  const k = S.month;
  const st = monthStats(k);
  const prev = monthStats(shiftMonth(k, -1));
  const delta = (a, b) => (b ? `${a >= b ? "▲" : "▼"} ${Math.abs(Math.round(((a - b) / b) * 100))}% عن الشهر اللي قبله` : "");
  const year = k.slice(0, 4);
  const yearKeys = Array.from({ length: 12 }, (_, i) => `${year}-${String(i + 1).padStart(2, "0")}`);
  const yearVals = yearKeys.map(monthIncome);
  const yearTotal = yearVals.reduce((a, b) => a + b, 0);
  const activeMonths = yearVals.filter((v) => v > 0).length;
  const bestI = yearVals.indexOf(Math.max(...yearVals));
  const clientsRows = Object.entries(st.byClient).sort((a, b) => b[1] - a[1]);

  return {
    title: "الإحصائيات",
    sub: "قديش طلعت مصاري وكم زبون كان عندك بكل شهر",
    html: `
    <div class="card month-pick">
      <button class="btn btn-soft" data-act="mprev" aria-label="الشهر اللي قبل">${ic("chevR")}</button>
      <div class="m"><b>شهر ${Number(k.slice(5))} · ${k.slice(0, 4)}</b><span>${monthName(k)}</span></div>
      <button class="btn btn-soft" data-act="mnext" aria-label="الشهر اللي بعد" ${k >= thisMonth() ? "disabled" : ""}>${ic("chevL")}</button>
    </div>
    <div class="kpis">
      <div class="card kpi hero"><div class="ico">${ic("wallet")}</div><div class="lbl">الدخل (المصاري اللي انقبضت)</div><div class="val">${money(st.income)}</div><div class="sub">${delta(st.income, prev.income)}</div></div>
      <div class="card kpi"><div class="ico">${ic("users")}</div><div class="lbl">عدد الزباين</div><div class="val num">${st.clients}</div><div class="sub">${delta(st.clients, prev.clients)}</div></div>
      <div class="card kpi"><div class="ico">${ic("folder")}</div><div class="lbl">مشاريع جديدة</div><div class="val num">${st.newP.length}</div><div class="sub">بقيمة ${money(st.newValue, false)}</div></div>
      <div class="card kpi"><div class="ico">${ic("done")}</div><div class="lbl">مشاريع خلصت</div><div class="val num">${st.doneP.length}</div><div class="sub">${delta(st.doneP.length, prev.doneP.length)}</div></div>
    </div>
    ${S.v2 ? `<div class="kpis kpis-2">
      <div class="card kpi"><div class="ico" style="color:var(--ok)">${ic("trend")}</div><div class="lbl">صافي الربح</div><div class="val" style="color:var(--ok)">${money(st.net)}</div><div class="sub">الدخل ناقص التكاليف</div></div>
      <div class="card kpi"><div class="ico">${ic("coins")}</div><div class="lbl">التكاليف</div><div class="val">${money(st.costs)}</div><div class="sub">${st.income ? Math.round((st.costs / st.income) * 100) + "% من الدخل" : ""}</div></div>
      ${settings.goal ? `<div class="card kpi"><div class="ico">${ic("target")}</div><div class="lbl">الهدف الشهري</div><div class="val num">${Math.round((st.income / settings.goal) * 100)}%</div><div class="goal light"><div class="goal-bar"><i style="width:${Math.min(100, Math.round((st.income / settings.goal) * 100))}%"></i></div></div><div class="sub">من ${money(settings.goal, false)}</div></div>` : ""}
    </div>` : ""}
    <div class="section"><h2>مقارنة الشهور</h2><span class="s" style="font-size:12px;color:var(--faint)">اكبسي على أي شهر</span></div>
    <div class="card chart">${barChart(k, window.innerWidth < 560 ? 6 : 12)}</div>
    <div class="dash-cols">
      <div>
        <div class="section"><h2>مين دفع بشهر ${Number(k.slice(5))}</h2></div>
        <div class="card list">${clientsRows.length ? clientsRows.map(([cid, amt]) => {
          const c = clientById(cid);
          return `<div class="row" ${c ? `data-act="client" data-id="${cid}"` : ""}><div class="avatar">${initials(c?.name)}</div><div class="grow"><div class="t">${esc(c?.name || "بدون زبون")}</div></div><b class="num" style="color:var(--ink)">${money(amt, false)}</b></div>`;
        }).join("") : `<div class="empty">${ic("chart")}ما في دفعات بهالشهر</div>`}</div>
      </div>
      <div>
        ${catBlock(st.byCat, `أي شغل جاب مصاري بشهر ${Number(k.slice(5))}`)}
        <div class="section"><h2>سنة ${year}</h2><button class="link" data-act="excel">${ic("sheet")} نزّلي Excel</button></div>
        <div class="card kv" style="padding:12px;margin:0">
          <div><div class="l">مجموع السنة</div><div class="v">${money(yearTotal, false)}</div></div>
          <div><div class="l">معدل الشهر</div><div class="v">${money(activeMonths ? Math.round(yearTotal / activeMonths) : 0, false)}</div></div>
          <div><div class="l">أحسن شهر</div><div class="v">${yearTotal ? `${monthName(yearKeys[bestI])}` : "—"}</div></div>
          <div><div class="l">مشاريع خلصت</div><div class="v">${S.data.projects.filter((p) => p.status === "done" && (p.done_at || "").startsWith(year)).length}</div></div>
          ${S.v2 ? `<div><div class="l">صافي السنة</div><div class="v" style="color:var(--ok)">${money(yearTotal - S.data.projects.filter((p) => costMonth(p).startsWith(year)).reduce((a, p) => a + costOf(p), 0), false)}</div></div>` : ""}
        </div>
        ${catBlock(yearByCat(year), `أنواع الشغل بسنة ${year}`)}
      </div>
    </div>`,
  };
}

function yearByCat(year) {
  const out = {};
  S.data.payments.filter((x) => (x.paid_at || "").startsWith(year)).forEach((x) => {
    const c = projectById(x.project_id)?.category || "بدون نوع";
    out[c] = (out[c] || 0) + Number(x.amount || 0);
  });
  return out;
}
function catBlock(map, title) {
  if (!S.v2) return "";
  const rows = Object.entries(map).sort((a, b) => b[1] - a[1]);
  const max = Math.max(1, ...rows.map((r) => r[1]));
  const total = rows.reduce((a, r) => a + r[1], 0);
  return `<div class="section"><h2>${title}</h2></div>
    <div class="card pad cats">${rows.length ? rows.map(([c, v]) => `
      <div class="cat-row"><div class="cat-h"><span>${ic("tag")} ${esc(c)}</span><b class="num">${money(v, false)} <small>${Math.round((v / total) * 100)}%</small></b></div>
      <div class="bar"><i style="width:${Math.round((v / max) * 100)}%"></i></div></div>`).join("")
      : `<div class="empty" style="padding:8px">${ic("tag")}ما في دخل بهالفترة</div>`}</div>`;
}

/* ---------- تقويم التسليمات ---------- */
function calendarView() {
  const k = S.calMonth;
  const [y, m] = k.split("-").map(Number);
  const first = new Date(y, m - 1, 1);
  const days = new Date(y, m, 0).getDate();
  const startDow = (first.getDay() + 1) % 7; // الأسبوع بيبلش السبت
  const byDay = {};
  S.data.projects.forEach((p) => {
    if (p.due_date && monthKey(p.due_date) === k) (byDay[Number(p.due_date.slice(8, 10))] ||= []).push(p);
  });
  const t = today();
  const cells = [];
  for (let i = 0; i < startDow; i++) cells.push(`<div class="cal-c empty"></div>`);
  for (let d = 1; d <= days; d++) {
    const ds = `${k}-${String(d).padStart(2, "0")}`;
    const items = byDay[d] || [];
    const load = items.filter((p) => p.status === "active").length;
    cells.push(`<div class="cal-c ${ds === t ? "today" : ""} ${load >= 3 ? "busy" : ""}">
      <div class="cal-d">${d}</div>
      ${items.map((p) => `<button class="cal-p ${p.status === "done" ? "done" : daysUntil(p.due_date) < 0 ? "late" : ""}" data-act="project" data-id="${p.id}" title="${esc(p.title)}">${esc(clientById(p.client_id)?.name?.split(" ")[0] || p.title)}</button>`).join("")}
    </div>`);
  }
  const monthItems = S.data.projects.filter((p) => p.due_date && monthKey(p.due_date) === k);
  const activeN = monthItems.filter((p) => p.status === "active").length;
  return `
    <div class="card month-pick">
      <button class="btn btn-soft" data-act="calprev" aria-label="الشهر اللي قبل">${ic("chevR")}</button>
      <div class="m"><b>${monthName(k)} ${y}</b><span>${monthItems.length} تسليم · ${activeN} لسا شغالة</span></div>
      <button class="btn btn-soft" data-act="calnext" aria-label="الشهر اللي بعد">${ic("chevL")}</button>
    </div>
    <div class="card cal">
      <div class="cal-h">${["سبت", "أحد", "اثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة"].map((d) => `<div>${d}</div>`).join("")}</div>
      <div class="cal-g">${cells.join("")}</div>
    </div>
    <div class="legend" style="margin-top:10px"><span><i style="background:var(--royal)"></i>شغال</span><span><i style="background:var(--ok)"></i>خلص</span><span><i style="background:var(--bad)"></i>متأخر</span><span><i style="background:var(--warn-bg);border:1px solid var(--warn)"></i>يوم مزحوم (٣ أو أكتر)</span></div>`;
}

/* ---------- إيصال / فاتورة ---------- */
function openReceipt(id) {
  const p = projectById(id);
  const c = clientById(p.client_id);
  const pays = paymentsOf(p.id).slice().reverse();
  const paid = paidOf(p.id), owed = owedOf(p);
  const no = "SU-" + (p.created_at || "").slice(2, 4) + (p.created_at || "").slice(5, 7) + "-" + String(p.id).replace(/-/g, "").slice(0, 5).toUpperCase();
  const logo = new URL("assets/icon.png", location.href).href;
  const cur = esc(settings.cur);
  const html = `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>إيصال ${no}</title>
<link href="https://fonts.googleapis.com/css2?family=Readex+Pro:wght@400;600&family=IBM+Plex+Sans+Arabic:wght@400;500&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box}body{margin:0;background:#f5f5fa;font-family:"IBM Plex Sans Arabic",sans-serif;color:#4b4868}
.page{max-width:720px;margin:24px auto;background:#fff;border-radius:18px;overflow:hidden;box-shadow:0 20px 50px -25px rgba(24,0,173,.35)}
.top{background:linear-gradient(150deg,#2410c9,#1800ad 45%,#0f0080);color:#fff;padding:28px 32px;display:flex;justify-content:space-between;align-items:center}
.top img{width:64px;height:64px;border-radius:16px}.brand{display:flex;gap:14px;align-items:center}
h1,h2,b,.n{font-family:"Readex Pro",sans-serif}h1{margin:0;font-size:24px}.top small{opacity:.8}
.body{padding:28px 32px}.grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:22px}
.box{background:#f5f5fa;border-radius:12px;padding:12px 14px}.l{font-size:12px;color:#5e5b78}.v{font-family:"Readex Pro";color:#0e0b2e;font-weight:600}
table{width:100%;border-collapse:collapse;margin:8px 0 18px}th,td{padding:10px;text-align:right;border-bottom:1px solid #eceafb}th{font-size:12px;color:#5e5b78;font-weight:500;background:#fafafe}
.tot{display:flex;flex-direction:column;gap:6px;margin-inline-start:auto;max-width:280px}.tot div{display:flex;justify-content:space-between}
.tot .big{border-top:2px solid #1800ad;padding-top:8px;font-size:18px;color:#1800ad}
.stamp{display:inline-block;margin-top:18px;padding:6px 16px;border:2px solid ${owed ? "#d98a0b" : "#0f9d74"};color:${owed ? "#d98a0b" : "#0f9d74"};border-radius:10px;font-family:"Readex Pro";transform:rotate(-4deg)}
.foot{padding:16px 32px;border-top:1px solid #eceafb;font-size:12px;color:#8d8aa6;text-align:center}
.print{position:fixed;bottom:20px;left:20px;background:#1800ad;color:#fff;border:0;border-radius:14px;padding:14px 22px;font-family:"Readex Pro";font-size:15px;cursor:pointer;box-shadow:0 10px 24px -8px rgba(24,0,173,.8)}
@media print{body{background:#fff}.page{box-shadow:none;margin:0;max-width:none;border-radius:0}.print{display:none}.top{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
</style></head><body>
<div class="page">
 <div class="top"><div class="brand"><img src="${logo}" alt=""><div><h1>ServUp</h1><small>Research &amp; Digital Solution</small></div></div>
  <div style="text-align:left"><div class="n" style="font-size:20px">${owed ? "فاتورة" : "إيصال استلام"}</div><small dir="ltr">${no}</small><br><small>${fmtDate(today())}</small></div></div>
 <div class="body">
  <div class="grid">
   <div class="box"><div class="l">الزبون</div><div class="v">${esc(c?.name || "—")}</div></div>
   <div class="box"><div class="l">المشروع</div><div class="v">${esc(p.title)}</div></div>
   ${p.order_date ? `<div class="box"><div class="l">تاريخ الطلب</div><div class="v">${fmtDate(p.order_date)}</div></div>` : ""}
   ${p.done_at || p.due_date ? `<div class="box"><div class="l">${p.done_at ? "تاريخ التسليم" : "موعد التسليم"}</div><div class="v">${fmtDate(p.done_at || p.due_date)}</div></div>` : ""}
  </div>
  <h2 style="font-size:15px;color:#0e0b2e;margin:0">الدفعات</h2>
  <table><thead><tr><th>#</th><th>التاريخ</th><th>المبلغ</th></tr></thead><tbody>
   ${pays.length ? pays.map((x, i) => `<tr><td>${i + 1}</td><td>${fmtDate(x.paid_at)}</td><td><b>${fmtN(x.amount)} ${cur}</b></td></tr>`).join("") : `<tr><td colspan="3" style="color:#8d8aa6">لسا ما في دفعات</td></tr>`}
  </tbody></table>
  <div class="tot">
   <div><span>قيمة المشروع</span><b>${fmtN(p.price)} ${cur}</b></div>
   <div><span>المدفوع</span><b style="color:#0f9d74">${fmtN(paid)} ${cur}</b></div>
   <div class="big"><span>${owed ? "المتبقي" : "الحالة"}</span><b>${owed ? fmtN(owed) + " " + cur : "مدفوع بالكامل ✓"}</b></div>
  </div>
  <div class="stamp">${owed ? "بانتظار الدفع" : "مدفوع ✓"}</div>
 </div>
 <div class="foot">شكراً لثقتك بـ ServUp 💙</div>
</div>
<button class="print" onclick="window.print()">🖨️ حفظ PDF / طباعة</button>
</body></html>`;
  const w = window.open("", "_blank");
  if (!w) return toast("المتصفح منع فتح نافذة جديدة، اسمحي بالنوافذ المنبثقة", true);
  w.document.open(); w.document.write(html); w.document.close();
}

/* ---------- تصدير Excel ---------- */
async function exportExcel() {
  try {
    if (!window.XLSX) {
      await new Promise((res, rej) => {
        const sc = document.createElement("script");
        sc.src = "js/vendor/xlsx.full.min.js";
        sc.onload = res; sc.onerror = () => rej(new Error("ما قدرت أحمّل مكتبة Excel"));
        document.head.appendChild(sc);
      });
    }
    const X = window.XLSX;
    const cn = (id) => clientById(id)?.name || "";
    const projects = S.data.projects.map((p) => ({
      "الزبون": cn(p.client_id), "المشروع": p.title, "النوع": p.category || "", "السعر": Number(p.price || 0),
      "التكلفة": costOf(p), "صافي": Number(p.price || 0) - costOf(p), "انقبض": paidOf(p.id), "ضايل": owedOf(p),
      "الحالة": p.status === "done" ? "خلص" : "قيد المعالجة", "تاريخ الطلب": p.order_date || "", "تاريخ التسليم": p.due_date || "", "خلص بتاريخ": p.done_at || "", "ملاحظات": p.note || "",
    }));
    const payments = S.data.payments.slice().sort((a, b) => (a.paid_at || "").localeCompare(b.paid_at || "")).map((x) => {
      const p = projectById(x.project_id);
      return { "التاريخ": x.paid_at, "الشهر": monthKey(x.paid_at), "الزبون": cn(p?.client_id), "المشروع": p?.title || "", "المبلغ": Number(x.amount || 0), "ملاحظة": x.note || "" };
    });
    const months = [...new Set([...S.data.payments.map((x) => monthKey(x.paid_at)), ...S.data.projects.map(costMonth)])].filter(Boolean).sort();
    const monthly = months.map((k) => { const st = monthStats(k); return { "الشهر": k, "الدخل": st.income, "التكاليف": st.costs, "صافي الربح": st.net, "عدد الزباين": st.clients, "مشاريع جديدة": st.newP.length, "مشاريع خلصت": st.doneP.length }; });
    const clients = S.data.clients.map((c) => { const st = clientStats(c.id); return { "الاسم": c.name, "التقييم": c.rating || "", "الرقم": c.phone || "", "مشاريع": st.count, "دفع": st.paid, "ضايل عليه": st.owed, "ملاحظة": c.note || "" }; });
    const pitches = S.data.pitches.map((p) => ({ "المؤسسة": p.org, "الفكرة": p.idea || "", "الحالة": PST[p.status].replace(" 🎉", ""), "التكلفة": toNum(p.cost) ?? "", "طلبت": toNum(p.ask_price) ?? "", "عرضوا": toNum(p.their_offer) ?? "", "النهائي": toNum(p.final_price) ?? "", "صافي متوقع": pitchFinal(p) - (toNum(p.cost) || 0), "متابعة": p.follow_up || "", "ملاحظات": p.note || "" }));
    const wb = X.utils.book_new();
    wb.Workbook = { Views: [{ RTL: true }] };
    const add = (rows, name) => { const ws = X.utils.json_to_sheet(rows.length ? rows : [{}]); ws["!cols"] = Object.keys(rows[0] || {}).map((h) => ({ wch: Math.max(10, h.length + 4) })); X.utils.book_append_sheet(wb, ws, name); };
    add(monthly, "ملخص شهري"); add(projects, "المشاريع"); add(payments, "الدفعات"); add(clients, "الزباين"); add(pitches, "العروض");
    X.writeFile(wb, `shughli-${today()}.xlsx`);
    toast("نزل ملف Excel 📊");
  } catch (e) { toast(e.message || "صار خطأ", true); }
}

/* ---------- الإعدادات ---------- */
function settingsSheet() {
  sheet({
    title: "الإعدادات",
    body: `<div class="form">
      ${field(`${ic("target")} الهدف الشهري`, `<input id="goal" inputmode="decimal" placeholder="مثلاً 1500" value="${settings.goal || ""}" />`, { hint: S.v2 || !isCloud() ? "بيطلعلك شريط بالرئيسية قديش قربتي منه" : "شغّلي ملف update-2.sql بـ Supabase أول" })}
      <div class="two">
        ${field("رمز العملة", `<input id="cur" value="${esc(settings.cur)}" />`, { hint: "₪ أو $ أو د.أ" })}
        ${field("مفتاح الدولة (واتساب)", `<input id="cc" inputmode="numeric" dir="ltr" value="${esc(settings.cc)}" />`, { hint: "970 فلسطين · 972 · 962 الأردن" })}
      </div>
      <div class="group">
        <div class="group-t">${ic("down")} نسخة احتياطية</div>
        <p style="margin:0;font-size:13px">نزّلي كل بياناتك بملف، واحتفظي فيه بمكان آمن.</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-primary" data-excel>${ic("sheet")} نزّلي Excel</button><button class="btn btn-silver" data-export>${ic("down")} نسخة كاملة (JSON)</button></div>
      </div>
      <div class="group">
        <div class="group-t">${ic("user")} الحساب</div>
        <p style="margin:0;font-size:13px">${isCloud() ? `داخلة بـ <b dir="ltr">${esc(S.user?.email || "")}</b>. بياناتك محفوظة بقاعدة بيانات خاصة فيكِ وبتبين على كل أجهزتك.` : "وضع التجربة: البيانات على هاد الجهاز بس."}</p>
        ${isCloud() ? `<button class="btn btn-danger" data-out>${ic("out")} اطلعي من الحساب</button>` : `<button class="btn btn-soft" data-reset>${ic("undo")} رجّعي البيانات التجريبية من الأول</button>`}
      </div>
    </div>`,
    foot: `<button class="btn btn-primary" data-save>${ic("check")} احفظي</button>`,
    onMount(ov, close) {
      ov.querySelector("[data-excel]").onclick = exportExcel;
      ov.querySelector("[data-save]").onclick = async () => {
        const cur = ov.querySelector("#cur").value.trim();
        const goal = toNum(ov.querySelector("#goal").value);
        settings.cur = cur;
        settings.cc = (ov.querySelector("#cc").value || "970").replace(/\D/g, "");
        try {
          if (S.v2 || !isCloud()) S.settings = await db.saveSettings({ monthly_goal: goal, currency: cur });
          close(); render(); toast("انحفظ ✓");
        } catch (e) { toast("ما انحفظ الهدف: " + (e.message || e), true); }
      };
      ov.querySelector("[data-export]").onclick = () => {
        const blob = new Blob([JSON.stringify({ exported_at: new Date().toISOString(), ...S.data }, null, 2)], { type: "application/json" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `shughli-backup-${today()}.json`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      };
      ov.querySelector("[data-out]")?.addEventListener("click", async () => { await db.signOut(); location.reload(); });
      ov.querySelector("[data-reset]")?.addEventListener("click", () => { resetDemo(); location.reload(); });
    },
  });
}

/* ================= أحداث ================= */
function bindPage(r) {
  const pq = $("#pq");
  if (pq) pq.oninput = debounce(() => { S.projQuery = pq.value; render(); $("#pq").focus(); $("#pq").setSelectionRange(9e9, 9e9); }, 200);
  const cq = $("#cq");
  if (cq) cq.oninput = debounce(() => { S.clientQuery = cq.value; render(); $("#cq").focus(); $("#cq").setSelectionRange(9e9, 9e9); }, 200);
  document.querySelectorAll(".chart [data-month]").forEach((g) => (g.onclick = () => { S.month = g.dataset.month; location.hash = "#/stats"; render(); }));
}
function debounce(fn, ms) { let t; return () => { clearTimeout(t); t = setTimeout(fn, ms); }; }

document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-act]");
  if (!el || !$("#app").contains(el)) return;
  const a = el.dataset.act;
  const id = el.dataset.id;
  if (["toggle", "quickpay", "convert", "newpfor", "wa"].includes(a)) e.stopPropagation();
  switch (a) {
    case "fab": {
      const r = route();
      if (r === "clients") clientSheet();
      else if (r === "pitches") pitchSheet();
      else projectForm();
      break;
    }
    case "settings": return settingsSheet();
    case "project": return projectDetail(id);
    case "client": return clientSheet(clientById(id));
    case "pitch": return pitchSheet(S.data.pitches.find((p) => p.id === id));
    case "toggle": return toggleDone(id);
    case "quickpay": return quickPay(id);
    case "convert": return convertPitch(id);
    case "newpfor": return projectForm({}, clientById(id));
    case "wa": return waReminder(id);
    case "pview": S.projView = el.dataset.k; return render();
    case "calprev": S.calMonth = shiftMonth(S.calMonth, -1); return render();
    case "calnext": S.calMonth = shiftMonth(S.calMonth, 1); return render();
    case "excel": return exportExcel();
    case "pf": S.projFilter = el.dataset.k; return render();
    case "pif": S.pitchFilter = el.dataset.k; return render();
    case "mprev": S.month = shiftMonth(S.month, -1); return render();
    case "mnext": S.month = shiftMonth(S.month, 1); return render();
  }
}, true);
window.addEventListener("hashchange", () => { closeTop && closeTop(); render(); window.scrollTo({ top: 0 }); });

/* ================= تسجيل الدخول والتشغيل ================= */
function loginView(msg = "") {
  $("#app").innerHTML = `
  <div class="login"><form class="card form" id="lf">
    <img class="logo" src="assets/icon.png" alt="ServUp" />
    <h1>شغلي</h1><p class="sub">أهلين مروش، فوتي على حسابك</p>
    ${field("الإيميل", `<input type="email" name="email" required autocomplete="username" dir="ltr" />`)}
    ${field("كلمة السر", `<input type="password" name="password" required autocomplete="current-password" dir="ltr" />`)}
    <div class="err">${esc(msg)}</div>
    <button class="btn btn-primary btn-block" style="height:48px">${ic("arrow")} دخول</button>
  </form></div>`;
  $("#lf").onsubmit = async (e) => {
    e.preventDefault();
    const v = formVals(e.target);
    const b = e.target.querySelector("button");
    b.disabled = true;
    try { await db.signIn(v.email.trim(), v.password); await boot(); }
    catch (err) { loginView(err.message); }
  };
}

async function boot() {
  try {
    const s = await db.session();
    if (!s) return loginView();
    S.user = s.user;
    S.data = await db.loadAll();
    S.settings = S.data.settings || {};
    S.v2 = !!S.data.v2;
    delete S.data.settings; delete S.data.v2;
    render();
    if (isCloud()) backfillDone().catch((e) => console.error(e));
  } catch (e) {
    console.error(e);
    $("#app").innerHTML = `<div class="login"><div class="card" style="text-align:center"><h1 style="font-size:20px">ما قدرت أفتح البيانات</h1><p class="sub">${esc(e.message || e)}</p><button class="btn btn-primary" onclick="location.reload()">جربي كمان مرة</button></div></div>`;
  }
}
boot();
