// الصفحات العامة: معرض الأعمال وفورم الطلبات (بدون تسجيل دخول)
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const cfg = window.SHUGHLI_CONFIG || {};
const qs = new URLSearchParams(location.search);
const uid = qs.get("u");
const demo = qs.has("demo") || !cfg.SUPABASE_URL;
const DEMO_KEY = "shughli-demo-v1";

async function rpc(fn, args) {
  const r = await fetch(`${cfg.SUPABASE_URL}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: { apikey: cfg.SUPABASE_ANON_KEY, "Content-Type": "application/json" },
    body: JSON.stringify(args),
  });
  const t = await r.text();
  if (!r.ok) { let m = t; try { m = JSON.parse(t).message; } catch {} throw new Error(m); }
  return t ? JSON.parse(t) : null;
}
function demoProfile() {
  const d = JSON.parse(localStorage.getItem(DEMO_KEY) || "null") || { projects: [], clients: [] };
  const s = JSON.parse(localStorage.getItem(DEMO_KEY + "-settings") || "null") || { display_name: "مروش · ServUp", bio: "أبحاث، تصميم، وحلول رقمية.", portfolio_on: true, requests_on: true };
  const cl = (id) => d.clients.find((c) => c.id === id);
  return {
    name: s.display_name, bio: s.bio, portfolio_on: s.portfolio_on, requests_on: s.requests_on,
    cats: [...new Set(d.projects.map((p) => p.category).filter(Boolean))],
    items: d.projects.filter((p) => p.in_portfolio).map((p) => ({ title: p.title, category: p.category, desc: p.portfolio_desc, testimonial: p.testimonial, client: p.testimonial ? (cl(p.client_id)?.name || "").split(" ")[0] : null, rating: p.testimonial ? cl(p.client_id)?.rating : null, done_at: p.done_at })),
  };
}
export async function profile() {
  if (demo) return demoProfile();
  if (!uid) return null;
  return rpc("portfolio", { uid });
}
export async function submit(v) {
  if (demo) {
    const d = JSON.parse(localStorage.getItem(DEMO_KEY) || "null");
    if (!d) throw new Error("demo");
    d.pitches.unshift({ id: crypto.randomUUID(), created_at: new Date().toISOString(), org: v.name, idea: v.service + (v.details ? ": " + v.details : ""), contact: v.contact, their_offer: v.budget, follow_up: new Date().toISOString().slice(0, 10), status: "idea", source: "form", note: v.deadline ? "deadline: " + v.deadline : null, project_id: null });
    localStorage.setItem(DEMO_KEY, JSON.stringify(d));
    return true;
  }
  return rpc("submit_request", { uid, r_name: v.name, r_contact: v.contact, r_service: v.service, r_details: v.details, r_budget: v.budget, r_deadline: v.deadline });
}
export const star = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2.8l2.8 5.8 6.4.9-4.6 4.5 1.1 6.3L12 17.3l-5.7 3 1.1-6.3-4.6-4.5 6.4-.9z"/></svg>';
export const requestUrl = () => `request.html${location.search}`;
export const portfolioUrl = () => `portfolio.html${location.search}`;
export { $, esc };
