import React, { useEffect, useMemo, useState } from "react";
import { initializeApp } from "firebase/app";
import {
  createUserWithEmailAndPassword,
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  getFirestore,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import {
  ArrowRight,
  Baby,
  BellRing,
  Calculator,
  Car,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  Eye,
  EyeOff,
  FileText,
  Headphones,
  HeartPulse,
  Home,
  LayoutDashboard,
  LockKeyhole,
  LogIn,
  LogOut,
  Mail,
  MapPin,
  Menu,
  Pencil,
  Phone,
  Plane,
  Plus,
  Save,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
  Umbrella,
  X,
} from "lucide-react";

/*
  FULL FIREBASE VERSION — NO ./firebase FILE NEEDED

  Install:
  npm install firebase lucide-react

  Required .env file in your project root:
  VITE_FIREBASE_API_KEY=your_api_key
  VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
  VITE_FIREBASE_PROJECT_ID=your_project_id
  VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
  VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
  VITE_FIREBASE_APP_ID=your_app_id

  Restart server after creating .env:
  npm run dev

  Firebase Console setup:
  1. Authentication -> Sign-in method -> Enable Email/Password
  2. Authentication -> Users -> Add admin@beemadukaan.com
  3. Firestore Database -> Create database
*/

const ADMIN_EMAIL = "admin@beemadukaan.com";

// Firebase config is added directly here so the app does not depend on .env loading.
// These Firebase web config values are public identifiers, not your Firebase password.
const firebaseConfig = {
  apiKey: "AIzaSyAoCbLms1MspcGLQDkIDQE4deWvygD5PBM",
  authDomain: "beema-dokaan.firebaseapp.com",
  projectId: "beema-dokaan",
  storageBucket: "beema-dokaan.firebasestorage.app",
  messagingSenderId: "578999260359",
  appId: "1:578999260359:web:8aa8e1296bc22d216ddae2",
};

const firebaseReady = true;
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const defaultContent = {
  brand: "Beema Dokaan",
  tagline: "Insurance Marketplace for Nepalis",
  heroTitle: "Find the right insurance policy with confidence.",
  heroText:
    "Compare policies, request expert consultation, manage premium reminders, and receive claim support from one modern digital insurance platform.",
  phone: "+977 980-2379831",
  email: "info@beemadukaan.com",
  address: "Kathmandu, Nepal",
  aboutTitle: "A digital insurance experience built for trust.",
  aboutText:
    "Beema Dokaan helps customers understand insurance, compare benefits, request expert help, and manage policy activities from a clean digital interface.",
};

const defaultPolicies = [
  {
    title: "Child Future Policy",
    category: "Child Insurance",
    premium: "From NPR 410/year",
    cover: "Future education + family protection",
    icon: "Baby",
    image: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=1400&q=80",
    description:
      "Secure your child’s future with a savings-focused policy designed for education planning, protection, and long-term financial confidence.",
    benefits: ["Education planning", "Family protection", "Flexible payment", "Maturity benefit"],
    featured: true,
  },
  {
    title: "Endowment Policy",
    category: "Savings + Protection",
    premium: "From NPR 500/year",
    cover: "Life cover with maturity value",
    icon: "Umbrella",
    image: "https://images.unsplash.com/photo-1554224155-1696413565d3?auto=format&fit=crop&w=1400&q=80",
    description: "A balanced plan that combines life insurance protection with disciplined long-term savings and maturity benefits.",
    benefits: ["Life coverage", "Savings benefit", "Bonus possibility", "Maturity return"],
    featured: true,
  },
  {
    title: "Health Insurance",
    category: "Medical Coverage",
    premium: "From NPR 405/month",
    cover: "Hospital and emergency support",
    icon: "HeartPulse",
    image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1400&q=80",
    description: "Protect yourself and your family from medical emergencies with clear health coverage options and support.",
    benefits: ["Medical support", "Emergency coverage", "Family plans", "Claim guidance"],
    featured: true,
  },
  {
    title: "Whole Life Policy",
    category: "Life Insurance",
    premium: "From NPR 410/year",
    cover: "Lifetime financial protection",
    icon: "ShieldCheck",
    image: "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=1400&q=80",
    description: "Long-term life protection designed to financially support your family and loved ones throughout life.",
    benefits: ["Lifetime coverage", "Family security", "Death benefit", "Long-term value"],
    featured: false,
  },
  {
    title: "Vehicle Insurance",
    category: "Motor Insurance",
    premium: "Custom quote",
    cover: "Bike, car and commercial vehicle",
    icon: "Car",
    image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1400&q=80",
    description: "Get vehicle protection, renewal reminders, and claim assistance for private and commercial vehicles.",
    benefits: ["Accident support", "Renewal reminder", "Third-party support", "Fast process"],
    featured: false,
  },
  {
    title: "Travel Insurance",
    category: "Travel Safety",
    premium: "From NPR 500/trip",
    cover: "Emergency and travel assistance",
    icon: "Plane",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=80",
    description: "Travel confidently with emergency assistance, medical support, and guidance for domestic or international trips.",
    benefits: ["Trip emergency", "Medical support", "Delay coverage", "Document help"],
    featured: false,
  },
];

const iconMap = { ShieldCheck, HeartPulse, Baby, Umbrella, Car, Home, Plane };

function cls(...classes) {
  return classes.filter(Boolean).join(" ");
}

function makeDefaultPolicies() {
  return defaultPolicies.map((policy, index) => ({ id: `default-${index}`, ...policy }));
}

function searchableText(policy) {
  return `${policy.title || ""} ${policy.category || ""} ${policy.premium || ""} ${policy.cover || ""} ${policy.description || ""} ${(policy.benefits || []).join(" ")}`.toLowerCase();
}

function filterPolicies(policies, searchText, category = "All") {
  const term = String(searchText || "").trim().toLowerCase();
  return policies.filter((policy) => {
    const matchesSearch = !term || searchableText(policy).includes(term);
    const matchesCategory = category === "All" || policy.category === category;
    return matchesSearch && matchesCategory;
  });
}

function normalizePolicy(policy) {
  return {
    ...policy,
    benefits: typeof policy.benefits === "string" ? policy.benefits.split(",").map((x) => x.trim()).filter(Boolean) : policy.benefits || [],
    featured: Boolean(policy.featured),
  };
}

function runSelfTests() {
  console.assert(Array.isArray(defaultPolicies), "Policies must be an array");
  console.assert(defaultPolicies.length >= 6, "At least six default policies should exist");
  console.assert(filterPolicies(defaultPolicies, "child").some((p) => p.title.includes("Child")), "Search test failed: child policy missing");
  console.assert(filterPolicies(defaultPolicies, "medical").some((p) => p.title.includes("Health")), "Search test failed: medical/health policy missing");
  console.assert(filterPolicies(defaultPolicies, "vehicle").some((p) => p.title.includes("Vehicle")), "Search test failed: vehicle policy missing");
  console.assert(filterPolicies(defaultPolicies, "", "Child Insurance").length === 1, "Category filter test failed");
  console.assert(normalizePolicy({ benefits: "A, B" }).benefits.length === 2, "Benefits normalization failed");
  console.assert(typeof firebaseReady === "boolean", "Firebase readiness flag must be boolean");
  console.assert(typeof ADMIN_EMAIL === "string" && ADMIN_EMAIL.includes("@"), "Admin email must be valid text");
}

if (typeof window !== "undefined" && !window.__BEEMA_DOKAAN_TESTED__) {
  window.__BEEMA_DOKAAN_TESTED__ = true;
  runSelfTests();
}

function Button({ children, variant = "primary", className = "", ...props }) {
  const styles = {
    primary: "bg-gradient-to-r from-emerald-600 to-cyan-600 text-white shadow-lg shadow-emerald-600/20 hover:from-emerald-700 hover:to-cyan-700",
    dark: "bg-slate-950 text-white hover:bg-emerald-600",
    outline: "border border-slate-300 bg-white text-slate-800 hover:border-emerald-500 hover:text-emerald-700",
    light: "bg-white text-slate-950 hover:bg-emerald-50",
    ghost: "bg-transparent text-slate-700 hover:bg-slate-100",
    danger: "bg-red-600 text-white hover:bg-red-700",
  };

  return (
    <button
      className={cls("inline-flex items-center justify-center rounded-full px-5 py-3 text-sm font-black transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-60", styles[variant], className)}
      {...props}
    >
      {children}
    </button>
  );
}

function Modal({ title, children, onClose, wide = false }) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/70 px-4 py-6 backdrop-blur-sm">
      <div className={cls("max-h-[92vh] w-full overflow-y-auto rounded-[2rem] bg-white p-6 shadow-2xl", wide ? "max-w-5xl" : "max-w-lg")}>
        <div className="mb-5 flex items-center justify-between gap-4">
          <h3 className="text-2xl font-black text-slate-950">{title}</h3>
          <button onClick={onClose} className="rounded-full bg-slate-100 p-2 text-slate-700 hover:bg-slate-200">
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function FirebaseSetupScreen() {
  return (
    <main className="min-h-screen bg-slate-950 px-4 py-10 text-white">
      <div className="mx-auto max-w-4xl rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-2xl sm:p-10">
        <div className="mb-6 inline-flex rounded-2xl bg-red-500/20 p-3 text-red-200">
          <Settings className="h-8 w-8" />
        </div>
        <h1 className="text-3xl font-black sm:text-5xl">Firebase config required</h1>
        <p className="mt-4 leading-8 text-slate-300">
          This is the full Firebase version. It will not run in demo/localStorage mode. Create a <b>.env</b> file in your project root and restart the server.
        </p>
        <pre className="mt-6 overflow-x-auto rounded-2xl bg-black/40 p-5 text-sm leading-7 text-emerald-200">
{`VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id`}
        </pre>
        <div className="mt-6 rounded-2xl bg-white/10 p-5 text-slate-200">
          <p className="font-black text-white">After adding .env:</p>
          <p className="mt-2">1. Stop server with Ctrl + C</p>
          <p>2. Run: npm run dev</p>
          <p>3. Enable Firebase Authentication Email/Password and Firestore Database</p>
        </div>
      </div>
    </main>
  );
}

function Header({ page, setPage, user, onAuth, onLogout, content, onSearch }) {
  const [open, setOpen] = useState(false);
  const isAdmin = user?.email === ADMIN_EMAIL;
  const links = [["home", "Home"], ["policies", "Policies"], ["claims", "Claims"], ["about", "About"], ["contact", "Contact"]];

  const go = (target) => {
    setPage(target);
    setOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/70 bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <button onClick={() => go("home")} className="flex items-center gap-3 text-left">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-emerald-500 via-cyan-500 to-blue-700 shadow-xl shadow-emerald-500/20">
            <ShieldCheck className="h-7 w-7 text-white" />
          </div>
          <div>
            <p className="text-xl font-black tracking-tight text-slate-950">{content.brand}</p>
            <p className="text-xs font-bold text-emerald-600">{content.tagline}</p>
          </div>
        </button>

        <nav className="hidden items-center rounded-full border border-slate-200 bg-white p-1 shadow-sm lg:flex">
          {links.map(([target, label]) => (
            <button key={target} onClick={() => go(target)} className={cls("rounded-full px-4 py-2 text-sm font-black transition", page === target ? "bg-slate-950 text-white" : "text-slate-600 hover:bg-emerald-50 hover:text-emerald-700")}>{label}</button>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Button variant="outline" onClick={onSearch}><Search className="mr-2 h-4 w-4" /> Search</Button>
          {user ? (
            <>
              <Button variant="outline" onClick={() => go(isAdmin ? "admin" : "dashboard")}>
                {isAdmin ? <Settings className="mr-2 h-4 w-4" /> : <LayoutDashboard className="mr-2 h-4 w-4" />}{isAdmin ? "Admin" : "Dashboard"}
              </Button>
              <Button variant="dark" onClick={onLogout}><LogOut className="mr-2 h-4 w-4" /> Logout</Button>
            </>
          ) : (
            <>
              <Button variant="ghost" onClick={onAuth}>Sign in</Button>
              <Button variant="dark" onClick={onAuth}>Create Account</Button>
            </>
          )}
        </div>

        <button onClick={() => setOpen(!open)} className="rounded-xl border border-slate-200 bg-white p-2 lg:hidden">{open ? <X /> : <Menu />}</button>
      </div>

      {open && (
        <div className="border-t border-slate-100 bg-white px-4 py-4 shadow-xl lg:hidden">
          <div className="mx-auto grid max-w-7xl gap-2">
            {links.map(([target, label]) => <button key={target} onClick={() => go(target)} className="rounded-xl px-4 py-3 text-left text-sm font-black text-slate-700 hover:bg-emerald-50">{label}</button>)}
            <button onClick={onSearch} className="rounded-xl px-4 py-3 text-left text-sm font-black text-slate-700 hover:bg-emerald-50">Search Website</button>
            {user ? (
              <>
                <button onClick={() => go(isAdmin ? "admin" : "dashboard")} className="rounded-xl px-4 py-3 text-left text-sm font-black text-emerald-700 hover:bg-emerald-50">{isAdmin ? "Admin Panel" : "Dashboard"}</button>
                <Button variant="dark" onClick={onLogout} className="mt-2">Logout</Button>
              </>
            ) : <Button variant="dark" onClick={onAuth} className="mt-2">Sign in / Sign up</Button>}
          </div>
        </div>
      )}
    </header>
  );
}

function AuthModal({ onClose, notify }) {
  const [mode, setMode] = useState("signin");
  const [show, setShow] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.email || !form.password || (mode === "signup" && !form.name)) {
      setError("Please fill all required fields.");
      return;
    }
    try {
      setLoading(true);
      if (mode === "signin") {
        await signInWithEmailAndPassword(auth, form.email, form.password);
        notify("Signed in successfully.");
      } else {
        await createUserWithEmailAndPassword(auth, form.email, form.password);
        notify("Account created successfully.");
      }
      onClose();
    } catch (err) {
      setError(String(err.message || err).replace("Firebase: ", ""));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal title="Access your account" onClose={onClose}>
      <div className="mb-5 grid grid-cols-2 rounded-2xl bg-slate-100 p-1">
        <button type="button" onClick={() => setMode("signin")} className={cls("rounded-xl px-4 py-3 text-sm font-black", mode === "signin" ? "bg-white shadow" : "text-slate-500")}>Sign in</button>
        <button type="button" onClick={() => setMode("signup")} className={cls("rounded-xl px-4 py-3 text-sm font-black", mode === "signup" ? "bg-white shadow" : "text-slate-500")}>Sign up</button>
      </div>
      <form onSubmit={submit} className="space-y-4">
        {error && <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700">{error}</div>}
        {mode === "signup" && <label className="block"><span className="text-sm font-black text-slate-700">Full name</span><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500" placeholder="Enter your name" /></label>}
        <label className="block"><span className="text-sm font-black text-slate-700">Email address</span><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500" placeholder="name@example.com" /></label>
        <label className="block"><span className="text-sm font-black text-slate-700">Password</span><div className="relative mt-2"><input type={show ? "text" : "password"} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full rounded-2xl border border-slate-200 px-4 py-3 pr-12 outline-none focus:border-emerald-500" placeholder="Enter password" /><button type="button" onClick={() => setShow(!show)} className="absolute right-4 top-3.5 text-slate-500">{show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}</button></div></label>
        <Button disabled={loading} className="w-full py-4"><LogIn className="mr-2 h-4 w-4" /> {loading ? "Please wait..." : mode === "signin" ? "Sign in" : "Create account"}</Button>
        <div className="rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-900"><p className="font-black">Admin access</p><p className="mt-1">Create this admin user in Firebase Authentication:</p><p className="font-black">{ADMIN_EMAIL}</p></div>
      </form>
    </Modal>
  );
}

function Hero({ content, policies, onQuote, setPage }) {
  const featured = policies.find((p) => p.featured) || policies[0];
  return (
    <section className="relative overflow-hidden bg-[radial-gradient(circle_at_top_left,#ccfbf1,transparent_35%),linear-gradient(135deg,#f8fafc,#eff6ff)]">
      <div className="absolute right-[-160px] top-20 h-96 w-96 rounded-full bg-cyan-300/30 blur-3xl" />
      <div className="absolute bottom-[-140px] left-[-120px] h-96 w-96 rounded-full bg-emerald-300/40 blur-3xl" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
        <div>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-4 py-2 text-sm font-black text-emerald-700 shadow-sm"><Sparkles className="h-4 w-4" /> Professional insurance marketplace</div>
          <h1 className="text-4xl font-black leading-tight tracking-tight text-slate-950 sm:text-5xl lg:text-7xl">{content.heroTitle}</h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">{content.heroText}</p>
          <div className="mt-8 flex flex-col gap-4 sm:flex-row"><Button onClick={() => setPage("policies")} className="px-7 py-4 text-base">Explore Policies <ArrowRight className="ml-2 h-5 w-5" /></Button><Button variant="outline" onClick={() => onQuote(null)} className="px-7 py-4 text-base">Request Consultation</Button></div>
          <div className="mt-10 grid max-w-xl grid-cols-3 gap-3">{[["50+", "Plans"], ["Fast", "Quotes"], ["Claim", "Support"]].map(([a, b]) => <div key={b} className="rounded-3xl border border-white bg-white/80 p-4 shadow-sm backdrop-blur"><p className="text-2xl font-black text-slate-950">{a}</p><p className="text-xs font-bold text-slate-500">{b}</p></div>)}</div>
        </div>
        <div className="relative"><div className="overflow-hidden rounded-[2.5rem] border border-white bg-white p-3 shadow-2xl shadow-cyan-900/10"><img src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1400&q=80" alt="Insurance consultation" className="h-[380px] w-full rounded-[2rem] object-cover sm:h-[570px]" /></div><div className="absolute -left-2 top-10 rounded-3xl bg-white p-4 shadow-xl sm:-left-8"><p className="text-xs font-black uppercase text-slate-400">Featured Policy</p><p className="text-lg font-black text-emerald-600">{featured?.premium || "Best quote"}</p></div><div className="absolute bottom-6 left-6 right-6 rounded-3xl bg-slate-950/90 p-5 text-white shadow-xl backdrop-blur"><div className="flex items-start gap-4"><div className="rounded-2xl bg-emerald-400 p-3 text-slate-950"><Calculator className="h-6 w-6" /></div><div><p className="font-black">Smart Policy Finder</p><p className="mt-1 text-sm text-slate-300">Compare cover, premium, benefits, and request expert help.</p></div></div></div></div>
      </div>
    </section>
  );
}

function PolicyCard({ policy, onView, onQuote }) {
  const Icon = iconMap[policy.icon] || ShieldCheck;
  return (
    <article onClick={() => onView(policy)} className="group cursor-pointer overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-2xl hover:shadow-slate-200">
      <div className="relative h-56 overflow-hidden"><img src={policy.image} alt={policy.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /><div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" /><div className="absolute left-4 top-4 grid h-12 w-12 place-items-center rounded-2xl bg-white text-emerald-600 shadow-lg"><Icon className="h-6 w-6" /></div>{policy.featured && <div className="absolute right-4 top-4 rounded-full bg-emerald-500 px-3 py-1 text-xs font-black text-white">Featured</div>}<div className="absolute bottom-4 left-4 right-4 text-white"><p className="text-xs font-black uppercase tracking-widest text-emerald-200">{policy.category}</p><h3 className="mt-1 text-xl font-black">{policy.title}</h3></div></div>
      <div className="p-6"><div className="mb-4 grid gap-3 rounded-2xl bg-slate-50 p-4 sm:grid-cols-2"><div><p className="text-xs font-black text-slate-400">Premium</p><p className="text-sm font-black text-emerald-600">{policy.premium}</p></div><div><p className="text-xs font-black text-slate-400">Coverage</p><p className="text-sm font-black text-slate-900">{policy.cover}</p></div></div><p className="line-clamp-3 leading-7 text-slate-600">{policy.description}</p><div className="mt-5 flex gap-3"><Button onClick={(e) => { e.stopPropagation(); onView(policy); }} className="flex-1">Details</Button><Button variant="outline" onClick={(e) => { e.stopPropagation(); onQuote(policy); }} className="flex-1">Quote</Button></div></div>
    </article>
  );
}

function PoliciesPage({ policies, onView, onQuote }) {
  const [queryText, setQueryText] = useState("");
  const [category, setCategory] = useState("All");
  const categories = ["All", ...Array.from(new Set(policies.map((p) => p.category)))];
  const visible = filterPolicies(policies, queryText, category);
  return (
    <section className="bg-white py-16 sm:py-24"><div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"><div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end"><div className="max-w-3xl"><p className="text-sm font-black uppercase tracking-[0.2em] text-emerald-600">Policy Marketplace</p><h2 className="mt-4 text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">Compare policies clearly before buying</h2><p className="mt-5 text-lg leading-8 text-slate-600">All users can search by policy name, category, premium, coverage, description, and benefits.</p></div><div className="flex min-w-full items-center gap-3 rounded-full border border-slate-200 bg-white px-4 py-3 shadow-sm sm:min-w-[360px]"><Search className="h-5 w-5 text-slate-400" /><input value={queryText} onChange={(e) => setQueryText(e.target.value)} placeholder="Search policy, benefit, premium..." className="w-full bg-transparent text-sm outline-none" /></div></div><div className="mt-8 flex gap-3 overflow-x-auto pb-2">{categories.map((item) => <button key={item} onClick={() => setCategory(item)} className={cls("shrink-0 rounded-full border px-4 py-2 text-sm font-black transition", category === item ? "border-slate-950 bg-slate-950 text-white" : "border-slate-200 bg-white text-slate-600 hover:border-emerald-400 hover:text-emerald-700")}>{item}</button>)}</div><div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{visible.map((policy) => <PolicyCard key={policy.id} policy={policy} onView={onView} onQuote={onQuote} />)}</div>{visible.length === 0 && <div className="mt-10 rounded-[2rem] bg-slate-50 p-10 text-center"><p className="text-2xl font-black text-slate-950">No policy found</p><p className="mt-2 text-slate-600">Try searching child, health, vehicle, claim, premium, coverage, or family protection.</p></div>}</div></section>
  );
}

function SearchModal({ policies, content, onClose, setPage, onView, onQuote }) {
  const [queryText, setQueryText] = useState("");
  const searchableItems = useMemo(() => {
    const pageItems = [
      { type: "Page", title: "Home", description: "Main landing page with hero section and featured insurance policies.", action: () => setPage("home") },
      { type: "Page", title: "Policies", description: "Compare all available insurance policies with filters and details.", action: () => setPage("policies") },
      { type: "Feature", title: "Claim Support", description: "Claim process, document guidance, and support request information.", action: () => setPage("claims") },
      { type: "Feature", title: "Admin Panel", description: "Admin can edit website content and add, update, or delete policies.", action: () => setPage("admin") },
      { type: "Feature", title: "User Dashboard", description: "Customers can view active policies, premium reminders, and support tickets.", action: () => setPage("dashboard") },
      { type: "Page", title: "Contact", description: `Contact details, callback request form, phone ${content.phone}, and email ${content.email}.`, action: () => setPage("contact") },
      { type: "Feature", title: "Quote Request", description: "Customers can request an insurance quote or callback from policy cards.", action: () => onQuote(null) },
    ];
    const policyItems = policies.map((policy) => ({ type: "Policy", title: policy.title, description: searchableText(policy), image: policy.image, action: () => onView(policy) }));
    return [...pageItems, ...policyItems];
  }, [policies, content, setPage, onView, onQuote]);
  const results = searchableItems.filter((item) => !queryText.trim() || `${item.type} ${item.title} ${item.description}`.toLowerCase().includes(queryText.toLowerCase()));
  const openResult = (item) => { if (item.action) item.action(); onClose(); };
  return <Modal title="Search website features" onClose={onClose} wide><div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4"><Search className="h-5 w-5 text-slate-400" /><input autoFocus value={queryText} onChange={(e) => setQueryText(e.target.value)} className="w-full bg-transparent text-base font-semibold outline-none" placeholder="Search policies, claim support, dashboard, admin, contact, quote..." /></div><div className="mt-5 flex flex-wrap gap-2">{["child", "health", "claim", "admin", "dashboard", "quote", "contact", "premium"].map((tag) => <button key={tag} onClick={() => setQueryText(tag)} className="rounded-full bg-emerald-50 px-4 py-2 text-sm font-black text-emerald-700 hover:bg-emerald-100">{tag}</button>)}</div><div className="mt-6 grid gap-3">{results.length === 0 ? <div className="rounded-3xl bg-slate-50 p-8 text-center"><p className="text-xl font-black text-slate-950">No result found</p><p className="mt-2 text-slate-600">Try searching policy name, claim, admin, dashboard, quote, premium, or contact.</p></div> : results.map((item, index) => <button key={`${item.type}-${item.title}-${index}`} onClick={() => openResult(item)} className="flex items-center gap-4 rounded-3xl border border-slate-200 bg-white p-4 text-left transition hover:border-emerald-300 hover:bg-emerald-50/40">{item.image ? <img src={item.image} alt={item.title} className="h-16 w-16 rounded-2xl object-cover" /> : <div className="grid h-16 w-16 place-items-center rounded-2xl bg-slate-950 text-white"><Search className="h-6 w-6" /></div>}<div className="min-w-0 flex-1"><p className="text-xs font-black uppercase tracking-widest text-emerald-600">{item.type}</p><h4 className="mt-1 text-lg font-black text-slate-950">{item.title}</h4><p className="mt-1 line-clamp-2 text-sm leading-6 text-slate-600">{item.description}</p></div><ArrowRight className="h-5 w-5 shrink-0 text-slate-400" /></button>)}</div></Modal>;
}

function TrustSection() {
  const items = [
    { icon: Search, title: "Compare Before Buying", text: "Customers can review premiums, coverage, and benefits in a clean format." },
    { icon: Headphones, title: "Expert Assistance", text: "Request a consultation and get guidance before selecting a policy." },
    { icon: BellRing, title: "Premium Reminders", text: "Dashboard concept includes upcoming premium and renewal reminders." },
    { icon: ClipboardCheck, title: "Claim Support", text: "Visitors can learn about the claim process and request help easily." },
  ];
  return <section className="bg-slate-950 py-16 text-white sm:py-24"><div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"><div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center"><div><p className="text-sm font-black uppercase tracking-[0.2em] text-emerald-300">Professional Experience</p><h2 className="mt-4 text-3xl font-black tracking-tight sm:text-5xl">Designed for clients, customers, and admins.</h2><p className="mt-6 text-lg leading-8 text-slate-300">Admin updates are saved to Firebase and visible to all users on the live website.</p><div className="mt-8 overflow-hidden rounded-[2rem]"><img src="https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1200&q=80" alt="Insurance support" className="h-80 w-full object-cover" /></div></div><div className="grid gap-5 sm:grid-cols-2">{items.map((item) => { const Icon = item.icon; return <div key={item.title} className="rounded-[2rem] border border-white/10 bg-white/5 p-6 backdrop-blur transition hover:bg-white/10"><div className="mb-5 inline-flex rounded-2xl bg-emerald-400/10 p-3 text-emerald-300"><Icon className="h-7 w-7" /></div><h3 className="text-xl font-black">{item.title}</h3><p className="mt-3 leading-7 text-slate-300">{item.text}</p></div>; })}</div></div></div></section>;
}

function ClaimsPage({ onQuote }) {
  const steps = ["Submit policy information", "Upload or share required documents", "Expert reviews the case", "Receive claim guidance and follow-up"];
  return <section className="bg-gradient-to-br from-emerald-50 to-cyan-50 py-16 sm:py-24"><div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"><div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center"><div><p className="text-sm font-black uppercase tracking-[0.2em] text-emerald-600">Claim Support</p><h2 className="mt-4 text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">Support customers beyond policy purchase.</h2><p className="mt-5 text-lg leading-8 text-slate-600">A professional insurance website should help customers understand renewals, claims, and documents.</p><Button onClick={() => onQuote(null)} className="mt-8">Request Claim Help</Button></div><div className="grid gap-4">{steps.map((step, i) => <div key={step} className="flex gap-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-100"><div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-slate-950 font-black text-white">{i + 1}</div><div><h3 className="font-black text-slate-950">{step}</h3><p className="mt-1 text-sm leading-6 text-slate-600">Clear step-by-step support for customers and admin follow-up.</p></div></div>)}</div></div></div></section>;
}

function AboutPage({ content }) {
  return <section className="bg-white py-16 sm:py-24"><div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"><div className="grid gap-10 lg:grid-cols-2 lg:items-center"><div><p className="text-sm font-black uppercase tracking-[0.2em] text-emerald-600">About Platform</p><h2 className="mt-4 text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">{content.aboutTitle}</h2><p className="mt-5 text-lg leading-8 text-slate-600">{content.aboutText}</p><div className="mt-8 grid gap-4 sm:grid-cols-3">{[["10k+", "Customers"], ["50+", "Policy Options"], ["24/7", "Support"]].map(([a, b]) => <div key={b} className="rounded-3xl bg-slate-50 p-5 text-center"><p className="text-3xl font-black text-emerald-600">{a}</p><p className="mt-1 text-sm font-bold text-slate-500">{b}</p></div>)}</div></div><img src="https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=1400&q=80" alt="Team consultation" className="h-[420px] w-full rounded-[2.5rem] object-cover shadow-xl" /></div></div></section>;
}

function QuoteForm({ policy, user, onDone, addQuote }) {
  const [form, setForm] = useState({ name: user?.displayName || user?.email?.split("@")[0] || "", phone: "", policy: policy?.title || "", message: "" });
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.phone) return;
    setLoading(true);
    try {
      await addQuote({ ...form, email: user?.email || "", status: "New" });
      setSent(true);
      onDone?.("Request submitted successfully.");
    } finally {
      setLoading(false);
    }
  };
  if (sent) return <div className="rounded-[2rem] bg-white p-6 text-center text-slate-950 shadow-xl"><CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" /><h3 className="mt-3 text-2xl font-black">Request Submitted</h3><p className="mt-2 text-slate-600">Our team will contact you soon.</p></div>;
  return <form onSubmit={submit} className="rounded-[2rem] bg-white p-6 text-slate-950 shadow-xl"><h3 className="text-2xl font-black">Request Callback</h3><div className="mt-5 grid gap-4"><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500" placeholder="Full name" /><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500" placeholder="Phone number" /><input value={form.policy} onChange={(e) => setForm({ ...form, policy: e.target.value })} className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500" placeholder="Policy interest" /><textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="min-h-24 rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500" placeholder="Message" /><Button disabled={loading} className="w-full">{loading ? "Submitting..." : "Submit Request"}</Button></div></form>;
}

function ContactPage({ content, onSubmit, user, addQuote }) {
  return <section className="bg-white py-16 sm:py-24"><div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"><div className="overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-emerald-600 via-cyan-600 to-blue-700 p-6 text-white shadow-2xl shadow-cyan-900/20 sm:p-10 lg:p-14"><div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center"><div><p className="text-sm font-black uppercase tracking-[0.2em] text-emerald-100">Contact</p><h2 className="mt-4 text-3xl font-black sm:text-5xl">Talk to an insurance expert.</h2><p className="mt-5 max-w-2xl text-lg leading-8 text-emerald-50">Request a callback, ask questions, or get help choosing the right policy.</p><div className="mt-8 grid gap-4 text-emerald-50"><p className="flex items-center gap-3"><Phone /> {content.phone}</p><p className="flex items-center gap-3"><Mail /> {content.email}</p><p className="flex items-center gap-3"><MapPin /> {content.address}</p></div></div><QuoteForm user={user} addQuote={addQuote} onDone={onSubmit} /></div></div></div></section>;
}

function PolicyModal({ policy, onClose, onQuote }) {
  const Icon = iconMap[policy.icon] || ShieldCheck;
  return <Modal title={policy.title} onClose={onClose} wide><div className="grid gap-6 lg:grid-cols-2"><img src={policy.image} alt={policy.title} className="h-80 w-full rounded-[2rem] object-cover" /><div><div className="mb-4 inline-flex items-center gap-3 rounded-2xl bg-emerald-50 px-4 py-3 text-emerald-700"><Icon className="h-6 w-6" /> <span className="font-black">{policy.category}</span></div><h3 className="text-3xl font-black text-slate-950">{policy.cover}</h3><p className="mt-2 text-xl font-black text-emerald-600">{policy.premium}</p><p className="mt-4 leading-8 text-slate-600">{policy.description}</p><div className="mt-5 grid gap-3 sm:grid-cols-2">{(policy.benefits || []).map((item) => <div key={item} className="flex items-center gap-2 rounded-2xl bg-slate-50 p-3 font-bold text-slate-700"><CheckCircle2 className="h-5 w-5 text-emerald-600" /> {item}</div>)}</div><Button onClick={() => onQuote(policy)} className="mt-6 w-full">Request Quote</Button></div></div></Modal>;
}

function Dashboard({ user, onAuth, userQuotes }) {
  if (!user) return <section className="mx-auto max-w-3xl px-4 py-24 text-center"><LockKeyhole className="mx-auto h-14 w-14 text-emerald-600" /><h2 className="mt-5 text-4xl font-black text-slate-950">Sign in to open dashboard</h2><p className="mt-4 text-slate-600">Public pages are open. Dashboard requires account access.</p><Button onClick={onAuth} className="mt-8"><LogIn className="mr-2 h-4 w-4" /> Sign in</Button></section>;
  const cards = [{ icon: FileText, label: "My Quote Requests", value: userQuotes.length }, { icon: CreditCard, label: "Next Premium", value: "NPR 410" }, { icon: BellRing, label: "Reminders", value: "2" }, { icon: Headphones, label: "Support Tickets", value: "0" }];
  return <section className="bg-slate-50 py-16 sm:py-24"><div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"><div className="rounded-[2.5rem] bg-slate-950 p-8 text-white sm:p-12"><p className="font-black text-emerald-300">Welcome back</p><h2 className="mt-2 break-words text-3xl font-black sm:text-5xl">{user.email}</h2><p className="mt-4 text-slate-300">Manage quotes, reminders, policy files, and claim support.</p></div><div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{cards.map((card) => { const Icon = card.icon; return <div key={card.label} className="rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-slate-100"><Icon className="h-8 w-8 text-emerald-600" /><p className="mt-5 font-bold text-slate-500">{card.label}</p><p className="mt-1 text-3xl font-black text-slate-950">{card.value}</p></div>; })}</div><div className="mt-8 rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-slate-100"><h3 className="text-2xl font-black text-slate-950">My Requests</h3><div className="mt-5 grid gap-3">{userQuotes.length === 0 ? <p className="text-slate-500">No quote requests yet.</p> : userQuotes.map((q) => <div key={q.id} className="rounded-2xl bg-slate-50 p-4"><p className="font-black text-slate-950">{q.policy || "General consultation"}</p><p className="text-sm text-slate-600">Status: {q.status}</p></div>)}</div></div></div></section>;
}

function AdminPanel({ user, content, policies, quotes, onAuth, savePolicyData, deletePolicyData, saveContentData, seedDefaults, updateQuoteStatus }) {
  const [editingContent, setEditingContent] = useState(content);
  const [editingPolicy, setEditingPolicy] = useState(null);
  const isAdmin = user?.email === ADMIN_EMAIL;
  useEffect(() => setEditingContent(content), [content]);
  if (!isAdmin) return <section className="mx-auto max-w-3xl px-4 py-24 text-center"><Settings className="mx-auto h-14 w-14 text-emerald-600" /><h2 className="mt-5 text-4xl font-black text-slate-950">Admin access required</h2><p className="mt-4 text-slate-600">Login with admin email to update website content for all users.</p><Button onClick={onAuth} className="mt-8">Admin Login</Button></section>;
  return <section className="bg-slate-50 py-12 sm:py-16"><div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"><div className="rounded-[2.5rem] bg-slate-950 p-8 text-white sm:p-12"><p className="font-black text-emerald-300">Admin Panel</p><h2 className="mt-2 text-4xl font-black sm:text-6xl">Update website for all users</h2><p className="mt-4 text-slate-300">This admin panel saves data to Firebase Firestore, so every visitor sees the latest updates.</p></div><div className="mt-8 flex flex-wrap gap-3"><Button onClick={seedDefaults} variant="outline"><Plus className="mr-2 h-4 w-4" /> Seed Default Data</Button><Button onClick={() => setEditingPolicy({ title: "", category: "", premium: "", cover: "", icon: "ShieldCheck", image: "", description: "", benefits: "", featured: false })}><Plus className="mr-2 h-4 w-4" /> Add Policy</Button></div><div className="mt-8 grid gap-8 lg:grid-cols-[0.85fr_1.15fr]"><div className="rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-slate-100"><h3 className="text-2xl font-black text-slate-950">Website Content</h3><div className="mt-5 grid gap-4">{[["brand", "Brand Name"], ["tagline", "Tagline"], ["heroTitle", "Hero Title"], ["heroText", "Hero Text"], ["aboutTitle", "About Title"], ["aboutText", "About Text"], ["phone", "Phone"], ["email", "Email"], ["address", "Address"]].map(([key, label]) => <label key={key} className="block"><span className="text-sm font-black text-slate-700">{label}</span>{key.toLowerCase().includes("text") ? <textarea value={editingContent[key] || ""} onChange={(e) => setEditingContent({ ...editingContent, [key]: e.target.value })} className="mt-2 min-h-28 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500" /> : <input value={editingContent[key] || ""} onChange={(e) => setEditingContent({ ...editingContent, [key]: e.target.value })} className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500" />}</label>)}<Button onClick={() => saveContentData(editingContent)}><Save className="mr-2 h-4 w-4" /> Save Content</Button></div></div><div className="grid gap-8"><div className="rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-slate-100"><h3 className="text-2xl font-black text-slate-950">Policy Management</h3><div className="mt-6 grid gap-4">{policies.map((p) => <div key={p.id} className="flex flex-col gap-4 rounded-2xl border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-black text-slate-950">{p.title}</p><p className="mt-1 text-sm text-slate-500">{p.category} • {p.premium}</p></div><div className="flex gap-2"><Button variant="outline" onClick={() => setEditingPolicy({ ...p, benefits: (p.benefits || []).join(", ") })}><Pencil className="h-4 w-4" /></Button><Button variant="danger" onClick={() => deletePolicyData(p.id)}><Trash2 className="h-4 w-4" /></Button></div></div>)}</div></div><div className="rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-slate-100"><h3 className="text-2xl font-black text-slate-950">Quote Requests</h3><div className="mt-6 grid gap-4">{quotes.length === 0 ? <p className="text-slate-500">No requests yet.</p> : quotes.map((q) => <div key={q.id} className="rounded-2xl border border-slate-200 p-4"><div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start"><div><p className="font-black text-slate-950">{q.name}</p><p className="text-sm text-slate-600">{q.phone} {q.email ? `• ${q.email}` : ""}</p><p className="mt-2 font-bold text-emerald-700">{q.policy || "General consultation"}</p><p className="mt-1 text-sm text-slate-500">{q.message}</p></div><select value={q.status || "New"} onChange={(e) => updateQuoteStatus(q.id, e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 font-bold outline-none"><option>New</option><option>Contacted</option><option>Processing</option><option>Closed</option></select></div></div>)}</div></div></div></div></div>{editingPolicy && <Modal title={editingPolicy.id ? "Edit Policy" : "Add Policy"} onClose={() => setEditingPolicy(null)} wide><PolicyEditor policy={editingPolicy} onSave={(policy) => { savePolicyData(policy); setEditingPolicy(null); }} onChange={setEditingPolicy} /></Modal>}</section>;
}

function PolicyEditor({ policy, onChange, onSave }) {
  return <div className="grid gap-4 md:grid-cols-2">{["title", "category", "premium", "cover", "image"].map((key) => <label key={key} className="block"><span className="text-sm font-black capitalize text-slate-700">{key}</span><input value={policy[key] || ""} onChange={(e) => onChange({ ...policy, [key]: e.target.value })} className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500" /></label>)}<label className="block"><span className="text-sm font-black text-slate-700">Icon</span><select value={policy.icon || "ShieldCheck"} onChange={(e) => onChange({ ...policy, icon: e.target.value })} className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500">{Object.keys(iconMap).map((icon) => <option key={icon}>{icon}</option>)}</select></label><label className="block md:col-span-2"><span className="text-sm font-black text-slate-700">Description</span><textarea value={policy.description || ""} onChange={(e) => onChange({ ...policy, description: e.target.value })} className="mt-2 min-h-28 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500" /></label><label className="block md:col-span-2"><span className="text-sm font-black text-slate-700">Benefits, comma separated</span><input value={policy.benefits || ""} onChange={(e) => onChange({ ...policy, benefits: e.target.value })} className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500" placeholder="Benefit 1, Benefit 2, Benefit 3" /></label><label className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4 font-bold text-slate-700 md:col-span-2"><input type="checkbox" checked={!!policy.featured} onChange={(e) => onChange({ ...policy, featured: e.target.checked })} />Featured policy</label><Button onClick={() => onSave(policy)} className="md:col-span-2"><Save className="mr-2 h-4 w-4" /> Save Policy</Button></div>;
}

function Footer({ setPage, content }) {
  const year = new Date().getFullYear();
  return <footer className="bg-slate-950 text-white"><div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"><div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4"><div><div className="flex items-center gap-3"><div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-emerald-500 to-blue-600"><ShieldCheck /></div><div><p className="text-xl font-black">{content.brand}</p><p className="text-xs text-slate-400">{content.tagline}</p></div></div><p className="mt-5 leading-7 text-slate-400">A professional digital insurance marketplace for customers, agents, and admin teams.</p><div className="mt-6 flex gap-3">{["f", "ig", "in"].map((x) => <button key={x} className="grid h-11 w-11 place-items-center rounded-xl bg-white/10 text-xs font-black uppercase hover:bg-emerald-600">{x}</button>)}</div></div><div><h4 className="font-black">Pages</h4><div className="mt-5 grid gap-3 text-slate-400">{[["home", "Home"], ["policies", "Policies"], ["claims", "Claims"], ["about", "About"], ["contact", "Contact"]].map(([p, label]) => <button key={p} onClick={() => setPage(p)} className="text-left hover:text-emerald-300">{label}</button>)}</div></div><div><h4 className="font-black">Services</h4><div className="mt-5 grid gap-3 text-slate-400"><p>Policy Comparison</p><p>Premium Reminder</p><p>Claim Support</p><p>Expert Consultation</p></div></div><div><h4 className="font-black">Contact</h4><div className="mt-5 grid gap-4 text-slate-400"><p className="flex gap-3"><Phone className="text-emerald-400" /> {content.phone}</p><p className="flex gap-3"><Mail className="text-emerald-400" /> {content.email}</p><p className="flex gap-3"><MapPin className="text-emerald-400" /> {content.address}</p></div></div></div><div className="mt-12 border-t border-white/10 pt-6 text-sm text-slate-500">© {year} {content.brand}. All rights reserved.</div></div></footer>;
}

export default function App() {
  const [page, setPage] = useState("home");
  const [user, setUser] = useState(null);
  const [content, setContent] = useState(defaultContent);
  const [policies, setPolicies] = useState(makeDefaultPolicies());
  const [quotes, setQuotes] = useState([]);
  const [authOpen, setAuthOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [selectedPolicy, setSelectedPolicy] = useState(null);
  const [quotePolicy, setQuotePolicy] = useState(null);
  const [toast, setToast] = useState("");

  const notify = (message) => {
    setToast(message);
    setTimeout(() => setToast(""), 3000);
  };

  useEffect(() => {
    if (!firebaseReady) return;
    const unsubAuth = onAuthStateChanged(auth, (currentUser) => setUser(currentUser));
    const unsubContent = onSnapshot(doc(db, "site", "content"), (snap) => {
      if (snap.exists()) setContent({ ...defaultContent, ...snap.data() });
    });
    const unsubPolicies = onSnapshot(collection(db, "policies"), (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      if (list.length > 0) setPolicies(list);
    });
    const unsubQuotes = onSnapshot(query(collection(db, "quotes"), orderBy("createdAt", "desc")), (snap) => {
      setQuotes(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => {
      unsubAuth();
      unsubContent();
      unsubPolicies();
      unsubQuotes();
    };
  }, []);

  if (!firebaseReady) return <FirebaseSetupScreen />;

  const logout = async () => {
    await signOut(auth);
    setPage("home");
    notify("Logged out successfully.");
  };

  const addQuote = async (quoteData) => {
    await addDoc(collection(db, "quotes"), { ...quoteData, createdAt: serverTimestamp() });
  };

  const saveContentData = async (nextContent) => {
    await setDoc(doc(db, "site", "content"), nextContent, { merge: true });
    notify("Website content updated for all users.");
  };

  const savePolicyData = async (policy) => {
    const clean = normalizePolicy(policy);
    if (clean.id && !String(clean.id).startsWith("default-")) {
      const { id, ...data } = clean;
      await updateDoc(doc(db, "policies", id), data);
      notify("Policy updated for all users.");
    } else {
      const { id, ...data } = clean;
      await addDoc(collection(db, "policies"), data);
      notify("Policy added for all users.");
    }
  };

  const deletePolicyData = async (id) => {
    if (String(id).startsWith("default-")) {
      notify("Click Seed Default Data first, then delete Firebase policies.");
      return;
    }
    await deleteDoc(doc(db, "policies", id));
    notify("Policy deleted for all users.");
  };

  const seedDefaults = async () => {
    await setDoc(doc(db, "site", "content"), defaultContent, { merge: true });
    const existing = await getDocs(collection(db, "policies"));
    if (existing.empty) {
      for (const policy of defaultPolicies) await addDoc(collection(db, "policies"), policy);
      notify("Default content and policies added to Firebase.");
    } else {
      notify("Policies already exist in Firebase.");
    }
  };

  const updateQuoteStatus = async (quoteId, status) => {
    await updateDoc(doc(db, "quotes", quoteId), { status });
    notify("Quote status updated.");
  };

  const userQuotes = user ? quotes.filter((q) => q.email === user.email) : [];

  const pageContent = () => {
    if (page === "policies") return <PoliciesPage policies={policies} onView={setSelectedPolicy} onQuote={setQuotePolicy} />;
    if (page === "claims") return <ClaimsPage onQuote={setQuotePolicy} />;
    if (page === "about") return <AboutPage content={content} />;
    if (page === "contact") return <ContactPage content={content} user={user} addQuote={addQuote} onSubmit={notify} />;
    if (page === "dashboard") return <Dashboard user={user} userQuotes={userQuotes} onAuth={() => setAuthOpen(true)} />;
    if (page === "admin") return <AdminPanel user={user} content={content} policies={policies} quotes={quotes} onAuth={() => setAuthOpen(true)} savePolicyData={savePolicyData} deletePolicyData={deletePolicyData} saveContentData={saveContentData} seedDefaults={seedDefaults} updateQuoteStatus={updateQuoteStatus} />;
    return <><Hero content={content} policies={policies} onQuote={setQuotePolicy} setPage={setPage} /><PoliciesPage policies={policies.slice(0, 6)} onView={setSelectedPolicy} onQuote={setQuotePolicy} /><TrustSection /><ClaimsPage onQuote={setQuotePolicy} /><ContactPage content={content} user={user} addQuote={addQuote} onSubmit={notify} /></>;
  };

  return (
    <main className="min-h-screen bg-white text-slate-950">
      <Header page={page} setPage={setPage} user={user} onAuth={() => setAuthOpen(true)} onLogout={logout} content={content} onSearch={() => setSearchOpen(true)} />
      {pageContent()}
      <Footer setPage={setPage} content={content} />
      {searchOpen && <SearchModal policies={policies} content={content} onClose={() => setSearchOpen(false)} setPage={setPage} onView={setSelectedPolicy} onQuote={setQuotePolicy} />}
      {authOpen && <AuthModal onClose={() => setAuthOpen(false)} notify={notify} />}
      {selectedPolicy && <PolicyModal policy={selectedPolicy} onClose={() => setSelectedPolicy(null)} onQuote={(policy) => { setSelectedPolicy(null); setQuotePolicy(policy); }} />}
      {quotePolicy !== null && <Modal title="Request Insurance Quote" onClose={() => setQuotePolicy(null)}><QuoteForm policy={quotePolicy?.title ? quotePolicy : null} user={user} addQuote={addQuote} onDone={(msg) => { notify(msg); setTimeout(() => setQuotePolicy(null), 1200); }} /></Modal>}
      {toast && <div className="fixed bottom-5 left-1/2 z-[120] -translate-x-1/2 rounded-full bg-slate-950 px-6 py-3 text-sm font-black text-white shadow-2xl">{toast}</div>}
    </main>
  );
}
