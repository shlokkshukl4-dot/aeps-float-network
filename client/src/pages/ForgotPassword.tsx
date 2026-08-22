import { Button } from "@/components/ui/button";
import { isSupabaseConfigured, supabase } from "@/lib/supabaseClient";
import { cn } from "@/lib/utils";
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle2, KeyRound, Mail } from "lucide-react";
import { FormEvent, useState } from "react";
import { Link } from "wouter";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");
    if (!isSupabaseConfigured || !supabase) {
      setErrorMessage("Password recovery is not connected yet. Add the project’s Supabase credentials before continuing.");
      return;
    }
    setIsSubmitting(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
    setIsSubmitting(false);
    if (error) {
      setErrorMessage(error.message);
      return;
    }
    setSent(true);
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-50 px-4 py-8 text-slate-900"><div className="pointer-events-none absolute -left-32 top-12 h-72 w-72 rounded-full border border-indigo-100" /><div className="pointer-events-none absolute -right-32 bottom-4 h-80 w-80 rounded-full bg-indigo-100/50 blur-3xl" /><section className="ledger-surface relative w-full max-w-[32rem] rounded-[1.8rem] border border-white bg-white/90 p-6 shadow-[0_25px_75px_rgba(100,116,139,0.15)] backdrop-blur-xl sm:p-9"><div className="mb-7 flex items-center justify-between border-b border-slate-100 pb-5"><div className="flex items-center gap-2.5"><span className="brand-relay relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white p-1.5"><img src="/manus-storage/aeps-relay-logo_b539d72f.png" alt="AePS Float Network" className="h-full w-full object-contain" /></span><div><p className="font-display text-xs font-extrabold tracking-[-0.02em] text-slate-900">AePS Float Network</p><p className="text-[10px] text-slate-400">Merchant access relay</p></div></div><span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.12em] text-indigo-700">1 km desk</span></div>{sent ? <div className="py-8 text-center"><span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-8 ring-emerald-50/70"><CheckCircle2 className="h-6 w-6" /></span><p className="mt-8 text-[10px] font-extrabold uppercase tracking-[0.18em] text-emerald-700">Recovery link sent</p><h1 className="font-display mt-2 text-3xl font-extrabold tracking-[-0.05em]">Check your email.</h1><p className="mt-4 text-sm leading-6 text-slate-500">If a merchant account uses <strong className="font-bold text-slate-700">{email}</strong>, its recovery link is on the way. Open it here to choose a new password.</p><Link href="/login" className="relay-action mt-8 inline-flex items-center rounded-2xl bg-indigo-600 px-5 py-3.5 text-sm font-extrabold text-white hover:bg-indigo-700">Back to sign in <ArrowRight className="ml-2 h-4 w-4" /></Link></div> : <><Link href="/login" className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-500 transition-colors hover:text-indigo-700"><ArrowLeft className="h-3.5 w-3.5" /> Back to sign in</Link><span className="mt-8 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 ring-8 ring-indigo-50/70"><KeyRound className="h-5 w-5" /></span><p className="mt-8 text-[10px] font-extrabold uppercase tracking-[0.18em] text-indigo-600">Password recovery</p><h1 className="font-display mt-2 text-3xl font-extrabold tracking-[-0.05em]">Get back to your desk.</h1><p className="mt-3 text-sm leading-6 text-slate-500">Enter your merchant email and we’ll send a secure password recovery link.</p><form onSubmit={handleSubmit} className="mt-8 space-y-5"><label className="block"><span className="text-xs font-extrabold text-slate-700">Merchant email</span><span className="relative mt-2 block"><Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input value={email} onChange={(event) => setEmail(event.target.value)} type="email" autoComplete="email" required placeholder="merchant@example.com" className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-11 pr-4 text-sm outline-none transition-all placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50" /></span></label>{errorMessage && <div role="alert" className="flex gap-3 rounded-2xl border border-rose-100 bg-rose-50 px-4 py-3 text-xs leading-5 text-rose-700"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /><p>{errorMessage}</p></div>}<Button type="submit" disabled={isSubmitting} className={cn("relay-action h-auto w-full rounded-2xl bg-indigo-600 px-5 py-4 text-sm font-extrabold text-white transition-all hover:bg-indigo-700 active:scale-[0.97]", isSubmitting && "opacity-80")}>{isSubmitting ? "Sending recovery link…" : <>Send recovery link <ArrowRight className="ml-2 h-4 w-4" /></>}</Button></form></>}</section></main>
  );
}
