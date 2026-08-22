/**
 * Neighbourhood Ledger design: an editorial-fintech operations desk built around
 * one decisive request action, a tangible 1 km locality halo, and an OTP handover token.
 */
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { resolvePostBroadcastState, type FloatRequestViewState } from "@/lib/requestFlow";
import { cn } from "@/lib/utils";
import { isSupabaseConfigured, supabase } from "@/lib/supabaseClient";
import { sortNearbyMerchants, withinRadius, type MerchantRecord, type NearbyMerchant } from "@/lib/nearbyMerchants";
import type { RealtimeChannel } from "@supabase/supabase-js";
import {
  AlertCircle,
  ArrowUpRight,
  BadgeCheck,
  Building2,
  Check,
  CircleDot,
  Clock3,
  HandCoins,
  LoaderCircle,
  MapPin,
  Radio,
  ShieldCheck,
  Wifi,
  WifiOff,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

type RequestState = FloatRequestViewState;
type ConnectionState = "idle" | "connecting" | "live" | "error";

type FloatRequest = {
  id: string;
  merchant_id: string;
  amount: number;
  status: "pending" | "matched" | "completed";
  otp?: string;
  created_at: string;
};

const DUMMY_MERCHANT_ID =
  (import.meta.env.VITE_DEMO_MERCHANT_ID as string | undefined) ??
  "00000000-0000-4000-8000-000000000001";
const FLOAT_AMOUNT = 10_000;
const INDIAN_CURRENCY = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const assets = {
  logo: "/manus-storage/aeps-relay-logo_b539d72f.png",
  locality: "/manus-storage/locality-halo_b8881ad9.png",
  handover: "/manus-storage/handover-token_2417a57f.png",
  broadcast: "/manus-storage/broadcast-signal_d5d3fffc.png",
  sidebar: "/manus-storage/merchant-network-detail_a3bbe688.png",
};

function StateTrail({ state }: { state: RequestState }) {
  const reached = state === "matched" || state === "completed";
const completed = state === "completed";

return (
    <ol className="relative space-y-5 before:absolute before:bottom-5 before:left-[9px] before:top-5 before:w-px before:bg-slate-200" aria-label="Request progress">
<li className="flex gap-3.5">
<span
className={cn(
            "relative z-10 mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px]",
state === "idle"
              ? "border-slate-300 bg-white text-slate-400"
              : "border-indigo-600 bg-indigo-600 text-white",
          )}
        >
          {state === "idle" ? "1" : <Check className="h-3 w-3" strokeWidth={3} />}
        </span>
        <div>
          <p className="text-sm font-bold text-slate-800">Broadcast request</p>
          <p className="mt-0.5 text-xs leading-5 text-slate-500">Let nearby surplus shops know.</p>
        </div>
      </li>
<li className="flex gap-3.5">
<span
className={cn(
            "relative z-10 mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px]",
reached
              ? "border-emerald-500 bg-emerald-500 text-white"
              : state === "broadcasting"
                ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                : "border-slate-200 bg-slate-50 text-slate-400",
          )}
        >
          {reached ? <Check className="h-3 w-3" strokeWidth={3} /> : "2"}
        </span>
        <div>
          <p className={cn("text-sm font-bold", reached ? "text-emerald-700" : "text-slate-700")}>Find local match</p>
          <p className="mt-0.5 text-xs leading-5 text-slate-500">A matching shop responds within 1 km.</p>
        </div>
      </li>
<li className="flex gap-3.5">
<span
className={cn(
            "relative z-10 mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px]",
completed
              ? "border-emerald-500 bg-emerald-500 text-white"
              : reached
                ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                : "border-slate-200 bg-slate-50 text-slate-400",
          )}
        >
          {completed ? <Check className="h-3 w-3" strokeWidth={3} /> : "3"}
        </span>
        <div>
          <p className={cn("text-sm font-bold", completed ? "text-emerald-700" : "text-slate-700")}>Verify handover</p>
          <p className="mt-0.5 text-xs leading-5 text-slate-500">Use the four-digit token at the counter.</p>
        </div>
      </li>
    </ol>
  );
}

export default function Home() {
  const [requestState, setRequestState] = useState<RequestState>("idle");
  const [connectionState, setConnectionState] = useState<ConnectionState>("idle");
  const [otp, setOtp] = useState("");
  const [requestId, setRequestId] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [nearbyMerchants, setNearbyMerchants] = useState<NearbyMerchant[]>([]);
  const [nearbyMessage, setNearbyMessage] = useState("");
  const channelRef = useRef<RealtimeChannel | null>(null);
  const nearbyTimerRef = useRef<number | null>(null);
  const isExerciseMode = import.meta.env.DEV && new URLSearchParams(window.location.search).get("exerciseRequest") === "1";
  const nearbyDirectory = trpc.merchants.nearby.useQuery(undefined, { enabled: false, retry: 1 });

  const clearNearbyTimer = () => {
    if (nearbyTimerRef.current) {
      window.clearTimeout(nearbyTimerRef.current);
      nearbyTimerRef.current = null;
    }
  };

  const cleanUpChannel = () => {
    if (channelRef.current && supabase) {
      void supabase.removeChannel(channelRef.current);
      channelRef.current = null;
    }
  };

  useEffect(() => () => {
    cleanUpChannel();
    clearNearbyTimer();
  }, []);

  const applyRealtimeUpdate = (nextRequest: FloatRequest) => {
    if (nextRequest.otp) setOtp(nextRequest.otp);
    if (nextRequest.status === "matched") {
      clearNearbyTimer();
      setRequestState("matched");
    }
    if (nextRequest.status === "completed") {
      clearNearbyTimer();
      setRequestState("completed");
    }
  };

  const loadNearbyMerchants = async () => {
    const { data, error } = await nearbyDirectory.refetch();
    if (error) {
      setNearbyMessage("Your request is live, but the nearby merchant directory is temporarily unavailable. Refresh the list in a moment while the live match remains active.");
      return;
    }

    const merchants = withinRadius(sortNearbyMerchants(
      ([
        ...(data ?? []),
        { id: DUMMY_MERCHANT_ID, name: "Current merchant", latitude: 28.6139, longitude: 77.209, status: "active" },
      ] as MerchantRecord[]),
      DUMMY_MERCHANT_ID,
    ));
    setNearbyMerchants(merchants);
    setNearbyMessage(merchants.length ? "" : "No other merchant desks are visible right now. Your request remains broadcast to the local network.");
  };

  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const previewState = new URLSearchParams(window.location.search).get("preview");
    if (previewState === "broadcasting") {
      setRequestState("broadcasting");
      setRequestId("MOBILE-PREVIEW");
    }
    if (previewState === "nearby") {
      setRequestState("nearby");
      setRequestId("MOBILE-PREVIEW");
      setNearbyMessage("Preview mode: nearby merchant results and live matching controls are displayed after broadcasting.");
      void loadNearbyMerchants();
    }
  }, []);

  const listenForStatus = (nextRequestId: string) => {
    if (!supabase) return;

    cleanUpChannel();
    setConnectionState("connecting");
    const channel = supabase
      .channel(`float-request:${nextRequestId}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "float_requests",
          filter: `id=eq.${nextRequestId}`,
        },
        (payload) => applyRealtimeUpdate(payload.new as FloatRequest),
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") setConnectionState("live");
        if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          setConnectionState("error");
          setErrorMessage("Live updates are unavailable. Check Realtime is enabled for float_requests.");
        }
      });

    channelRef.current = channel;
  };

  const requestFloat = async () => {
    setErrorMessage("");
    clearNearbyTimer();
    setNearbyMerchants([]);
    setNearbyMessage("");
    setRequestState("broadcasting");
    const nextOtp = Math.floor(1000 + Math.random() * 9000).toString();
    setOtp(nextOtp);

    if (!supabase || !isSupabaseConfigured) {
      setRequestState("error");
      setConnectionState("error");
      setErrorMessage("Add your Supabase URL and anon key in .env before broadcasting a request.");
      return;
    }

    try {
      const { data, error } = await supabase
        .from("float_requests")
        .insert({
          merchant_id: DUMMY_MERCHANT_ID,
          amount: FLOAT_AMOUNT,
          status: "pending",
        })
        .select()
        .single<FloatRequest>();

      if (error) throw error;

      setRequestId(data.id);
      if (data.otp) setOtp(data.otp);
      listenForStatus(data.id);
      void loadNearbyMerchants();
      nearbyTimerRef.current = window.setTimeout(() => {
        setRequestState(resolvePostBroadcastState);
      }, isExerciseMode ? 300 : 2800);
    } catch (error) {
      setRequestState("error");
      setConnectionState("error");
      setErrorMessage(error instanceof Error ? error.message : "Unable to create your float request. Please try again.");
    }
  };

  const retryNearbySearch = () => {
    setNearbyMessage("");
    void loadNearbyMerchants();
    if (connectionState === "error" && requestId) listenForStatus(requestId);
  };

  useEffect(() => {
    if (!isExerciseMode) return;
    const timer = window.setTimeout(() => void requestFloat(), 0);
    return () => window.clearTimeout(timer);
  }, []);

  const resetRequest = () => {
    cleanUpChannel();
    clearNearbyTimer();
    setRequestState("idle");
    setConnectionState("idle");
    setOtp("");
    setRequestId("");
    setErrorMessage("");
    setNearbyMerchants([]);
    setNearbyMessage("");
  };

  const isBusy = requestState === "broadcasting";
  const isNearby = requestState === "nearby";
  const isMatched = requestState === "matched";
  const isCompleted = requestState === "completed";
  const requestReference = requestId ? requestId.slice(0, 8).toUpperCase() : "—";

  return (
    <main className="relative min-h-screen overflow-hidden bg-slate-50 text-slate-900 selection:bg-indigo-100">
      <img
src={assets.locality}
alt=""
        className="pointer-events-none absolute -right-52 -top-16 h-[36rem] w-[64rem] max-w-none opacity-45 mix-blend-multiply"
/>
      <div className="pointer-events-none absolute -left-20 bottom-0 h-72 w-72 rounded-full bg-indigo-100/45 blur-3xl" />

      <div className="relative mx-auto flex min-h-screen max-w-[1390px] flex-col px-4 py-4 sm:px-6 lg:flex-row lg:gap-7 lg:px-8 lg:py-8">
        <aside className="ledger-rail relative overflow-hidden rounded-[1.7rem] border border-white/80 bg-slate-900 p-5 text-white shadow-[0_24px_70px_rgba(15,23,42,0.18)] lg:flex lg:w-[19.5rem] lg:shrink-0 lg:flex-col lg:p-6">
          <img src={assets.sidebar} alt="" className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-10 mix-blend-screen" />
          <div className="relative flex items-center justify-between lg:block">
            <div className="flex items-center gap-3">
              <span className="brand-relay relative flex h-14 w-14 items-center justify-center rounded-[1.1rem] border border-white/30 bg-white p-2.5 shadow-[0_10px_24px_rgba(15,23,42,0.22)]">
<img src={assets.logo} alt="AePS Float Network" className="h-full w-full object-contain" />
              </span>
              <div className="lg:hidden">
                <p className="font-display text-base font-extrabold tracking-tight">AePS Float Network</p>
                <p className="mt-0.5 text-[11px] text-slate-300">Local liquidity relay</p>
              </div>
            </div>
            <span className="flex items-center gap-1.5 rounded-full border border-emerald-300/20 bg-emerald-400/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-200">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" /> Live
            </span>
          </div>

          <div className="relative mt-10 hidden lg:block">
            <p className="font-display text-[1.55rem] font-extrabold leading-tight tracking-[-0.045em]">AePS Float<br />Network</p>
            <p className="mt-3 max-w-[14rem] text-sm leading-6 text-slate-300">Move cash availability as quickly as customer demand.</p>
          </div>

          <div className="relative mt-5 flex items-center gap-2 border-t border-white/10 pt-5 lg:mt-auto lg:block lg:border-0 lg:pt-0">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 text-indigo-200 lg:mb-3">
              <Building2 className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">Merchant desk</p>
              <p className="mt-0.5 text-sm font-bold text-white">Sanjay General Store</p>
            </div>
          </div>
          <p className="relative mt-4 hidden text-xs leading-5 text-slate-400 lg:block">Local cash availability, verified nearby.</p>
        </aside>

        <section className="flex min-w-0 flex-1 flex-col gap-5 pt-5 lg:pt-1">
          <header className="flex items-start justify-between gap-4 px-1 sm:items-center">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-indigo-600">Merchant liquidity desk</p>
              <h1 className="font-display mt-1 text-3xl font-extrabold tracking-[-0.045em] text-slate-900 sm:text-[2.15rem]">Float is one request away.</h1>
            </div>
            <div className="hidden items-center gap-2 rounded-full border border-slate-200 bg-white/80 px-3 py-2 text-xs font-semibold text-slate-600 shadow-sm sm:flex">
              <MapPin className="h-3.5 w-3.5 text-indigo-600" />
              1 km local radius
            </div>
          </header>

          <div className="grid flex-1 gap-5 lg:grid-cols-[minmax(0,1fr)_16rem]">
            <article className={cn("relative min-h-[495px] overflow-hidden rounded-[1.7rem] border p-5 shadow-[0_26px_75px_rgba(100,116,139,0.16)] backdrop-blur-xl sm:p-8", isMatched || isCompleted ? "border-emerald-100 bg-emerald-50/70" : "border-white bg-white/[0.93]")}>
              <div className={cn("absolute inset-x-0 top-0 h-1", isMatched || isCompleted ? "bg-emerald-500" : "bg-indigo-600")} />
              {(isMatched || isCompleted) && <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-emerald-50/70 via-transparent to-white/40" />}
              <div className="absolute -right-12 top-12 h-36 w-36 rounded-full border border-indigo-100" />
              <div className="absolute -right-3 top-21 h-20 w-20 rounded-full border border-indigo-100/70" />

              <div className="relative flex h-full flex-col">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-slate-400">Available float request</p>
                    <p className="font-display mt-2 text-[2.6rem] font-extrabold leading-none tracking-[-0.06em] text-slate-900 sm:text-[3.2rem]">{INDIAN_CURRENCY.format(FLOAT_AMOUNT)}</p>
                  </div>
                  <span className={cn(
                    "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.11em]",
                    isMatched || isCompleted ? "bg-emerald-50 text-emerald-700" : isBusy ? "bg-indigo-50 text-indigo-700" : isNearby ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-500",
                  )}>
                    {isMatched || isCompleted ? <BadgeCheck className="h-3.5 w-3.5" /> : isBusy ? <Radio className="h-3.5 w-3.5" /> : isNearby ? <MapPin className="h-3.5 w-3.5" /> : <CircleDot className="h-3.5 w-3.5" />}
                    {isMatched || isCompleted ? "Match secured" : isBusy ? "Broadcasting" : isNearby ? "Nearby desks" : "Ready"}
                  </span>
                </div>

                {requestState === "idle" || requestState === "error" ? (
                  <div className="reveal relative mt-14 max-w-xl">
                    <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 ring-8 ring-indigo-50/60">
                      <HandCoins className="h-7 w-7" strokeWidth={1.8} />
                    </div>
                    <h2 className="font-display text-2xl font-extrabold tracking-[-0.04em] text-slate-900">Keep your counter moving.</h2>
                    <p className="mt-3 max-w-md text-sm leading-6 text-slate-500">Request surplus cash from verified shops nearby. Your broadcast stays within the local 1 km network.</p>
                    {errorMessage && (
                      <div className="mt-6 flex max-w-lg gap-3 rounded-2xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <p>{errorMessage}</p>
                      </div>
                    )}
                    <Button
                      onClick={requestFloat}
                      className="relay-action mt-8 h-auto w-full max-w-md rounded-2xl bg-indigo-600 px-5 py-4 text-sm font-extrabold text-white transition-all duration-200 hover:bg-indigo-700 active:scale-[0.97]"
>
                      Request {INDIAN_CURRENCY.format(FLOAT_AMOUNT)} Float <ArrowUpRight className="ml-2 h-4 w-4" />
                    </Button>
                    <div className="ledger-surface mt-8 grid max-w-md grid-cols-3 overflow-hidden rounded-2xl border border-slate-100 bg-white/60">
                      <div className="border-r border-slate-100 px-3 py-3.5"><p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-slate-400">Relay radius</p><p className="mt-1 font-display text-sm font-extrabold tabular-nums text-slate-800">1.0 km</p></div>
                      <div className="border-r border-slate-100 px-3 py-3.5"><p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-slate-400">Handover</p><p className="mt-1 font-display text-sm font-extrabold tabular-nums text-slate-800">4 digits</p></div>
                      <div className="px-3 py-3.5"><p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-slate-400">Desk state</p><p className="mt-1 font-display text-sm font-extrabold text-indigo-700">Standing by</p></div>
                    </div>
                  </div>
                ) : isBusy ? (
                  <div className="reveal relative mt-8 flex flex-1 flex-col items-center justify-center text-center">
                    <div className="relative flex h-44 w-44 items-center justify-center">
                      <span className="status-beacon absolute inset-4 rounded-full border border-indigo-200" />
                      <img src={assets.broadcast} alt="Broadcasting to nearby shops" className="h-40 w-40 object-contain" />
                      <span className="absolute flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg"><Radio className="h-5 w-5" /></span>
                    </div>
                    <h2 className="font-display mt-6 text-2xl font-extrabold tracking-[-0.04em] text-slate-900">Broadcasting to local shops</h2>
                    <p className="mt-3 max-w-sm text-sm leading-6 text-slate-500">Looking for surplus cash within a 1 km radius. Keep this screen open for the live match signal.</p>
                    <div className="mt-6 flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3.5 py-2 text-xs font-bold text-indigo-700">
                      <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                      Request #{requestReference}
                    </div>
                    <Button disabled className="mt-6 h-auto w-full max-w-md rounded-2xl bg-indigo-100 px-5 py-4 text-sm font-extrabold text-indigo-700 opacity-100">
                      <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> Broadcasting to surplus shops within 1km...
                    </Button>
                  </div>
                ) : isNearby ? (
                  <div className="reveal relative mt-6 flex flex-1 flex-col justify-center">
                    <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.11em] text-amber-700"><MapPin className="h-3.5 w-3.5" /> Nearby relay options</span>
                    <h2 className="font-display mt-4 text-3xl font-extrabold tracking-[-0.05em] text-slate-900">Your request is now visible nearby.</h2>
                    <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">Keep this desk open while neighbouring merchants review the request. A confirmed response will switch this screen to the handover step automatically.</p>
                    <div className="mt-7 grid gap-3 sm:grid-cols-2">
                      {nearbyMerchants.map((merchant) => (
                        <div key={merchant.id} className="rounded-2xl border border-slate-200 bg-white/80 p-4 shadow-sm">
                          <div className="flex items-start justify-between gap-3"><div><p className="text-sm font-extrabold text-slate-900">{merchant.name}</p><p className="mt-1 text-xs text-slate-500">{merchant.distanceKm == null ? "Within the local relay network" : `${merchant.distanceKm.toFixed(1)} km from your desk`}</p></div><span className="rounded-full bg-slate-100 px-2 py-1 text-[9px] font-extrabold uppercase tracking-[0.12em] text-slate-600">{merchant.status === "active" ? "Can respond" : "Checking"}</span></div>
                          <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3 text-[11px] font-semibold text-indigo-700"><Radio className="h-3.5 w-3.5" /> Request delivered to this desk</div>
                        </div>
                      ))}
                    </div>
                    {nearbyMessage && <div className="mt-5 flex max-w-xl gap-3 rounded-2xl border border-amber-100 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-800"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /><p>{nearbyMessage}</p></div>}
                    <div className="mt-6 flex flex-wrap gap-3"><Button disabled className="h-auto rounded-2xl bg-indigo-100 px-5 py-3.5 text-sm font-extrabold text-indigo-700 opacity-100"><LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> Listening for a live acceptance…</Button><Button onClick={retryNearbySearch} variant="outline" className="h-auto rounded-2xl border-indigo-200 bg-white px-4 py-3.5 text-xs font-extrabold text-indigo-700 hover:bg-indigo-50">Refresh nearby desks</Button><Button onClick={resetRequest} variant="outline" className="h-auto rounded-2xl border-slate-200 bg-white px-4 py-3.5 text-xs font-extrabold text-slate-700 hover:bg-slate-50">Cancel this request</Button></div>
                  </div>
                ) : (
                  <div className="reveal relative mt-7 flex flex-1 flex-col justify-center">
                    <div className="grid items-center gap-6 md:grid-cols-[auto_1fr]">
                      <img src={assets.handover} alt="Verified handover token" className="mx-auto h-36 w-36 object-contain md:mx-0" />
                      <div>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.11em] text-emerald-700"><BadgeCheck className="h-3.5 w-3.5" /> {isCompleted ? "Handover verified" : "Nearby match found"}</span>
                        <h2 className="font-display mt-4 text-3xl font-extrabold tracking-[-0.05em] text-emerald-700">{isCompleted ? "Handover complete." : "Match found!"}</h2>
                        <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">{isCompleted ? "Your float request has been marked complete. You can create another request when you need it." : "Prepare the physical cash handover. Confirm this token with the matching merchant at the counter."}</p>
                      </div>
                    </div>
                    {!isCompleted && (
                      <div className="mt-8 rounded-[1.35rem] border border-emerald-100 bg-emerald-50/70 p-5 sm:p-6">
                        <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-emerald-700">Your handover token</p>
                        <div className="mt-4 flex gap-2.5 sm:gap-3.5" aria-label={`One-time passcode ${otp}`}>
                          {otp.split("").map((digit, index) => (
                            <span key={`${digit}-${index}`} className="font-display flex h-14 w-12 items-center justify-center rounded-xl border border-emerald-200 bg-white text-2xl font-extrabold tracking-tight text-emerald-700 shadow-sm sm:h-16 sm:w-14">{digit}</span>
                          ))}
                        </div>
                        <div className="mt-5 flex items-center gap-2 text-xs font-semibold text-emerald-800"><ShieldCheck className="h-4 w-4" /> Share only when the physical cash is ready to change hands.</div>
                      </div>
                    )}
                    <Button onClick={resetRequest} variant="outline" className="mt-7 h-auto w-fit rounded-xl border-slate-200 bg-white px-4 py-2.5 text-xs font-extrabold text-slate-700 shadow-sm transition-all duration-200 hover:bg-slate-50 active:scale-[0.97]">Create a new request</Button>
                  </div>
                )}

                <div className="relative mt-auto flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="flex items-center gap-2 text-xs font-medium text-slate-400"><Clock3 className="h-3.5 w-3.5" /> Designed for a quick counter handover</p>
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">Request ref: {requestReference}</p>
                </div>
              </div>
            </article>

            <aside className="rounded-[1.7rem] border border-white bg-white/80 p-5 shadow-[0_18px_55px_rgba(100,116,139,0.12)] backdrop-blur-xl sm:p-6 lg:flex lg:flex-col">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-slate-400">Request lifecycle</p>
                  <h2 className="font-display mt-1 text-lg font-extrabold tracking-[-0.035em] text-slate-900">One clear path</h2>
                </div>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600"><HandCoins className="h-4 w-4" /></span>
              </div>
              <div className="mt-7"><StateTrail state={requestState} /></div>
              <div className={cn("mt-8 rounded-2xl border px-4 py-3.5", connectionState === "live" ? "border-emerald-100 bg-emerald-50/70" : connectionState === "error" ? "border-rose-100 bg-rose-50" : "border-slate-100 bg-slate-50")}>
                <div className="flex items-center gap-2">
                  {connectionState === "live" ? <Wifi className="h-4 w-4 text-emerald-600" /> : connectionState === "error" ? <WifiOff className="h-4 w-4 text-rose-600" /> : <Wifi className="h-4 w-4 text-slate-400" />}
<p className={cn("text-xs font-extrabold", connectionState === "live" ? "text-emerald-700" : connectionState === "error" ? "text-rose-700" : "text-slate-600")}>{connectionState === "live" ? "Live updates connected" : connectionState === "connecting" ? "Connecting to live updates" : connectionState === "error" ? "Live connection unavailable" : "Ready for a live request"}</p>
</div>
                <p className="mt-1.5 text-[11px] leading-5 text-slate-500">{connectionState === "live" ? "Your local match will appear here as soon as it responds." : "Ready to listen for nearby shops after your request is broadcast."}</p>
</div>
              <div className="mt-5 flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2.5 text-[11px] font-semibold text-slate-500"><MapPin className="h-3.5 w-3.5 text-indigo-600" /> Serving shops in your immediate area</div>
            </aside>
          </div>
        </section>
      </div>
    </main>
  );
}
