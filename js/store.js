// طبقة البيانات: Supabase لما يكون مضبوط، أو تخزين محلي (وضع التجربة)
const TABLES = ["clients", "projects", "payments", "pitches"];
const LOCAL_KEY = "shughli-demo-v1";
const CACHE_KEY = "shughli-cloud-cache-v1";
const V3 = ["saved_replies", "attachments"];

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
    // تحديث ٣: ردود جاهزة ومرفقات
    const [r1, r2] = await Promise.all(V3.map((t) => c.from(t).select("*").order("created_at", { ascending: false })));
    out.v3 = !r1.error && !r2.error;
    out.saved_replies = r1.data || [];
    out.attachments = r2.data || [];
    // تحديث ٤: قائمة المهام
    const r3 = await c.from("tasks").select("*").order("created_at", { ascending: true });
    out.v4 = !r3.error;
    out.tasks = r3.data || [];
    const r4 = await c.from("expenses").select("*").order("spent_at", { ascending: false });
    out.v4 = out.v4 && !r4.error;
    out.expenses = r4.data || [];
    try { localStorage.setItem(CACHE_KEY, JSON.stringify(out)); } catch {}
    return out;
  },
  cached() {
    try { return JSON.parse(localStorage.getItem(CACHE_KEY)); } catch { return null; }
  },
  async userId() {
    const c = await client();
    const { data } = await c.auth.getSession();
    return data.session?.user?.id;
  },
  async upload(projectId, file) {
    const c = await client();
    const uid = await this.userId();
    const ext = (file.name.match(/\.([A-Za-z0-9]{1,8})$/) || [, "bin"])[1].toLowerCase();
    const path = `${uid}/${projectId}/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await c.storage.from("files").upload(path, file, { contentType: file.type || undefined, upsert: false });
    if (error) throw error;
    return path;
  },
  async fileUrl(row) {
    const c = await client();
    const { data, error } = await c.storage.from("files").createSignedUrl(row.path, 600, { download: row.name });
    if (error) throw error;
    return data.signedUrl;
  },
  async removeFile(row) {
    const c = await client();
    await c.storage.from("files").remove([row.path]);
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
    d.v3 = true;
    if (!d.saved_replies) { d.saved_replies = demoReplies(); writeLocal(d); }
    d.attachments ||= [];
    d.v4 = true;
    if (!d.tasks) { d.tasks = demoTasks(); writeLocal(d); }
    if (!d.expenses) { const t = new Date(), m = (n) => new Date(t.getFullYear(), t.getMonth() - n, 3).toISOString().slice(0, 10); d.expenses = [{ id: uid(), title: "اشتراك Canva Pro", amount: 45, spent_at: m(5), recurring: true, created_at: t.toISOString() }, { id: uid(), title: "حبر وورق طباعة", amount: 60, spent_at: m(0), recurring: false, created_at: t.toISOString() }]; writeLocal(d); }
    try { d.settings = JSON.parse(localStorage.getItem(LOCAL_KEY + "-settings")) || { monthly_goal: 1500, hourly_rate: 40, display_name: "مروش · ServUp", bio: "أبحاث، تصميم، وحلول رقمية بلمسة مرتبة وتسليم على الوقت.", portfolio_on: true, requests_on: true }; } catch { d.settings = {}; }
    return d;
  },
  async saveSettings(patch) {
    let cur = {};
    try { cur = JSON.parse(localStorage.getItem(LOCAL_KEY + "-settings")) || {}; } catch {}
    const n = { ...cur, ...patch };
    localStorage.setItem(LOCAL_KEY + "-settings", JSON.stringify(n));
    return n;
  },
  cached() { return null; },
  async upload(projectId, file) {
    if (file.size > 1.5e6) throw new Error("بوضع التجربة الملف لازم يكون أصغر من 1.5MB");
    return await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file); });
  },
  async fileUrl(row) { return row.path; },
  async removeFile() {},
  async insert(table, row) {
    const d = readLocal() || { clients: [], projects: [], payments: [], pitches: [] };
    d[table] ||= [];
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
      d.attachments = (d.attachments || []).filter((p) => p.project_id !== id);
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

function demoTasks() {
  const now = Date.now(), iso = (h) => new Date(now - h * 3600e3).toISOString();
  const day = (h) => iso(h).slice(0, 10);
  return [
    { id: uid(), title: "أبعت التعديلات لسارة", day: day(0), done_at: null, created_at: iso(2) },
    { id: uid(), title: "أتابع مع مطعم بيت ستي", day: day(0), done_at: null, created_at: iso(1) },
    { id: uid(), title: "أخلص الفصل التالت", day: day(24), done_at: null, created_at: iso(26) },
    { id: uid(), title: "أصمم بوست الخصم", day: day(24), done_at: iso(22), created_at: iso(27) },
    { id: uid(), title: "أرد على رسائل الواتساب", day: day(48), done_at: iso(46), created_at: iso(50) },
  ];
}
export function demoReplies() {
  const now = new Date().toISOString();
  return DEFAULT_REPLIES.map(([title, body]) => ({ id: uid(), title, body, created_at: now }));
}
export const DEFAULT_REPLIES = [
  ["ترحيب وأسعار", "أهلين وسهلين 🌷\nشكراً لتواصلك مع ServUp.\nممكن تحكيلي شو المطلوب بالضبط، وقديش عدد الصفحات/الحجم، وإيمتى بدك ياه؟ عشان أعطيك سعر دقيق."],
  ["تأكيد استلام الطلب", "تمام، وصلني الطلب ✅\nالسعر: ___\nموعد التسليم: ___\nبنبلّش بعد دفع العربون (50%). شكراً لثقتك 🙏"],
  ["طلب عربون", "مرحبا 🌷 عشان أحجزلك وقت وأبلّش بالشغل، بترجاك تحوّل العربون (50%) وتبعتلي صورة الحوالة. يسلمو!"],
  ["تسليم الشغل", "يعطيك العافية 🌷\nهاد الشغل جاهز ومرفق هون. راجعه وإذا في أي تعديل بسيط احكيلي.\nوإذا عجبك، بتفرق معي كتير لو تكتبلي رأيك بكلمتين 💙"],
  ["متابعة عرض", "مرحبا، حبيت أتابع معكم بخصوص العرض اللي بعتتلكم. إذا في أي سؤال أو بدكم نعدّل إشي، أنا جاهزة 🙏"],
];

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
      minutes: status === "done" ? Math.round(price / 40) * 60 : 0,
      in_portfolio: status === "done" && price >= 250,
      portfolio_desc: status === "done" && price >= 250 ? "شغل كامل من الفكرة للتسليم" : null,
      testimonial: status === "done" && price >= 250 && client.rating >= 4 ? "شغل مرتب وتسليم على الوقت، أنصح فيها جداً 👌" : null,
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

  pitches.push({ id: uid(), project_id: null, created_at: now.toISOString(), org: "هبة ناصر", idea: "بحث تخرج: تصميم استبيان وتحليله", contact: "0597 111 222", cost: null, ask_price: null, their_offer: 300, final_price: null, status: "idea", follow_up: inDays(0), note: "deadline: " + inDays(20), source: "form" });
  return { clients, projects, payments, pitches, saved_replies: demoReplies(), attachments: [] };
}
