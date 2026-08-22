/**
 * Neighbourhood Ledger login: a calm merchant checkpoint using Relay Indigo,
 * the relay-loop mark, and practical operational copy before dashboard entry.
 */
import { Button } from "@/components/ui/button";
import { isSupabaseConfigured, supabase } from "@/lib/supabaseClient";
import { cn } from "@/lib/utils";
import { AlertCircle, ArrowRight, Eye, EyeOff, LockKeyhole, Mail, MapPin, ShieldCheck } from "lucide-react";
import { FormEvent, useState } from "react";
import { Link, useLocation } from "wouter";

const assets = {
  logo: "/manus-storage/aeps-relay-logo_b539d72f.png",
  locality: "/manus-storage/locality-halo_b8881ad9.png",
};

export default function Login() {
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");

    if (!isSupabaseConfigured || !supabase) {
      setErrorMessage("Merchant sign-in is not connected yet. Add the project’s Supabase credentials before signing in.");
      return;
    }

    setIsSubmitting(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setIsSubmitting(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    setLocation("/dashboard");
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-slate-50 text-slate-900 selection:bg-indigo-100">
      <img src={assets.locality} alt="" className="pointer-events-none absolute -right-80 -top-24 h-[44rem] w-[77rem] max-w-none opacity-40 mix-blend-multiply" />
      <div className="pointer-events-none absolute -bottom-36 -left-28 h-[29rem] w-[29rem] rounded-full bg-indigo-100/50 blur-3xl" />

      <div className="relative mx-auto grid min-h-screen max-w-[1290px] items-center gap-8 px-4 py-5 sm:px-6 lg:grid-cols-[0.92fr_1.08fr] lg:px-8 lg:py-8">
        <section className="ledger-rail relative overflow-hidden rounded-[1.8rem] border border-white/70 bg-slate-900 p-6 text-white shadow-[0_24px_70px_rgba(15,23,42,0.18)] sm:p-8 lg:min-h-[39rem] lg:p-10">
          <div className="relative flex items-center gap-3">
            <span className="brand-relay relative flex h-14 w-14 items-center justify-center rounded-[1.1rem] border border-white/30 bg-white p-2.5 shadow-[0_10px_24px_rgba(15,23,42,0.22)]"><img src={assets.logo} alt="AePS Float Network" className="h-full w-full object-contain" /></span>
            <div>
              <p className="font-display text-lg font-extrabold tracking-[-0.04em]">AePS Float Network</p>
              <p className="mt-0.5 text-xs text-slate-300">Local liquidity relay</p>
            </div>
          </div>

          <div className="relative mt-14 max-w-sm lg:mt-24">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.19em] text-indigo-200">Merchant access</p>
            <h1 className="font-display mt-4 text-4xl font-extrabold leading-[0.99] tracking-[-0.06em] sm:text-5xl">Your local cash network, ready when you are.</h1>
            <p className="mt-6 text-sm leading-6 text-slate-300">Securely access your merchant desk, request float from nearby shops, and verify a handover without leaving the counter.</p>
          </div>

          <div className="relative mt-12 grid gap-3 sm:grid-cols-2 lg:absolute lg:bottom-10 lg:left-10 lg:right-10 lg:mt-0">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm"><MapPin className="h-4 w-4 text-indigo-200" /><p className="mt-3 text-xs font-bold">Local by design</p><p className="mt-1 text-[11px] leading-5 text-slate-400">Keep requests close to your counter.</p></div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm"><ShieldCheck className="h-4 w-4 text-emerald-300" /><p className="mt-3 text-xs font-bold">Handover verified</p><p className="mt-1 text-[11px] leading-5 text-slate-400">Use a unique token at the right moment.</p></div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-[33rem] lg:mx-0 lg:justify-self-center">
          <div className="ledger-surface rounded-[1.8rem] border border-white bg-white/90 p-6 shadow-[0_25px_75px_rgba(100,116,139,0.15)] backdrop-blur-xl sm:p-9">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 ring-8 ring-indigo-50/70"><LockKeyhole className="h-5 w-5" /></span>
            <p className="mt-8 text-[10px] font-extrabold uppercase tracking-[0.18em] text-indigo-600">Merchant sign in</p>
            <h2 className="font-display mt-2 text-3xl font-extrabold tracking-[-0.05em] text-slate-900">Continue to your desk.</h2>
            <p className="mt-3 text-sm leading-6 text-slate-500">Use the email and password registered for your merchant account.</p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <label className="block">
                <span className="text-xs font-extrabold text-slate-700">Merchant email</span>
                <span className="relative mt-2 block"><Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input value={email} onChange={(event) => setEmail(event.target.value)} type="email" autoComplete="email" required placeholder="merchant@example.com" className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-11 pr-4 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50" /></span>
              </label>
              <label className="block">
                <span className="text-xs font-extrabold text-slate-700">Password</span>
                <span className="relative mt-2 block"><LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input value={password} onChange={(event) => setPassword(event.target.value)} type={showPassword ? "text" : "password"} autoComplete="current-password" required placeholder="Enter your password" className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-11 pr-12 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50" /><button type="button" onClick={() => setShowPassword((visible) => !visible)} className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600" aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></span>
              </label>

              <div className="flex items-center justify-between text-xs"><span className="font-semibold text-slate-400">New to the local network?</span><Link href="/signup" className="font-extrabold text-indigo-700 hover:text-indigo-800 hover:underline">Create merchant access</Link></div>
              {errorMessage && <div role="alert" className="flex gap-3 rounded-2xl border border-rose-100 bg-rose-50 px-4 py-3 text-xs leading-5 text-rose-700"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /><p>{errorMessage}</p></div>}

              <Button type="submit" disabled={isSubmitting} className={cn("relay-action h-auto w-full rounded-2xl bg-indigo-600 px-5 py-4 text-sm font-extrabold text-white transition-all duration-200 hover:bg-indigo-700 active:scale-[0.97]", isSubmitting && "opacity-80")}>{isSubmitting ? "Checking your access…" : <>Sign in to merchant desk <ArrowRight className="ml-2 h-4 w-4" /></>}</Button>
            </form>
            <p className="mt-6 text-center text-[11px] leading-5 text-slate-400"><Link href="/forgot-password" className="font-bold text-indigo-700 hover:underline">Forgot password?</Link><span className="mx-2 text-slate-300">•</span>Your request and handover details stay associated with your merchant account.</p>
          </div>
        </section>
      </div>
    </main>
  );
}
