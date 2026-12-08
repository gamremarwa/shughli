// طبقة البيانات: Supabase لما يكون مضبوط، أو تخزين محلي (وضع التجربة)
const TABLES = ["clients", "projects", "payments", "pitches"];
const LOCAL_KEY = "shughli-demo-v1";

const uid = () =>
  (crypto.randomUUID && crypto.randomUUID()) ||
  "id-" + Date.now().toString(36) + Math.random().toString(36).slice(2);

function cfg() {
  const c = window.SHUGHLI_CONFIG || {};
  return { url: (c.SUPABASE_URL || "").trim(), key: (c.SUPABASE_ANON_KEY || "").trim() };
}

export function isCloud() {
  const { url, key } = cfg();
  return !!(url && key);
}

/* ---------------- Supabase ---------------- */
let sb = null;
async function client() {
  if (sb) return sb;
  if (!window.supabase) {
    await new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
      s.onload = res;
      s.onerror = () => rej(new Error("ما قدرت أحمّل مكتبة Supabase، تأكدي من النت"));
      document.head.appendChild(s);
    });
  }
  const { url, key } = cfg();
  sb = window.supabase.createClient(url, key, {
    auth: { persistSession: true, autoRefreshToken: true },
  });
  return sb;
}

const cloud = {
  async session() {
    const c = await client();
    const { data } = await c.auth.getSession();
    return data.session;
  },
  async signIn(email, password) {
    const c = await client();
    const { error } = await c.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message === "Invalid login credentials" ? "الإيميل أو كلمة السر غلط" : error.message);
  },
  async signOut() {
    const c = await client();
    await c.auth.signOut();
  },
  async loadAll() {
    const c = await client();
    const out = {};
    await Promise.all(
      TABLES.map(async (t) => {
        const { data, error } = await c.from(t).select("*").order("created_at", { ascending: false });
        if (error) throw error;
        out[t] = data;
      })
    );
    // تحديث ٢: جدول الإعدادات (هدف شهري...). إذا لسا ما انعمل، بنكمل بدونه
    const { data: st, error: se } = await c.from("settings").select("*").maybeSingle();
    out.v2 = !se;
    out.settings = st || {};
    return out;
  },
  async saveSettings(patch) {
    const c = await client();
    const { data: u } = await c.auth.getUser();
    const { data, error } = await c.from("settings").upsert({ user_id: u.user.id, ...patch, updated_at: new Date().toISOString() }).select().single();
    if (error) throw error;
    return data;
  },
  async insert(table, row) {
    const c = await client();
    const { data, error } = await c.from(table).insert(row).select().single();
    if (error) throw error;
    return data;
  },
  async update(table, id, patch) {
    const c = await client();
    const { data, error } = await c.from(table).update(patch).eq("id", id).select().single();
    if (error) throw error;
    return data;
  },
  async remove(table, id) {
    const c = await client();
    const { error } = await c.from(table).delete().eq("id", id);
    if (error) throw error;
  },
};

/* ---------------- محلي (تجربة) ---------------- */
function readLocal() {
  try {
    const d = JSON.parse(localStorage.getItem(LOCAL_KEY));
    if (d && d.clients) return d;
  } catch {}
  return null;
}
function writeLocal(d) {
  localStorage.setItem(LOCAL_KEY, JSON.stringify(d));
}

const local = {
  async session() {
    return { user: { email: "وضع التجربة" } };
  },
  async signIn() {},
  async signOut() {},
  async loadAll() {
    let d = readLocal();
    if (!d) {
      d = demoData();
      writeLocal(d);
    }
    d.v2 = true;
    try { d.settings = JSON.parse(localStorage.getItem(LOCAL_KEY + "-settings")) || { monthly_goal: 1500 }; } catch { d.settings = {}; }
    return d;
  },
  async saveSettings(patch) {
    let cur = {};
    try { cur = JSON.parse(localStorage.getItem(LOCAL_KEY + "-settings")) || {}; } catch {}
    const n = { ...cur, ...patch };
    localStorage.setItem(LOCAL_KEY + "-settings", JSON.stringify(n));
    return n;
  },
  async insert(table, row) {
    const d = readLocal() || { clients: [], projects: [], payments: [], pitches: [] };
    const r = { id: uid(), created_at: new Date().toISOString(), ...row };
    d[table].unshift(r);
    writeLocal(d);
    return r;
  },
  async update(table, id, patch) {
    const d = readLocal();
    const i = d[table].findIndex((x) => x.id === id);
    d[table][i] = { ...d[table][i], ...patch };
    writeLocal(d);
    return d[table][i];
  },
  async remove(table, id) {
    const d = readLocal();
    d[table] = d[table].filter((x) => x.id !== id);
    if (table === "projects") {
      d.payments = d.payments.filter((p) => p.project_id !== id);
      d.pitches.forEach((p) => p.project_id === id && (p.project_id = null));
    }
    if (table === "clients") d.projects.forEach((p) => p.client_id === id && (p.client_id = null));
    writeLocal(d);
  },
};

export const store = () => (isCloud() ? cloud : local);

export function resetDemo() {
  localStorage.removeItem(LOCAL_KEY);
}

/* بيانات تجريبية عشان تشوفي الشكل */
function demoData() {
  const now = new Date();
  const ds = (monthsAgo, day) => {
    const d = new Date(now.getFullYear(), now.getMonth() - monthsAgo, day);
    return d.toISOString().slice(0, 10);
  };
  const inDays = (n) => {
    const d = new Date();
    d.setDate(d.getDate() + n);
    return d.toISOString().slice(0, 10);
  };
  const C = (name, rating, note, phone) => ({ id: uid(), name, rating, note, phone, created_at: now.toISOString() });
  const clients = [
    C("سارة الخطيب", 5, "بتدفع على الوقت وبتعطي ملاحظات واضحة", "0599 123 456"),
    C("أحمد يوسف", 2, "غلبني بالدفع، لازم آخد عربون قبل ما أبلّش", "0598 765 432"),
    C("ليان منصور", 4, "لطيفة، بس بتطلب تعديلات كتير", ""),
    C("محمد العلي", 5, "زبون دائم 👌", ""),
    C("رنا حداد", 3, "", ""),
  ];
  const [sara, ahmad, layan, mohammad, rana] = clients;
  const projects = [];
  const payments = [];
  const CATS = { "بحث": "أبحاث", "رسالة": "أبحاث", "تحليل": "أبحاث", "تلخيص": "أبحاث", "تصميم": "تصميم", "عرض": "تصميم", "فيديو": "تصميم", "برمجة": "برمجة", "تطبيق": "برمجة", "إدارة": "سوشال ميديا" };
  const P = (client, title, price, monthsAgo, orderDay, status, dueIn, paid) => {
    const cat = Object.entries(CATS).find(([k]) => title.includes(k));
    const p = {
      id: uid(),
      category: cat ? cat[1] : "أخرى",
      cost: Math.round(price * 0.1),
      client_id: client.id,
      title,
      price,
      order_date: ds(monthsAgo, orderDay),
      due_date: dueIn === null ? null : status === "done" ? ds(monthsAgo, Math.min(orderDay + 7, 28)) : inDays(dueIn),
      status,
      done_at: status === "done" ? ds(monthsAgo, Math.min(orderDay + 6, 28)) : null,
      note: "",
      created_at: new Date(ds(monthsAgo, orderDay)).toISOString(),
    };
    projects.push(p);
    paid.forEach(([amt, mAgo, day]) =>
      payments.push({ id: uid(), project_id: p.id, amount: amt, paid_at: ds(mAgo, day), note: "", created_at: now.toISOString() })
    );
  };
  P(sara, "بحث تخرج - إدارة أعمال", 450, 5, 3, "done", 0, [[200, 5, 3], [250, 5, 12]]);
  P(mohammad, "تصميم هوية بصرية", 300, 4, 10, "done", 0, [[300, 4, 18]]);
  P(layan, "عرض بوربوينت - تسويق", 120, 4, 20, "done", 0, [[120, 4, 25]]);
  P(sara, "تحليل إحصائي SPSS", 260, 3, 5, "done", 0, [[260, 3, 14]]);
  P(rana, "تلخيص مادة مبادئ اقتصاد", 90, 3, 15, "done", null, [[90, 3, 15]]);
  P(ahmad, "مشروع برمجة - موقع ويب", 500, 2, 8, "done", 0, [[150, 2, 8], [150, 1, 20]]);
  P(mohammad, "إدارة صفحة انستغرام (شهر)", 350, 1, 2, "done", 0, [[350, 1, 3]]);
  P(layan, "بحث - علم نفس تربوي", 220, 1, 18, "done", 0, [[220, 0, 2]]);
  P(sara, "رسالة ماجستير - الفصل الثالث", 600, 0, 1, "active", 5, [[300, 0, 1]]);
  P(rana, "تصميم سيرة ذاتية + لينكدإن", 80, 0, 4, "active", 2, []);
  P(ahmad, "تطبيق موبايل بسيط", 900, 0, 5, "active", 18, [[200, 0, 6]]);
  P(mohammad, "فيديو موشن قصير", 250, 0, 6, "active", -1, [[100, 0, 6]]);

  const pitches = [
    { org: "مطعم بيت ستي", idea: "منيو رقمي بكود QR + صفحة انستغرام", contact: "المدير: أبو خالد", cost: 60, ask_price: 400, their_offer: 300, final_price: null, status: "negotiating", follow_up: inDays(3), note: "طلبوا تخفيض، ممكن أنزل لـ 350" },
    { org: "حضانة براعم", idea: "موقع تعريفي + نظام تسجيل أطفال", contact: "", cost: 120, ask_price: 900, their_offer: null, final_price: null, status: "sent", follow_up: inDays(5), note: "" },
    { org: "محل ورد ليلك", idea: "متجر إلكتروني صغير", contact: "", cost: 150, ask_price: 1200, their_offer: null, final_price: null, status: "idea", follow_up: null, note: "أعرض عليهم بعد العيد" },
    { org: "مركز لغات المستقبل", idea: "إعلانات ممولة لمدة شهرين", contact: "", cost: 0, ask_price: 500, their_offer: 350, final_price: null, status: "rejected", follow_up: null, note: "الميزانية ما بتكفي" },
  ].map((p) => ({ id: uid(), project_id: null, created_at: now.toISOString(), ...p }));

  return { clients, projects, payments, pitches };
}
