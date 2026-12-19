import React, { useCallback, useEffect, useState } from "react";
import { api, img } from "./api.js";

const rupee = (n) => "₹" + Number(n).toLocaleString("en-IN");
const TABS = [["overview", "Overview"], ["enquiries", "Enquiries"], ["plans", "Plans"], ["gallery", "Gallery"], ["reviews", "Testimonials"]];

function Login({ onToken }) {
  const [u, setU] = useState(""); const [p, setP] = useState(""); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const go = async (e) => {
    e.preventDefault(); setBusy(true); setErr("");
    try { const { token } = await api("/api/auth/login", { method: "POST", body: { username: u, password: p } }); onToken(token); }
    catch (x) { setErr(x.message); } finally { setBusy(false); }
  };
  return (
    <main className="min-h-screen grid place-items-center px-5">
      <form onSubmit={go} className="w-full max-w-sm border border-line bg-panel p-8 grid gap-5">
        <h1 className="font-display text-4xl font-semibold text-gold">Admin sign in</h1>
        <div><label className="label" htmlFor="u">Username</label><input id="u" className="field" value={u} onChange={(e) => setU(e.target.value)} autoComplete="username" /></div>
        <div><label className="label" htmlFor="p">Password</label><input id="p" type="password" className="field" value={p} onChange={(e) => setP(e.target.value)} autoComplete="current-password" /></div>
        {err && <p className="text-red-300" role="alert">{err}</p>}
        <button className="btn-gold" disabled={busy}>{busy ? "Signing in..." : "Sign in"}</button>
        <a href="/" className="text-sm text-mute hover:text-bone text-center">Back to website</a>
      </form>
    </main>
  );
}

function Overview({ call }) {
  const [s, setS] = useState(null);
  useEffect(() => { call("/api/admin/stats").then(setS).catch(() => {}); }, [call]);
  if (!s) return <p className="text-mute">Loading...</p>;
  return (
    <div className="grid sm:grid-cols-3 gap-6">
      {[["Total enquiries", s.total], ["Not contacted yet", s.uncontacted], ["Contacted", s.contacted]].map(([l, n]) => (
        <div key={l} className="border border-line bg-panel p-6"><p className="text-mute">{l}</p><p className="font-display text-6xl text-gold mt-2">{n}</p></div>
      ))}
    </div>
  );
}

function Enquiries({ call }) {
  const [q, setQ] = useState(""); const [status, setStatus] = useState("all"); const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], total: 0, page_size: 10 }); const [msg, setMsg] = useState("");
  const load = useCallback(() => call(`/api/admin/enquiries?q=${encodeURIComponent(q)}&status=${status}&page=${page}`).then(setData).catch((e) => setMsg(e.message)), [call, q, status, page]);
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);
  const toggle = async (e) => { await call(`/api/admin/enquiries/${e.id}`, { method: "PATCH", body: { contacted: !e.contacted } }); load(); };
  const del = async (e) => { if (window.confirm(`Delete the enquiry from ${e.name}?`)) { await call(`/api/admin/enquiries/${e.id}`, { method: "DELETE" }); load(); } };
  const pages = Math.max(1, Math.ceil(data.total / data.page_size));
  return (
    <div>
      <div className="flex flex-wrap gap-3 mb-6">
        <input className="field max-w-xs" placeholder="Search name, phone, email or message" aria-label="Search enquiries" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
        <select className="field max-w-[11rem]" aria-label="Filter by status" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="all">All</option><option value="new">Not contacted</option><option value="contacted">Contacted</option>
        </select>
      </div>
      {msg && <p className="text-red-300 mb-4">{msg}</p>}
      {!data.items.length ? <p className="text-mute">No enquiries match. New ones from the website will appear here.</p> : (
        <ul className="grid gap-3">
          {data.items.map((e) => (
            <li key={e.id} className="border border-line bg-panel p-5 flex flex-wrap gap-4 justify-between">
              <div className="min-w-0">
                <p className="font-semibold">{e.name} <span className={`ml-2 text-xs px-2 py-0.5 ${e.contacted ? "bg-line text-mute" : "bg-gold text-ink"}`}>{e.contacted ? "Contacted" : "New"}</span></p>
                <p className="text-mute text-sm mt-1"><a href={`tel:${e.phone}`} className="hover:text-bone">{e.phone}</a>{e.email && <> , <a href={`mailto:${e.email}`} className="hover:text-bone">{e.email}</a></>}</p>
                {e.plan && <p className="text-sm mt-1">Interested in: {e.plan}</p>}
                {e.message && <p className="mt-2 text-bone/90 break-words">{e.message}</p>}
                <p className="text-xs text-mute mt-2">{new Date(e.created_at + "Z").toLocaleString("en-IN")}</p>
              </div>
              <div className="flex gap-2 items-start">
                <button className="btn-line !py-2" onClick={() => toggle(e)}>{e.contacted ? "Mark as new" : "Mark as contacted"}</button>
                <button className="btn-line !py-2 !border-red-400/50 text-red-300" onClick={() => del(e)}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <div className="flex items-center gap-4 mt-6 text-mute">
        <button className="btn-line !py-2" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
        <span>Page {page} of {pages}</span>
        <button className="btn-line !py-2" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</button>
      </div>
    </div>
  );
}

function PlanForm({ initial, onSave, onCancel }) {
  const [f, setF] = useState({ name: initial?.name || "", price: initial?.price ?? "", period: initial?.period || "month",
    features: (initial?.features || []).join("\n"), popular: !!initial?.popular });
  const [err, setErr] = useState("");
  const save = async (e) => {
    e.preventDefault(); setErr("");
    try { await onSave({ ...f, price: parseInt(f.price, 10), features: f.features.split("\n").map((x) => x.trim()).filter(Boolean) }); }
    catch (x) { setErr(x.message); }
  };
  return (
    <form onSubmit={save} className="border border-gold/50 bg-panel p-5 grid gap-4">
      <div className="grid sm:grid-cols-3 gap-4">
        <div><label className="label">Plan name</label><input className="field" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
        <div><label className="label">Price (₹)</label><input className="field" inputMode="numeric" value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} /></div>
        <div><label className="label">Billing period</label><input className="field" value={f.period} onChange={(e) => setF({ ...f, period: e.target.value })} /></div>
      </div>
      <div><label className="label">Features (one per line)</label><textarea rows="4" className="field" value={f.features} onChange={(e) => setF({ ...f, features: e.target.value })} /></div>
      <label className="flex items-center gap-3"><input type="checkbox" checked={f.popular} onChange={(e) => setF({ ...f, popular: e.target.checked })} />Mark as most popular</label>
      {err && <p className="text-red-300" role="alert">{err}</p>}
      <div className="flex gap-3"><button className="btn-gold !py-2">Save plan</button><button type="button" className="btn-line !py-2" onClick={onCancel}>Cancel</button></div>
    </form>
  );
}

function Plans({ call }) {
  const [items, setItems] = useState([]); const [edit, setEdit] = useState(null);
  const load = useCallback(() => call("/api/plans").then(setItems), [call]);
  useEffect(() => { load(); }, [load]);
  const save = async (data) => {
    await call(edit === "new" ? "/api/admin/plans" : `/api/admin/plans/${edit.id}`, { method: edit === "new" ? "POST" : "PUT", body: data });
    setEdit(null); load();
  };
  const del = async (p) => { if (window.confirm(`Delete the ${p.name} plan?`)) { await call(`/api/admin/plans/${p.id}`, { method: "DELETE" }); load(); } };
  return (
    <div className="grid gap-4">
      {edit ? <PlanForm initial={edit === "new" ? null : edit} onSave={save} onCancel={() => setEdit(null)} /> : <div><button className="btn-gold !py-2" onClick={() => setEdit("new")}>Add plan</button></div>}
      {items.map((p) => (
        <div key={p.id} className="border border-line bg-panel p-5 flex flex-wrap justify-between gap-4">
          <div><p className="font-semibold">{p.name} {p.popular && <span className="ml-2 text-xs bg-gold text-ink px-2 py-0.5">Most popular</span>}</p>
            <p className="text-gold font-display text-3xl">{rupee(p.price)} <span className="text-mute text-base font-body">/ {p.period}</span></p>
            <p className="text-mute text-sm mt-1">{p.features.join(", ")}</p></div>
          <div className="flex gap-2 items-start"><button className="btn-line !py-2" onClick={() => setEdit(p)}>Edit</button>
            <button className="btn-line !py-2 !border-red-400/50 text-red-300" onClick={() => del(p)}>Delete</button></div>
        </div>
      ))}
    </div>
  );
}

function Gallery({ call }) {
  const [items, setItems] = useState([]); const [caption, setCaption] = useState(""); const [url, setUrl] = useState("");
  const [file, setFile] = useState(null); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const load = useCallback(() => call("/api/gallery").then(setItems), [call]);
  useEffect(() => { load(); }, [load]);
  const add = async (e) => {
    e.preventDefault(); setErr(""); setBusy(true);
    const form = new FormData(); form.append("caption", caption); form.append("url", url); if (file) form.append("file", file);
    try { await call("/api/admin/gallery", { method: "POST", form }); setCaption(""); setUrl(""); setFile(null); e.target.reset(); load(); }
    catch (x) { setErr(x.message); } finally { setBusy(false); }
  };
  const del = async (g) => { if (window.confirm("Remove this photo from the gallery?")) { await call(`/api/admin/gallery/${g.id}`, { method: "DELETE" }); load(); } };
  return (
    <div className="grid gap-8">
      <form onSubmit={add} className="border border-line bg-panel p-5 grid gap-4 max-w-2xl">
        <div><label className="label">Upload a photo (JPG, PNG or WebP, up to 5 MB)</label><input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setFile(e.target.files[0])} className="text-mute" /></div>
        <div><label className="label">Or paste an image link</label><input className="field" placeholder="https://..." value={url} onChange={(e) => setUrl(e.target.value)} /></div>
        <div><label className="label">Caption</label><input className="field" value={caption} onChange={(e) => setCaption(e.target.value)} maxLength={120} /></div>
        {err && <p className="text-red-300" role="alert">{err}</p>}
        <div><button className="btn-gold !py-2" disabled={busy}>{busy ? "Adding..." : "Add photo"}</button></div>
      </form>
      <ul className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {items.map((g) => (
          <li key={g.id} className="border border-line bg-panel">
            <img src={img(g.url)} alt={g.caption || "Gallery photo"} className="aspect-square w-full object-cover" loading="lazy" />
            <div className="p-3 flex justify-between gap-2 items-center"><span className="text-sm text-mute truncate">{g.caption || "No caption"}</span>
              <button className="text-sm text-red-300 hover:underline" onClick={() => del(g)}>Remove</button></div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Reviews({ call }) {
  const [items, setItems] = useState([]); const [edit, setEdit] = useState(null);
  const [f, setF] = useState({ name: "", detail: "", text: "" }); const [err, setErr] = useState("");
  const load = useCallback(() => call("/api/testimonials").then(setItems), [call]);
  useEffect(() => { load(); }, [load]);
  const start = (t) => { setEdit(t); setF(t === "new" ? { name: "", detail: "", text: "" } : { name: t.name, detail: t.detail, text: t.text }); setErr(""); };
  const save = async (e) => {
    e.preventDefault(); setErr("");
    try { await call(edit === "new" ? "/api/admin/testimonials" : `/api/admin/testimonials/${edit.id}`, { method: edit === "new" ? "POST" : "PUT", body: f }); setEdit(null); load(); }
    catch (x) { setErr(x.message); }
  };
  const del = async (t) => { if (window.confirm(`Delete the review from ${t.name}?`)) { await call(`/api/admin/testimonials/${t.id}`, { method: "DELETE" }); load(); } };
  return (
    <div className="grid gap-4">
      {edit ? (
        <form onSubmit={save} className="border border-gold/50 bg-panel p-5 grid gap-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div><label className="label">Member name</label><input className="field" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
            <div><label className="label">Detail (for example, Member for 1 year)</label><input className="field" value={f.detail} onChange={(e) => setF({ ...f, detail: e.target.value })} /></div>
          </div>
          <div><label className="label">Review</label><textarea rows="3" className="field" value={f.text} onChange={(e) => setF({ ...f, text: e.target.value })} /></div>
          {err && <p className="text-red-300" role="alert">{err}</p>}
          <div className="flex gap-3"><button className="btn-gold !py-2">Save review</button><button type="button" className="btn-line !py-2" onClick={() => setEdit(null)}>Cancel</button></div>
        </form>
      ) : <div><button className="btn-gold !py-2" onClick={() => start("new")}>Add testimonial</button></div>}
      {items.map((t) => (
        <div key={t.id} className="border border-line bg-panel p-5 flex flex-wrap justify-between gap-4">
          <div className="max-w-xl"><p className="font-semibold">{t.name} <span className="text-mute font-normal">{t.detail}</span></p><p className="text-mute mt-1">“{t.text}”</p></div>
          <div className="flex gap-2 items-start"><button className="btn-line !py-2" onClick={() => start(t)}>Edit</button>
            <button className="btn-line !py-2 !border-red-400/50 text-red-300" onClick={() => del(t)}>Delete</button></div>
        </div>
      ))}
    </div>
  );
}

export default function Admin() {
  const [token, setToken] = useState(() => sessionStorage.getItem("gym_token") || "");
  const [tab, setTab] = useState("overview");
  const logout = () => { sessionStorage.removeItem("gym_token"); setToken(""); };
  const login = (t) => { sessionStorage.setItem("gym_token", t); setToken(t); };
  const call = useCallback(async (path, opts = {}) => {
    try { return await api(path, { ...opts, token }); }
    catch (e) { if (e.status === 401) logout(); throw e; }
  }, [token]);
  if (!token) return <Login onToken={login} />;
  const View = { overview: Overview, enquiries: Enquiries, plans: Plans, gallery: Gallery, reviews: Reviews }[tab];
  return (
    <div className="mx-auto max-w-5xl px-5 py-8">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
        <h1 className="font-display text-3xl font-semibold text-gold">Aurum admin</h1>
        <div className="flex gap-3"><a href="/" className="btn-line !py-2">View website</a><button className="btn-line !py-2" onClick={logout}>Sign out</button></div>
      </header>
      <nav className="flex gap-2 flex-wrap my-6" aria-label="Admin sections">
        {TABS.map(([k, l]) => <button key={k} onClick={() => setTab(k)} aria-current={tab === k} className={`px-4 py-2 text-sm ${tab === k ? "bg-gold text-ink font-semibold" : "border border-line text-mute hover:text-bone"}`}>{l}</button>)}
      </nav>
      <main><View call={call} /></main>
    </div>
  );
}
