import { Button } from "@/components/ui/button";
import { isSupabaseConfigured, supabase } from "@/lib/supabaseClient";
import { cn } from "@/lib/utils";
import { AlertCircle, CheckCircle2, KeyRound, LockKeyhole } from "lucide-react";
import { FormEvent, useState } from "react";
import { Link, useLocation } from "wouter";

export default function ResetPassword() {
  const [, setLocation] = useLocation();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [updated, setUpdated] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");
    if (password !== confirmPassword) {
      setErrorMessage("The two passwords do not match. Please check and try again.");
      return;
    }
    if (!isSupabaseConfigured || !supabase) {
      setErrorMessage("Password recovery is not connected yet. Add the project’s Supabase credentials before continuing.");
      return;
    }
    setIsSubmitting(true);
    const { error } = await supabase.auth.updateUser({ password });
    setIsSubmitting(false);
    if (error) {
      setErrorMessage("This recovery link may have expired. Request a new link and try again.");
      return;
    }
    setUpdated(true);
    window.setTimeout(() => setLocation("/dashboard"), 1200);
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-50 px-4 py-8 text-slate-900"><div className="pointer-events-none absolute -right-32 top-12 h-80 w-80 rounded-full bg-indigo-100/50 blur-3xl" /><section className="ledger-surface relative w-full max-w-[32rem] rounded-[1.8rem] border border-white bg-white/90 p-6 shadow-[0_25px_75px_rgba(100,116,139,0.15)] backdrop-blur-xl sm:p-9"><div className="mb-7 flex items-center justify-between border-b border-slate-100 pb-5"><div className="flex items-center gap-2.5"><span className="brand-relay relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white p-1.5"><img src="/manus-storage/aeps-relay-logo_b539d72f.png" alt="AePS Float Network" className="h-full w-full object-contain" /></span><div><p className="font-display text-xs font-extrabold tracking-[-0.02em] text-slate-900">AePS Float Network</p><p className="text-[10px] text-slate-400">Handover desk access</p></div></div><span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.12em] text-indigo-700">Relay secured</span></div>{updated ? <div className="py-8 text-center"><span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-8 ring-emerald-50/70"><CheckCircle2 className="h-6 w-6" /></span><p className="mt-8 text-[10px] font-extrabold uppercase tracking-[0.18em] text-emerald-700">Password updated</p><h1 className="font-display mt-2 text-3xl font-extrabold tracking-[-0.05em]">Your desk is ready.</h1><p className="mt-4 text-sm leading-6 text-slate-500">Redirecting you to the merchant desk now.</p></div> : <><span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 ring-8 ring-indigo-50/70"><KeyRound className="h-5 w-5" /></span><p className="mt-8 text-[10px] font-extrabold uppercase tracking-[0.18em] text-indigo-600">Choose a new password</p><h1 className="font-display mt-2 text-3xl font-extrabold tracking-[-0.05em]">Secure your merchant access.</h1><p className="mt-3 text-sm leading-6 text-slate-500">Set a new password for your AePS Float Network account.</p><form onSubmit={handleSubmit} className="mt-8 space-y-5"><label className="block"><span className="text-xs font-extrabold text-slate-700">New password</span><span className="relative mt-2 block"><LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input value={password} onChange={(event) => setPassword(event.target.value)} type="password" autoComplete="new-password" minLength={6} required placeholder="At least 6 characters" className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-11 pr-4 text-sm outline-none transition-all placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50" /></span></label><label className="block"><span className="text-xs font-extrabold text-slate-700">Confirm password</span><input value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} type="password" autoComplete="new-password" minLength={6} required placeholder="Repeat new password" className="mt-2 h-12 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 text-sm outline-none transition-all placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50" /></label>{errorMessage && <div role="alert" className="flex gap-3 rounded-2xl border border-rose-100 bg-rose-50 px-4 py-3 text-xs leading-5 text-rose-700"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /><p>{errorMessage}</p></div>}<Button type="submit" disabled={isSubmitting} className={cn("relay-action h-auto w-full rounded-2xl bg-indigo-600 px-5 py-4 text-sm font-extrabold text-white transition-all hover:bg-indigo-700 active:scale-[0.97]", isSubmitting && "opacity-80")}>{isSubmitting ? "Updating password…" : "Save new password"}</Button></form><p className="mt-6 text-center text-[11px] text-slate-400">Did not receive a valid recovery session? <Link href="/forgot-password" className="font-bold text-indigo-700 hover:underline">Request another link</Link>.</p></>}</section></main>
  );
}
