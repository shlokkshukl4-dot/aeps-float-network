import { Button } from "@/components/ui/button";
import { isSupabaseConfigured, supabase } from "@/lib/supabaseClient";
import { cn } from "@/lib/utils";
import { AlertCircle, ArrowLeft, ArrowRight, Building2, CheckCircle2, LockKeyhole, Mail, UserRound } from "lucide-react";
import { FormEvent, useState } from "react";
import { Link, useLocation } from "wouter";

const assets = {
  logo: "/manus-storage/aeps-relay-logo_b539d72f.png",
  locality: "/manus-storage/locality-halo_b8881ad9.png",
};

export default function SignUp() {
  const [, setLocation] = useLocation();
  const [merchantName, setMerchantName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [confirmationSent, setConfirmationSent] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");

    if (password !== confirmPassword) {
      setErrorMessage("The two passwords do not match. Please check and try again.");
      return;
    }
    if (!isSupabaseConfigured || !supabase) {
      setErrorMessage("Merchant sign-up is not connected yet. Add the project’s Supabase credentials before creating an account.");
      return;
    }

    setIsSubmitting(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { merchant_name: merchantName },
        emailRedirectTo: `${window.location.origin}/dashboard`,
      },
    });
    setIsSubmitting(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }
    if (data.session) {
      setLocation("/dashboard");
      return;
    }
    setConfirmationSent(true);
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-slate-50 text-slate-900">
      <img src={assets.locality} alt="" className="pointer-events-none absolute -left-72 -top-12 h-[43rem] w-[76rem] max-w-none opacity-35 mix-blend-multiply" />
      <div className="pointer-events-none absolute -bottom-28 right-0 h-[28rem] w-[28rem] rounded-full bg-indigo-100/60 blur-3xl" />
      <div className="relative mx-auto grid min-h-screen max-w-[1290px] items-center gap-8 px-4 py-5 sm:px-6 lg:grid-cols-[0.96fr_1.04fr] lg:px-8 lg:py-8">
        <section className="ledger-rail order-2 relative overflow-hidden rounded-[1.8rem] border border-white/70 bg-slate-900 p-6 text-white shadow-[0_24px_70px_rgba(15,23,42,0.18)] sm:p-8 lg:order-1 lg:min-h-[40rem] lg:p-10">
          <div className="relative flex items-center gap-3"><span className="brand-relay relative flex h-14 w-14 items-center justify-center rounded-[1.1rem] border border-white/30 bg-white p-2.5 shadow-[0_10px_24px_rgba(15,23,42,0.22)]"><img src={assets.logo} alt="AePS Float Network" className="h-full w-full object-contain" /></span><div><p className="font-display text-lg font-extrabold tracking-[-0.04em]">AePS Float Network</p><p className="mt-0.5 text-xs text-slate-300">Local liquidity relay</p></div></div>
          <div className="relative mt-14 max-w-sm lg:mt-24"><p className="text-[10px] font-extrabold uppercase tracking-[0.19em] text-indigo-200">Merchant enrolment</p><h1 className="font-display mt-4 text-4xl font-extrabold leading-[0.99] tracking-[-0.06em] sm:text-5xl">Join the shops that keep cash moving.</h1><p className="mt-6 text-sm leading-6 text-slate-300">Create your merchant access, then request and relay physical float in your immediate area.</p></div>
          <div className="relative mt-12 grid gap-3 sm:grid-cols-3 lg:absolute lg:bottom-10 lg:left-10 lg:right-10 lg:mt-0"><div className="rounded-2xl border border-white/10 bg-white/5 p-4"><p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-indigo-200">01</p><p className="mt-2 text-xs font-bold">Create access</p></div><div className="rounded-2xl border border-white/10 bg-white/5 p-4"><p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-indigo-200">02</p><p className="mt-2 text-xs font-bold">Confirm email</p></div><div className="rounded-2xl border border-white/10 bg-white/5 p-4"><p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-indigo-200">03</p><p className="mt-2 text-xs font-bold">Open your desk</p></div></div>
        </section>

        <section className="order-1 mx-auto w-full max-w-[34rem] lg:order-2 lg:mx-0 lg:justify-self-center">
          <div className="ledger-surface rounded-[1.8rem] border border-white bg-white/90 p-6 shadow-[0_25px_75px_rgba(100,116,139,0.15)] backdrop-blur-xl sm:p-9">
            {confirmationSent ? (
              <div className="py-8 text-center"><span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-8 ring-emerald-50/70"><CheckCircle2 className="h-6 w-6" /></span><p className="mt-8 text-[10px] font-extrabold uppercase tracking-[0.18em] text-emerald-700">Check your inbox</p><h2 className="font-display mt-2 text-3xl font-extrabold tracking-[-0.05em] text-slate-900">Confirm your merchant email.</h2><p className="mt-4 text-sm leading-6 text-slate-500">We sent a confirmation link to <strong className="font-bold text-slate-700">{email}</strong>. Confirm it, then return here to sign in.</p><Link href="/login" className="relay-action mt-8 inline-flex items-center rounded-2xl bg-indigo-600 px-5 py-3.5 text-sm font-extrabold text-white transition-all hover:bg-indigo-700 active:scale-[0.97]">Back to sign in <ArrowRight className="ml-2 h-4 w-4" /></Link></div>
            ) : (
              <><Link href="/login" className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-500 transition-colors hover:text-indigo-700"><ArrowLeft className="h-3.5 w-3.5" /> Back to sign in</Link><span className="mt-7 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 ring-8 ring-indigo-50/70"><Building2 className="h-5 w-5" /></span><p className="mt-8 text-[10px] font-extrabold uppercase tracking-[0.18em] text-indigo-600">Merchant sign up</p><h2 className="font-display mt-2 text-3xl font-extrabold tracking-[-0.05em] text-slate-900">Create your access.</h2><p className="mt-3 text-sm leading-6 text-slate-500">Start with the details your local merchant desk will use.</p>
                <form onSubmit={handleSubmit} className="mt-7 space-y-4"><label className="block"><span className="text-xs font-extrabold text-slate-700">Shop or merchant name</span><span className="relative mt-2 block"><UserRound className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input value={merchantName} onChange={(event) => setMerchantName(event.target.value)} type="text" autoComplete="organization" required placeholder="Your shop name" className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-11 pr-4 text-sm outline-none transition-all placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50" /></span></label><label className="block"><span className="text-xs font-extrabold text-slate-700">Merchant email</span><span className="relative mt-2 block"><Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input value={email} onChange={(event) => setEmail(event.target.value)} type="email" autoComplete="email" required placeholder="merchant@example.com" className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-11 pr-4 text-sm outline-none transition-all placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50" /></span></label><div className="grid gap-4 sm:grid-cols-2"><label className="block"><span className="text-xs font-extrabold text-slate-700">Password</span><span className="relative mt-2 block"><LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input value={password} onChange={(event) => setPassword(event.target.value)} type="password" autoComplete="new-password" minLength={6} required placeholder="6+ characters" className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-11 pr-3 text-sm outline-none transition-all placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50" /></span></label><label className="block"><span className="text-xs font-extrabold text-slate-700">Confirm password</span><input value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} type="password" autoComplete="new-password" minLength={6} required placeholder="Repeat password" className="mt-2 h-12 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 text-sm outline-none transition-all placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50" /></label></div>{errorMessage && <div role="alert" className="flex gap-3 rounded-2xl border border-rose-100 bg-rose-50 px-4 py-3 text-xs leading-5 text-rose-700"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /><p>{errorMessage}</p></div>}<Button type="submit" disabled={isSubmitting} className={cn("relay-action h-auto w-full rounded-2xl bg-indigo-600 px-5 py-4 text-sm font-extrabold text-white transition-all hover:bg-indigo-700 active:scale-[0.97]", isSubmitting && "opacity-80")}>{isSubmitting ? "Creating merchant access…" : <>Create merchant access <ArrowRight className="ml-2 h-4 w-4" /></>}</Button></form></>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
