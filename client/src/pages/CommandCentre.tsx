import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, ArrowUpRight, CheckCircle2, Clock3, ExternalLink, KeyRound, Search, ShieldCheck, SlidersHorizontal, RefreshCw, X, Ship } from "lucide-react";

type QueueItem = {
  id: string; name: string; status: string; automationState?: string; priority?: string;
  nextAction?: string; followUpDue?: string; updatedAt?: string; url?: string;
};
type Client = QueueItem & { contactPerson?: string; track?: string; orgType?: string; dominantGap?: string; phone?: string; email?: string; whatsapp?: string };
type Summary = { totals: { all: number; new: number; discovery: number; proposals: number; active: number; highPriority: number; needsAttention: number; waiting: number }; attention: QueueItem[]; generatedAt: string };
type ClientAction = "ready" | "waiting" | "due" | "park" | "snooze";

export default function CommandCentre() {
  const [token, setToken] = useState(() => sessionStorage.getItem("firstline_ops_token") || "");
  const [draftToken, setDraftToken] = useState(token);
  const [data, setData] = useState<Summary | null>(null);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [automationState, setAutomationState] = useState("");
  const [selected, setSelected] = useState<Client | null>(null);
  const [actionLoading, setActionLoading] = useState<ClientAction | null>(null);
  const [actionError, setActionError] = useState("");

  async function load(activeToken = token) {
    if (!activeToken) return;
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/ops/summary", { headers: { Authorization: `Bearer ${activeToken}` }, cache: "no-store" });
      if (!response.ok) throw new Error(response.status === 401 ? "Invalid operations key." : "Unable to load the command centre.");
      setData((await response.json()) as Summary);
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to load the command centre."); }
    finally { setLoading(false); }
  }

  async function searchClients(activeToken = token) {
    if (!activeToken) return;
    setSearchLoading(true);
    try {
      const params = new URLSearchParams({ q: query, limit: "100" });
      if (status) params.set("status", status);
      if (priority) params.set("priority", priority);
      if (automationState) params.set("automationState", automationState);
      const response = await fetch(`/api/ops/clients?${params}`, { headers: { Authorization: `Bearer ${activeToken}` }, cache: "no-store" });
      if (!response.ok) throw new Error(response.status === 401 ? "Invalid operations key." : "Unable to search clients.");
      setClients((await response.json()).clients ?? []);
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to search clients."); }
    finally { setSearchLoading(false); }
  }

  function unlock() { const next = draftToken.trim(); if (!next) return; sessionStorage.setItem("firstline_ops_token", next); setToken(next); load(next); searchClients(next); }

  function logout() {
    sessionStorage.removeItem("firstline_ops_token");
    setToken(""); setDraftToken(""); setData(null); setClients([]); setSelected(null);
    setError(""); setActionError("");
  }

  async function applyAction(action: ClientAction) {
    if (!token || !selected || actionLoading) return;
    if (action === "park" && !window.confirm("Park this client and stop automated follow-up?")) return;
    setActionLoading(action); setActionError("");
    try {
      const response = await fetch("/api/ops/action", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ pageId: selected.id, action }),
      });
      if (!response.ok) throw new Error(response.status === 401 ? "Operations key expired. Sign in again." : "The client record was not updated. Please retry.");
      setSelected(null);
      await Promise.all([load(token), searchClients(token)]);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "The client record was not updated.");
    } finally { setActionLoading(null); }
  }
  useEffect(() => { if (token) { load(token); searchClients(token); } }, []);
  useEffect(() => { if (!token) return; const timer = window.setTimeout(() => searchClients(token), query ? 250 : 0); return () => window.clearTimeout(timer); }, [query, status, priority, automationState]);

  const cards = useMemo(() => data ? [["Needs attention", data.totals.needsAttention, "Follow-up or review required"], ["High priority", data.totals.highPriority, "Strongest opportunities"], ["Waiting", data.totals.waiting, "Waiting for a response"], ["Active", data.totals.active, "Currently in delivery"]] : [], [data]);

  if (!token || !data) return (
    <main className="min-h-screen bg-[#0D2037] px-5 py-12 text-white sm:px-8"><div className="mx-auto max-w-lg pt-16"><div className="mb-8 flex items-center gap-3"><span className="grid h-11 w-11 place-items-center bg-[#B8121C]"><ShieldCheck size={21} /></span><div><p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#F5B8BB]">FirstLine</p><h1 className="font-display text-3xl">Command Centre</h1></div></div><div className="border border-white/15 bg-white/5 p-6 backdrop-blur"><KeyRound size={20} className="text-[#F5B8BB]" /><h2 className="mt-4 text-xl font-extrabold">Private operations access</h2><p className="mt-2 text-sm leading-6 text-slate-300">Enter the private FIRSTLINE_OPS_SECRET configured for FirstLine. This key stays in your browser session and is never stored in the codebase.</p><input value={draftToken} onChange={(e) => setDraftToken(e.target.value)} onKeyDown={(e) => e.key === "Enter" && unlock()} type="password" placeholder="Operations key" className="mt-5 w-full border border-white/15 bg-black/20 px-4 py-3 text-sm outline-none focus:border-[#E14C53]" /><button onClick={unlock} disabled={!draftToken.trim() || loading} className="mt-3 flex w-full items-center justify-center gap-2 bg-[#B8121C] px-4 py-3 text-sm font-extrabold disabled:opacity-50">{loading ? <RefreshCw className="animate-spin" size={17} /> : <ArrowUpRight size={17} />} Open Command Centre</button>{error && <p className="mt-4 text-sm text-[#F5B8BB]">{error}</p>}</div></div></main>
  );

  return <main className="min-h-screen bg-[#F8F6F1] text-[#0D2037]">
    <header className="border-b border-[#D8D4CC] bg-[#0D2037] px-5 py-5 text-white sm:px-8"><div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4"><div><p className="text-[0.6rem] font-extrabold uppercase tracking-[0.18em] text-[#F5B8BB]">Hubil Group System</p><h1 className="font-display text-3xl tracking-[-0.04em]">FirstLine Command Centre</h1></div><div className="flex items-center gap-2"><a href="/ops/trade" className="inline-flex items-center gap-2 border border-white/20 px-3 py-2 text-xs font-bold hover:bg-white/10"><Ship size={15}/> Trade desk</a><button onClick={() => { load(); searchClients(); }} className="inline-flex items-center gap-2 border border-white/20 px-3 py-2 text-xs font-bold hover:bg-white/10" disabled={loading || searchLoading}>{loading || searchLoading ? <RefreshCw className="animate-spin" size={15} /> : <RefreshCw size={15} />} Refresh</button><button onClick={logout} className="border border-white/20 px-3 py-2 text-xs font-bold hover:bg-white/10">Sign out</button></div></div></header>
    <div className="mx-auto max-w-[1400px] px-5 py-8 sm:px-8 lg:py-10">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{cards.map(([label, value, note]) => <article key={label as string} className="border border-[#D8D4CC] bg-white p-5"><p className="text-[0.62rem] font-extrabold uppercase tracking-[0.16em] text-[#526174]">{label}</p><p className="mt-3 font-display text-4xl">{value}</p><p className="mt-1 text-xs text-[#526174]">{note}</p></article>)}</div>

      <section className="mt-8 border border-[#D8D4CC] bg-white"><div className="border-b border-[#D8D4CC] px-5 py-4"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-[0.6rem] font-extrabold uppercase tracking-[0.16em] text-[#B8121C]">Client intelligence</p><h2 className="mt-1 text-xl font-extrabold">Search clients</h2></div><span className="text-xs text-[#526174]">{clients.length} result{clients.length === 1 ? "" : "s"}</span></div><div className="mt-4 grid gap-2 lg:grid-cols-[1fr_150px_150px_190px_auto]"><label className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#526174]" size={17} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Name, contact, phone, email, track…" className="w-full border border-[#D8D4CC] bg-[#F8F6F1] py-3 pl-10 pr-3 text-sm outline-none focus:border-[#0D2037]" /></label><select value={status} onChange={(e) => setStatus(e.target.value)} className="border border-[#D8D4CC] bg-[#F8F6F1] px-3 py-3 text-sm outline-none"><option value="">All stages</option><option>Lead</option><option>Briefed</option><option>Discovery</option><option>Proposal</option><option>Active</option><option>Delivered</option></select><select value={priority} onChange={(e) => setPriority(e.target.value)} className="border border-[#D8D4CC] bg-[#F8F6F1] px-3 py-3 text-sm outline-none"><option value="">All priority</option><option>High</option><option>Medium</option><option>Watch</option></select><select value={automationState} onChange={(e) => setAutomationState(e.target.value)} className="border border-[#D8D4CC] bg-[#F8F6F1] px-3 py-3 text-sm outline-none"><option value="">All automation</option><option>Needs review</option><option>Ready for human</option><option>Waiting for reply</option><option>Follow-up due</option><option>Parked</option><option>Active</option></select>{(query || status || priority || automationState) && <button onClick={() => { setQuery(""); setStatus(""); setPriority(""); setAutomationState(""); }} className="inline-flex items-center justify-center gap-1 border border-[#D8D4CC] px-3 py-2 text-xs font-bold hover:bg-[#F8F6F1]"><X size={14} /> Clear</button>}</div></div>
        {searchLoading ? <div className="px-5 py-10 text-center text-sm text-[#526174]"><RefreshCw className="mx-auto animate-spin" size={20} /><p className="mt-2">Searching client records…</p></div> : clients.length === 0 ? <div className="px-5 py-10 text-center"><SlidersHorizontal className="mx-auto" size={25} /><p className="mt-3 font-bold">No matching clients</p><p className="mt-1 text-sm text-[#526174]">Try a different name, contact detail, stage or priority.</p></div> : <div className="divide-y divide-[#D8D4CC]">{clients.map((client) => <button key={client.id} onClick={() => setSelected(client)} className="grid w-full gap-3 px-5 py-4 text-left transition hover:bg-[#F8F6F1] lg:grid-cols-[1.2fr_0.8fr_0.8fr_1.4fr_auto] lg:items-center"><div><p className="font-extrabold">{client.name || "Unnamed client"}</p><p className="mt-1 text-xs text-[#526174]">{client.contactPerson || client.email || client.phone || "No contact detail"}</p></div><span className="text-xs font-bold">{client.status || "—"}</span><span className="text-xs font-bold">{client.priority || "—"}</span><p className="text-xs text-[#526174]">{client.nextAction || client.track || "Review client record"}</p><ArrowUpRight size={17} /></button>)}</div>}
      </section>

      <section className="mt-8 border border-[#D8D4CC] bg-white"><div className="flex items-center justify-between border-b border-[#D8D4CC] px-5 py-4"><div><p className="text-[0.6rem] font-extrabold uppercase tracking-[0.16em] text-[#B8121C]">Today</p><h2 className="mt-1 text-xl font-extrabold">Attention queue</h2></div><span className="text-xs text-[#526174]">Updated {new Date(data.generatedAt).toLocaleString()}</span></div>{data.attention.length === 0 ? <div className="px-5 py-12 text-center"><CheckCircle2 className="mx-auto" size={28} /><p className="mt-3 font-bold">Nothing needs attention.</p><p className="mt-1 text-sm text-[#526174]">The autopilot has no overdue work in the current queue.</p></div> : <div className="divide-y divide-[#D8D4CC]">{data.attention.map((item) => <article key={item.id} className="grid gap-4 px-5 py-5 lg:grid-cols-[1fr_1.2fr_auto] lg:items-center"><div><div className="flex flex-wrap items-center gap-2"><h3 className="font-extrabold">{item.name}</h3>{item.priority && <span className="border border-[#E14C53]/30 bg-[#FFF1F1] px-2 py-1 text-[0.58rem] font-extrabold uppercase text-[#B8121C]">{item.priority}</span>}</div><p className="mt-1 text-xs text-[#526174]">{item.status}{item.automationState ? ` · ${item.automationState}` : ""}</p></div><p className="text-sm leading-6 text-[#526174]"><span className="font-bold text-[#0D2037]">Next:</span> {item.nextAction || "Review client record"}</p><div className="inline-flex items-center gap-2 text-xs font-bold text-[#526174]"><Clock3 size={15} /> {item.followUpDue ? new Date(item.followUpDue).toLocaleDateString() : "Due now"}</div></article>)}</div>}</section>
      <div className="mt-6 flex items-center gap-2 text-xs text-[#526174]"><AlertTriangle size={14} /> External client messages remain human-approved.</div>
    </div>

    {selected && <div className="fixed inset-0 z-50 bg-black/40 p-4" onClick={() => setSelected(null)}><aside onClick={(e) => e.stopPropagation()} className="ml-auto h-full w-full max-w-xl overflow-y-auto bg-white p-6 shadow-2xl sm:p-8"><div className="flex items-start justify-between gap-4"><div><p className="text-[0.6rem] font-extrabold uppercase tracking-[0.16em] text-[#B8121C]">Client record</p><h2 className="mt-1 font-display text-3xl">{selected.name || "Unnamed client"}</h2></div><button onClick={() => setSelected(null)} className="border border-[#D8D4CC] p-2"><X size={18} /></button></div><div className="mt-6 grid gap-3 sm:grid-cols-2">{[["Stage", selected.status], ["Priority", selected.priority], ["Automation", selected.automationState], ["Track", selected.track], ["Contact", selected.contactPerson], ["Organisation", selected.orgType], ["Gap", selected.dominantGap], ["Phone", selected.phone], ["WhatsApp", selected.whatsapp], ["Email", selected.email]].map(([label, value]) => value ? <div key={label} className="border border-[#D8D4CC] p-4"><p className="text-[0.58rem] font-extrabold uppercase tracking-[0.14em] text-[#526174]">{label}</p><p className="mt-1 text-sm font-bold break-words">{value}</p></div> : null)}</div><div className="mt-5 border border-[#D8D4CC] bg-[#F8F6F1] p-5"><p className="text-[0.58rem] font-extrabold uppercase tracking-[0.14em] text-[#526174]">Next action</p><p className="mt-2 text-sm leading-6">{selected.nextAction || "Review client record"}</p></div><div className="mt-5 border border-[#D8D4CC] p-5"><p className="text-[0.58rem] font-extrabold uppercase tracking-[0.14em] text-[#526174]">Operator actions</p><p className="mt-1 text-xs leading-5 text-[#526174]">These update the client’s operational state in Notion. They do not send messages.</p><div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">{([{ action: "ready", label: "Ready for human" }, { action: "waiting", label: "Waiting for reply" }, { action: "due", label: "Follow-up due" }, { action: "snooze", label: "Snooze 7 days" }, { action: "park", label: "Park client" }] as { action: ClientAction; label: string }[]).map(({ action, label }) => <button key={action} onClick={() => applyAction(action)} disabled={Boolean(actionLoading)} className="border border-[#D8D4CC] px-3 py-3 text-xs font-extrabold transition hover:border-[#0D2037] hover:bg-[#F8F6F1] disabled:opacity-50">{actionLoading === action ? "Updating…" : label}</button>)}</div>{actionError && <p className="mt-3 text-xs font-bold text-[#B8121C]">{actionError}</p>}</div>{selected.url && <a href={selected.url} target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-2 bg-[#0D2037] px-4 py-3 text-sm font-extrabold text-white">Open Notion record <ExternalLink size={16} /></a>}</aside></div>}
  </main>;
}
