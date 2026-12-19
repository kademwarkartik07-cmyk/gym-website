import React, { useEffect, useState } from "react";
import { Activity, BadgeCheck, ChevronLeft, ChevronRight, Instagram, Mail, Menu, MapPin, MessageCircle,
  ParkingCircle, Phone, ShowerHead, Snowflake, Sunrise, X } from "lucide-react";
import { api, img } from "./api.js";
import { FACILITIES, GYM, SERVICES, TRAINERS, photo } from "./config.js";

const ICONS = { Snowflake, ShowerHead, ParkingCircle, BadgeCheck, Activity, Sunrise };
const NAV = [["About", "about"], ["Classes", "services"], ["Trainers", "trainers"], ["Plans", "plans"],
  ["Gallery", "gallery"], ["Reviews", "testimonials"], ["BMI", "bmi"], ["Contact", "contact"]];
const rupee = (n) => "₹" + Number(n).toLocaleString("en-IN");

/** Image that hides itself if the remote photo fails, so the layout never shows a broken icon. */
function Pic({ src, alt, className = "" }) {
  const [bad, setBad] = useState(false);
  if (bad) return <div className={`bg-panel ${className}`} role="img" aria-label={alt} />;
  return <img src={src} alt={alt} loading="lazy" onError={() => setBad(true)} className={className} />;
}

function Section({ id, children, className = "" }) {
  return <section id={id} className={`mx-auto max-w-6xl px-5 md:px-8 py-20 md:py-28 ${className}`}>{children}</section>;
}

function Navbar() {
  const [open, setOpen] = useState(false);
  return (
    <header className="fixed top-0 inset-x-0 z-40 bg-ink/90 backdrop-blur border-b border-line">
      <nav className="mx-auto max-w-6xl px-5 md:px-8 h-16 flex items-center justify-between" aria-label="Main">
        <a href="#top" className="font-display text-2xl font-semibold text-gold">{GYM.short}</a>
        <ul className="hidden lg:flex gap-7 text-sm text-mute">
          {NAV.map(([l, id]) => <li key={id}><a className="hover:text-bone transition-colors" href={`#${id}`}>{l}</a></li>)}
        </ul>
        <a href="#contact" className="hidden lg:inline-flex btn-line !py-2">Book a free trial</a>
        <button className="lg:hidden p-2" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open}
          onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      </nav>
      {open && (
        <ul className="lg:hidden border-t border-line bg-ink px-5 py-4 grid gap-1">
          {NAV.map(([l, id]) => (
            <li key={id}><a className="block py-3 text-bone" href={`#${id}`} onClick={() => setOpen(false)}>{l}</a></li>
          ))}
          <li><a href="#contact" className="btn-gold w-full mt-2" onClick={() => setOpen(false)}>Book a free trial</a></li>
        </ul>
      )}
    </header>
  );
}

function Hero() {
  return (
    <div id="top" className="mx-auto max-w-6xl px-5 md:px-8 pt-32 md:pt-40 pb-16 grid md:grid-cols-12 gap-12 items-end">
      <div className="md:col-span-7 hero-rise">
        <h1 className="font-display font-semibold leading-[0.95] text-[clamp(3.5rem,10vw,7.5rem)]">
          {GYM.tagline}
        </h1>
        <p className="mt-8 max-w-md text-lg text-mute leading-relaxed">{GYM.intro}</p>
        <div className="mt-10 flex flex-wrap gap-4">
          <a href="#contact" className="btn-gold">Book a free trial</a>
          <a href="#plans" className="btn-line">View plans</a>
        </div>
        <dl className="mt-16 grid grid-cols-2 gap-8 border-t border-line pt-6 max-w-lg">
          <div><dt className="text-sm text-mute">Open today</dt><dd className="mt-1">{GYM.hours[0][1]}</dd></div>
          <div><dt className="text-sm text-mute">Find us</dt><dd className="mt-1">Station Road, Nanded</dd></div>
        </dl>
      </div>
      <div className="md:col-span-5 relative hero-rise-2">
        <div className="absolute -right-3 -bottom-3 w-full h-full border border-gold/70" aria-hidden="true" />
        <Pic src={photo("photo-1534438327276-14e5300c3a48", 1000)} alt="Barbells and weight plates on the training floor"
          className="relative w-full aspect-[4/5] object-cover" />
      </div>
    </div>
  );
}

function About() {
  return (
    <Section id="about">
      <div className="grid md:grid-cols-12 gap-12">
        <div className="md:col-span-5">
          <h2 className="h2">A gym that respects your time.</h2>
          <div className="mt-10 grid grid-cols-3 gap-4">
            {GYM.stats.map(([n, l]) => (
              <div key={l}><p className="font-display text-4xl text-gold">{n}</p><p className="text-sm text-mute mt-1">{l}</p></div>
            ))}
          </div>
        </div>
        <div className="md:col-span-7">
          <p className="text-lg text-mute leading-relaxed max-w-xl">
            We keep member numbers low on purpose. You will always find a rack free, a coach within reach and a floor
            that is cleaned between batches. Whether you are lifting for the first time or returning after a long break,
            we start with where you are today.
          </p>
          <ul className="mt-10 grid sm:grid-cols-2 gap-x-8 border-t border-line">
            {FACILITIES.map(([t, ic]) => {
              const I = ICONS[ic];
              return <li key={t} className="flex items-center gap-4 py-4 border-b border-line"><I className="text-gold" size={20} aria-hidden="true" />{t}</li>;
            })}
          </ul>
        </div>
      </div>
    </Section>
  );
}

function Services() {
  return (
    <Section id="services" className="border-t border-line">
      <h2 className="h2 max-w-xl">Everything you need to train well.</h2>
      <ul className="mt-14 border-t border-line">
        {SERVICES.map(([t, d]) => (
          <li key={t} className="grid md:grid-cols-12 gap-3 md:gap-8 py-7 border-b border-line">
            <h3 className="md:col-span-5 font-display text-3xl font-semibold">{t}</h3>
            <p className="md:col-span-7 text-mute max-w-lg">{d}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Trainers() {
  return (
    <Section id="trainers" className="border-t border-line">
      <h2 className="h2">Meet your coaches.</h2>
      <div className="mt-14 grid sm:grid-cols-3 gap-8">
        {TRAINERS.map(([n, s, p]) => (
          <figure key={n}>
            <Pic src={photo(p, 700)} alt={`Portrait of ${n}`} className="w-full aspect-[3/4] object-cover grayscale hover:grayscale-0 transition-[filter] duration-500" />
            <figcaption className="mt-4"><p className="font-display text-2xl font-semibold">{n}</p><p className="text-mute">{s}</p></figcaption>
          </figure>
        ))}
      </div>
    </Section>
  );
}

function Plans({ plans, onPick }) {
  return (
    <Section id="plans" className="border-t border-line">
      <h2 className="h2 max-w-lg">Simple memberships. No joining fee.</h2>
      <div className="mt-14 grid md:grid-cols-3 gap-6 items-stretch">
        {plans.map((p) => (
          <article key={p.id} className={`p-8 flex flex-col ${p.popular ? "border border-gold bg-panel" : "border border-line"}`}>
            <div className="flex items-center justify-between">
              <h3 className="font-display text-3xl font-semibold">{p.name}</h3>
              {p.popular && <span className="text-xs text-ink bg-gold px-2.5 py-1 font-semibold">Most popular</span>}
            </div>
            <p className="mt-6"><span className="font-display text-5xl text-gold">{rupee(p.price)}</span><span className="text-mute"> / {p.period}</span></p>
            <ul className="mt-8 space-y-3 text-mute flex-1">
              {p.features.map((f) => <li key={f} className="flex gap-3"><BadgeCheck size={18} className="text-gold shrink-0 mt-0.5" aria-hidden="true" />{f}</li>)}
            </ul>
            <a href="#contact" onClick={() => onPick(p.name)} className={`mt-10 ${p.popular ? "btn-gold" : "btn-line"}`}>Choose {p.name}</a>
          </article>
        ))}
      </div>
    </Section>
  );
}

function Gallery({ items }) {
  const [sel, setSel] = useState(null);
  useEffect(() => {
    if (sel === null) return;
    const k = (e) => {
      if (e.key === "Escape") setSel(null);
      if (e.key === "ArrowRight") setSel((s) => (s + 1) % items.length);
      if (e.key === "ArrowLeft") setSel((s) => (s - 1 + items.length) % items.length);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [sel, items.length]);
  return (
    <Section id="gallery" className="border-t border-line">
      <h2 className="h2">Inside the studio.</h2>
      <div className="mt-14 columns-2 md:columns-3 gap-4">
        {items.map((g, i) => (
          <button key={g.id} onClick={() => setSel(i)} className="block w-full mb-4 break-inside-avoid overflow-hidden group" aria-label={`Open photo: ${g.caption || "gym photo"}`}>
            <Pic src={img(g.url)} alt={g.caption || "Gym photo"} className="w-full object-cover group-hover:scale-[1.03] transition-transform duration-500 min-h-32" />
          </button>
        ))}
      </div>
      {sel !== null && items[sel] && (
        <div className="fixed inset-0 z-50 bg-ink/95 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Photo viewer" onClick={() => setSel(null)}>
          <button className="absolute top-5 right-5 p-2" aria-label="Close photo" onClick={() => setSel(null)}><X /></button>
          <button className="absolute left-3 md:left-8 p-2" aria-label="Previous photo" onClick={(e) => { e.stopPropagation(); setSel((sel - 1 + items.length) % items.length); }}><ChevronLeft size={32} /></button>
          <figure onClick={(e) => e.stopPropagation()} className="max-w-4xl">
            <img src={img(items[sel].url)} alt={items[sel].caption || "Gym photo"} className="max-h-[80vh] w-auto mx-auto" />
            {items[sel].caption && <figcaption className="text-center text-mute mt-3">{items[sel].caption}</figcaption>}
          </figure>
          <button className="absolute right-3 md:right-8 p-2" aria-label="Next photo" onClick={(e) => { e.stopPropagation(); setSel((sel + 1) % items.length); }}><ChevronRight size={32} /></button>
        </div>
      )}
    </Section>
  );
}

function Testimonials({ items }) {
  const [i, setI] = useState(0);
  if (!items.length) return null;
  const t = items[i % items.length];
  return (
    <Section id="testimonials" className="border-t border-line">
      <h2 className="h2">What members say.</h2>
      <figure className="mt-14 max-w-3xl" aria-live="polite">
        <blockquote className="font-display text-3xl md:text-4xl leading-snug">“{t.text}”</blockquote>
        <figcaption className="mt-8 text-mute"><span className="text-bone">{t.name}</span>{t.detail && `, ${t.detail.toLowerCase()}`}</figcaption>
      </figure>
      <div className="mt-8 flex gap-3">
        <button className="btn-line !px-3" aria-label="Previous review" onClick={() => setI((i - 1 + items.length) % items.length)}><ChevronLeft size={20} /></button>
        <button className="btn-line !px-3" aria-label="Next review" onClick={() => setI((i + 1) % items.length)}><ChevronRight size={20} /></button>
      </div>
    </Section>
  );
}

function Bmi() {
  const [w, setW] = useState(""); const [h, setH] = useState(""); const [res, setRes] = useState(null);
  const calc = (e) => {
    e.preventDefault();
    const kg = parseFloat(w), m = parseFloat(h) / 100;
    if (!(kg > 20 && kg < 300 && m > 1 && m < 2.5)) return setRes({ error: "Enter weight in kg (20 to 300) and height in cm (100 to 250)." });
    const v = kg / (m * m);
    const cat = v < 18.5 ? "Underweight" : v < 25 ? "Healthy range" : v < 30 ? "Overweight" : "Obesity range";
    setRes({ v: v.toFixed(1), cat });
  };
  return (
    <Section id="bmi" className="border-t border-line">
      <div className="grid md:grid-cols-12 gap-12">
        <div className="md:col-span-5">
          <h2 className="h2">Check your BMI.</h2>
          <p className="mt-6 text-mute max-w-sm">A quick starting point. It does not measure muscle or body fat, so treat it as a rough guide.</p>
        </div>
        <form onSubmit={calc} className="md:col-span-7 max-w-lg" noValidate>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label" htmlFor="w">Weight (kg)</label><input id="w" className="field" inputMode="decimal" value={w} onChange={(e) => setW(e.target.value)} placeholder="70" /></div>
            <div><label className="label" htmlFor="h">Height (cm)</label><input id="h" className="field" inputMode="decimal" value={h} onChange={(e) => setH(e.target.value)} placeholder="172" /></div>
          </div>
          <button className="btn-gold mt-6">Calculate BMI</button>
          <div aria-live="polite" className="mt-8">
            {res?.error && <p className="text-red-400">{res.error}</p>}
            {res?.v && (
              <div className="border-l-2 border-gold pl-5">
                <p className="font-display text-5xl text-gold">{res.v}</p>
                <p className="text-lg mt-1">{res.cat}</p>
                <p className="text-mute mt-2 max-w-sm">Book a free trial and a coach can build a plan around your goal.</p>
              </div>
            )}
          </div>
        </form>
      </div>
    </Section>
  );
}

function Contact({ plans, plan, setPlan }) {
  const empty = { name: "", phone: "", email: "", message: "", website: "" };
  const [f, setF] = useState(empty);
  const [err, setErr] = useState({});
  const [state, setState] = useState({ busy: false, ok: false, error: "" });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (f.name.trim().length < 2) er.name = "Enter your name.";
    if (!/^[+\d][\d\s-]{6,18}$/.test(f.phone.trim())) er.phone = "Enter a valid phone number.";
    if (f.email && !/^\S+@\S+\.\S+$/.test(f.email)) er.email = "Enter a valid email or leave it empty.";
    setErr(er);
    if (Object.keys(er).length) return;
    setState({ busy: true, ok: false, error: "" });
    try {
      await api("/api/enquiries", { method: "POST", body: { ...f, email: f.email || null, plan: plan || null } });
      setState({ busy: false, ok: true, error: "" }); setF(empty);
    } catch (x) { setState({ busy: false, ok: false, error: x.message }); }
  };
  const E = ({ k }) => err[k] ? <p className="text-red-400 text-sm mt-1" role="alert">{err[k]}</p> : null;

  return (
    <Section id="contact" className="border-t border-line">
      <div className="grid md:grid-cols-12 gap-12">
        <div className="md:col-span-5">
          <h2 className="h2">Book a free trial.</h2>
          <ul className="mt-8 space-y-4 text-mute">
            <li className="flex gap-3"><MapPin className="text-gold shrink-0" size={20} aria-hidden="true" />{GYM.address}</li>
            <li className="flex gap-3"><Phone className="text-gold shrink-0" size={20} aria-hidden="true" /><a href={`tel:${GYM.phone.replace(/\s/g, "")}`} className="hover:text-bone">{GYM.phone}</a></li>
            <li className="flex gap-3"><Mail className="text-gold shrink-0" size={20} aria-hidden="true" /><a href={`mailto:${GYM.email}`} className="hover:text-bone">{GYM.email}</a></li>
          </ul>
          <dl className="mt-8 border-t border-line">
            {GYM.hours.map(([d, t]) => <div key={d} className="flex justify-between py-3 border-b border-line"><dt className="text-mute">{d}</dt><dd>{t}</dd></div>)}
          </dl>
          <iframe title="Map showing the gym location" loading="lazy" className="mt-8 w-full h-56 border border-line grayscale"
            src={`https://www.google.com/maps?q=${encodeURIComponent(GYM.address)}&output=embed`} />
        </div>
        <form onSubmit={submit} noValidate className="md:col-span-7 grid gap-5 content-start">
          <div className="grid sm:grid-cols-2 gap-5">
            <div><label className="label" htmlFor="name">Name</label><input id="name" className="field" value={f.name} onChange={set("name")} autoComplete="name" /><E k="name" /></div>
            <div><label className="label" htmlFor="phone">Phone</label><input id="phone" className="field" value={f.phone} onChange={set("phone")} autoComplete="tel" inputMode="tel" /><E k="phone" /></div>
          </div>
          <div className="grid sm:grid-cols-2 gap-5">
            <div><label className="label" htmlFor="email">Email (optional)</label><input id="email" className="field" value={f.email} onChange={set("email")} autoComplete="email" /><E k="email" /></div>
            <div><label className="label" htmlFor="plan">Plan you are considering</label>
              <select id="plan" className="field" value={plan} onChange={(e) => setPlan(e.target.value)}>
                <option value="">Not sure yet</option>
                {plans.map((p) => <option key={p.id} value={p.name}>{p.name}</option>)}
              </select></div>
          </div>
          <div><label className="label" htmlFor="message">Message (optional)</label><textarea id="message" rows="4" className="field" value={f.message} onChange={set("message")} maxLength={1000} /></div>
          <input type="text" name="website" value={f.website} onChange={set("website")} tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
          <div><button className="btn-gold" disabled={state.busy}>{state.busy ? "Sending..." : "Send enquiry"}</button></div>
          <div aria-live="polite">
            {state.ok && <p className="border-l-2 border-gold pl-4 text-bone">Thanks. We have your details and will call you within one working day.</p>}
            {state.error && <p className="border-l-2 border-red-400 pl-4 text-red-300" role="alert">{state.error}</p>}
          </div>
        </form>
      </div>
    </Section>
  );
}

export default function Home() {
  const [plans, setPlans] = useState([]); const [gallery, setGallery] = useState([]);
  const [reviews, setReviews] = useState([]); const [plan, setPlan] = useState(""); const [loadErr, setLoadErr] = useState(false);
  useEffect(() => {
    Promise.all([api("/api/plans"), api("/api/gallery"), api("/api/testimonials")])
      .then(([p, g, t]) => { setPlans(p); setGallery(g); setReviews(t); })
      .catch(() => setLoadErr(true));
  }, []);
  return (
    <>
      <a href="#about" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 bg-gold text-ink px-4 py-2">Skip to content</a>
      <Navbar />
      <main>
        <Hero />
        {loadErr && <p className="mx-auto max-w-6xl px-5 md:px-8 text-red-300" role="alert">Plans, photos and reviews could not be loaded. Make sure the backend is running.</p>}
        <About /><Services /><Trainers />
        <Plans plans={plans} onPick={setPlan} />
        <Gallery items={gallery} />
        <Testimonials items={reviews} />
        <Bmi />
        <Contact plans={plans} plan={plan} setPlan={setPlan} />
      </main>
      <footer className="border-t border-line">
        <div className="mx-auto max-w-6xl px-5 md:px-8 py-10 flex flex-wrap gap-6 justify-between text-sm text-mute">
          <p>© {new Date().getFullYear()} {GYM.name}</p>
          <a href={GYM.instagram} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-bone"><Instagram size={16} />Instagram</a>
        </div>
      </footer>
      <a href={`https://wa.me/${GYM.whatsapp}?text=${encodeURIComponent("Hi, I'd like to know more about a membership.")}`} target="_blank" rel="noreferrer"
        aria-label="Chat on WhatsApp" className="fixed bottom-5 right-5 z-40 bg-gold text-ink p-4 rounded-full shadow-lg hover:bg-goldsoft transition-colors"><MessageCircle /></a>
    </>
  );
}
