import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowUpRight, Check, ClipboardList, FileCheck2, LockKeyhole, RefreshCw, Search, ShieldAlert, X } from "lucide-react";

type Transaction = {
  id: string; url: string; reference: string; name: string; clientName: string; company: string;
  contact: string; email: string; phone: string; direction: string; service: string; goods: string;
  origin: string; destination: string; route: string; shipmentSize: string; timeline: string;
  stage: string; priority: string; documentsStatus: string; authorityStatus: string; riskFlags: string[];
  nextAction: string; followUpDate: string; internalNotes: string; consent: boolean; updatedAt: string;
};

const stages = ["Enquiry", "Qualification", "Document review", "Quotation", "Client approval", "Engagement", "Processing", "Clearance / export completion", "Delivery", "Reconciliation", "Compliance hold", "Closed", "Rejected", "Cancelled"];
const authorityOptions = ["Not checked", "Verification pending", "Verified", "Partner verification pending", "Partner verified", "Not authorised", "On hold"];
const documentOptions = ["Not received", "Partially received", "Under review", "Complete", "Exception"];
const riskOptions = ["Restricted / prohibited goods", "Permit required", "Classification uncertain", "Origin concern", "Value / invoice concern", "Document inconsistency", "Counterparty verification", "Payment concern", "Partner dependency"];
const securedStages = new Set(["Engagement", "Processing", "Clearance / export completion", "Delivery", "Reconciliation", "Closed"]);

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="grid gap-2 text-[10px] font-extrabold uppercase tracking-[.14em] text-[#637083]">{label}{children}</label>;
}
const control = "min-h-11 w-full border border-[#D9DEE5] bg-white px-3 text-sm text-[#10263B] outline-none focus:border-[#B8121C] focus:ring-2 focus:ring-[#B8121C]/10";

export default function TradeOperations() {
  const [token, setToken] = useState(() => sessionStorage.getItem("firstline_ops_token") || "");
  const [draftToken, setDraftToken] = useState("");
  const [items, setItems] = useState<Transaction[]>([]);
  const [truncated, setTruncated] = useState(false);
  const [selected, setSelected] = useState<Transaction | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [stageFilter, setStageFilter] = useState("");
  const [form, setForm] = useState({ stage: "", authorityStatus: "", documentsStatus: "", priority: "", riskFlags: [] as string[], nextAction: "", followUpDate: "", internalNote: "" });

  async function load(activeToken = token) {
    if (!activeToken) return;
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/ops/trade-transactions", { headers: { Authorization: `Bearer ${activeToken}` }, cache: "no-store" });
      if (!response.ok) throw new Error(response.status === 401 ? "Operations key expired. Sign in again." : response.status === 503 ? "Trade storage is not connected yet." : "Could not load trade transactions.");
      const body = await response.json();
      setItems(body.transactions ?? []);
      setTruncated(Boolean(body.truncated));
    } catch (err) { setError(err instanceof Error ? err.message : "Could not load trade transactions."); }
    finally { setLoading(false); }
  }

  function unlock() {
    const value = draftToken.trim();
    if (!value) return;
    sessionStorage.setItem("firstline_ops_token", value);
    setToken(value);
    load(value);
  }

  function logout() {
    sessionStorage.removeItem("firstline_ops_token");
    setToken(""); setDraftToken(""); setItems([]); setTruncated(false); setSelected(null);
  }

  function open(item: Transaction) {
    setSelected(item);
    setForm({
      stage: item.stage, authorityStatus: item.authorityStatus, documentsStatus: item.documentsStatus,
      priority: item.priority, riskFlags: item.riskFlags, nextAction: item.nextAction,
      followUpDate: item.followUpDate, internalNote: "",
    });
  }

  function toggleRisk(value: string) {
    setForm(current => ({ ...current, riskFlags: current.riskFlags.includes(value) ? current.riskFlags.filter(x => x !== value) : [...current.riskFlags, value] }));
  }

  async function save() {
    if (!selected || !token || saving) return;
    setSaving(true); setError("");
    try {
      const response = await fetch("/api/ops/trade-transactions", {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          pageId: selected.id, stage: form.stage, authorityStatus: form.authorityStatus,
          documentsStatus: form.documentsStatus, priority: form.priority, riskFlags: form.riskFlags,
          nextAction: form.nextAction, followUpDate: form.followUpDate || null,
          ...(form.internalNote.trim() ? { internalNote: form.internalNote.trim() } : {}),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Update failed.");
      setSelected(null);
      await load();
    } catch (err) { setError(err instanceof Error ? err.message : "Update failed."); }
    finally { setSaving(false); }
  }

  useEffect(() => { if (token) load(token); }, []);


  const visibleItems = useMemo(() => items.filter(item => (!stageFilter || item.stage === stageFilter) && (!query || [item.reference, item.name, item.clientName, item.company, item.goods, item.origin, item.destination, item.contact].join(" ").toLowerCase().includes(query.toLowerCase()))), [items, query, stageFilter]);

  const counts = useMemo(() => ({
    open: items.filter(x => !["Closed", "Rejected", "Cancelled"].includes(x.stage)).length,
    review: items.filter(x => ["Enquiry", "Qualification", "Document review"].includes(x.stage)).length,
    held: items.filter(x => x.stage === "Compliance hold" || x.authorityStatus === "On hold" || x.documentsStatus === "Exception" || x.riskFlags.length > 0).length,
    active: items.filter(x => ["Engagement", "Processing", "Clearance / export completion", "Delivery", "Reconciliation"].includes(x.stage)).length,
  }), [items]);

  if (!token) return <main className="min-h-screen bg-[#0D2037] px-5 py-12 text-white"><div className="mx-auto max-w-md pt-16"><a href="/ops" className="inline-flex items-center gap-2 text-xs font-bold text-white/60 hover:text-white"><ArrowLeft size={15}/> FirstLine Command Centre</a><div className="mt-8 border border-white/15 bg-white/5 p-7"><LockKeyhole className="text-[#E9B8A5]" size={24}/><p className="mt-5 text-[10px] font-extrabold uppercase tracking-[.2em] text-[#E9B8A5]">Private trade operations</p><h1 className="mt-2 font-display text-3xl">Transaction desk</h1><p className="mt-3 text-sm leading-6 text-white/60">Use the same private operations key as the FirstLine Command Centre. Access is not enabled until the trade database is connected.</p><input type="password" value={draftToken} onChange={e=>setDraftToken(e.target.value)} onKeyDown={e=>e.key==="Enter"&&unlock()} placeholder="Operations key" className="mt-6 min-h-12 w-full border border-white/20 bg-black/20 px-4 text-sm outline-none focus:border-[#E9B8A5]"/><button onClick={unlock} disabled={!draftToken.trim()||loading} className="mt-3 min-h-12 w-full bg-[#B8121C] text-sm font-bold disabled:opacity-50">Open transaction desk</button>{error&&<p className="mt-4 text-sm text-[#F5B8BB]">{error}</p>}</div></div></main>;

  return <main className="min-h-screen bg-[#F4F3EF] text-[#10263B]">
    <header className="bg-[#0D2037] px-5 py-5 text-white sm:px-8"><div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4"><div><a href="/ops" className="mb-2 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.16em] text-white/55 hover:text-white"><ArrowLeft size={13}/> Command Centre</a><p className="text-[10px] font-extrabold uppercase tracking-[.2em] text-[#E9B8A5]">Hubil Group · Import / Export</p><h1 className="font-display text-3xl sm:text-4xl">Transaction desk</h1></div><div className="flex gap-2"><button onClick={()=>load()} disabled={loading} className="inline-flex min-h-10 items-center gap-2 border border-white/20 px-3 text-xs font-bold hover:bg-white/10 disabled:opacity-50">{loading?<RefreshCw className="animate-spin" size={14}/>:<RefreshCw size={14}/>} Refresh</button><button onClick={logout} className="min-h-10 border border-white/20 px-3 text-xs font-bold hover:bg-white/10">Sign out</button></div></div></header>
    <div className="mx-auto max-w-[1440px] px-5 py-8 sm:px-8">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{[["Open enquiries",counts.open,"All non-terminal work"],["Early review",counts.review,"Qualification and document checks"],["Risk / hold",counts.held,"Requires human attention"],["In delivery",counts.active,"Authority-gated stages"]].map(([label,value,note])=><article key={label} className="border border-[#D9DEE5] bg-white p-4 sm:p-5"><p className="text-[9px] font-extrabold uppercase tracking-[.14em] text-[#637083]">{label}</p><p className="mt-2 font-display text-3xl sm:text-4xl">{value}</p><p className="mt-1 text-[10px] leading-4 text-[#75808D]">{note}</p></article>)}</div>
      <section className="mt-6 border border-[#D9DEE5] bg-white">
        <div className="flex flex-col gap-3 border-b border-[#E5E8EB] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"><div><p className="text-[9px] font-extrabold uppercase tracking-[.18em] text-[#B8121C]">Operational register</p><h2 className="mt-1 text-lg font-extrabold">Trade transactions <span className="ml-1 text-xs font-medium text-[#75808D]">{items.length}</span></h2></div><div className="grid gap-2 sm:grid-cols-[minmax(220px,1fr)_210px]"><label className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#75808D]" size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search reference, client or goods" className="min-h-11 w-full border border-[#D9DEE5] bg-[#F8F8F6] pl-9 pr-3 text-xs outline-none focus:border-[#10263B]"/></label><select value={stageFilter} onChange={e=>setStageFilter(e.target.value)} className={control}><option value="">All stages</option>{stages.map(stage=><option key={stage}>{stage}</option>)}</select></div></div>
        {error&&<div role="alert" className="m-4 border border-[#B8121C]/20 bg-[#FFF5F4] p-3 text-xs text-[#A51C25]">{error}</div>}
        {loading&&items.length===0?<div className="py-16 text-center text-sm text-[#75808D]"><RefreshCw className="mx-auto animate-spin" size={20}/><p className="mt-3">Loading the register…</p></div>:items.length===0?<div className="px-6 py-16 text-center"><ClipboardList className="mx-auto text-[#9AA4AE]" size={30}/><h3 className="mt-4 font-bold">{query || stageFilter ? "No matching transactions" : "No trade enquiries yet"}</h3><p className="mt-2 text-sm text-[#75808D]">{query || stageFilter ? "Try clearing the search or stage filter." : "New public enquiries will appear here once the database integration is connected."}</p></div>:<div className="divide-y divide-[#E5E8EB]">{visibleItems.map(item=><button key={item.id} onClick={()=>open(item)} className="grid w-full gap-3 px-4 py-4 text-left transition hover:bg-[#F8F8F6] sm:px-5 lg:grid-cols-[1.1fr_1fr_.8fr_.8fr_1fr_auto] lg:items-center"><div><p className="text-[10px] font-extrabold text-[#B8121C]">{item.reference||"Pending reference"}</p><p className="mt-1 text-sm font-extrabold">{item.clientName||item.company||"Unnamed client"}</p><p className="mt-1 text-xs text-[#75808D]">{item.company||item.contact}</p></div><div><p className="text-sm font-semibold">{item.goods}</p><p className="mt-1 text-xs text-[#75808D]">{item.direction} · {item.origin||"Origin unknown"} → {item.destination}</p></div><span className="text-xs font-semibold">{item.stage}</span><span className="text-xs text-[#637083]">{item.authorityStatus}</span><span className="text-xs text-[#637083]">{item.nextAction||"Review transaction"}</span><ArrowUpRight size={16} className="text-[#8B96A1]"/></button>)}</div>}
        {items.length>0&&<div className="border-t border-[#E5E8EB] px-5 py-3 text-[10px] text-[#75808D]">{truncated ? `Showing the first ${items.length} records. The register has more records; narrow the view or review in Notion.` : `Showing all ${items.length} records in the register.`} {visibleItems.length !== items.length ? ` ${visibleItems.length} match the current filters.` : ""}</div>}
      </section>
      <p className="mt-4 flex items-center gap-2 text-[10px] text-[#75808D]"><ShieldAlert size={14}/> Moving into engagement or processing requires verified Hubil or partner authority. All client-facing commitments remain human-approved.</p>
    </div>

    {selected&&<div className="fixed inset-0 z-50 bg-[#071827]/55 p-0 sm:p-4" onClick={()=>setSelected(null)}><aside role="dialog" aria-modal="true" aria-label="Trade transaction details" onClick={e=>e.stopPropagation()} className="ml-auto flex h-full w-full max-w-2xl flex-col bg-[#F8F8F6] shadow-2xl"><div className="flex items-start justify-between border-b border-[#D9DEE5] bg-white p-5 sm:p-7"><div><p className="text-[9px] font-extrabold uppercase tracking-[.18em] text-[#B8121C]">{selected.reference||"Trade transaction"}</p><h2 className="mt-2 font-display text-2xl sm:text-3xl">{selected.clientName||selected.company||"Client enquiry"}</h2><p className="mt-1 text-xs text-[#75808D]">{selected.direction} · {selected.goods}</p></div><button onClick={()=>setSelected(null)} aria-label="Close transaction" className="border border-[#D9DEE5] p-2"><X size={18}/></button></div>
      <div className="flex-1 space-y-6 overflow-y-auto p-5 sm:p-7">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{[["Company",selected.company],["Contact",selected.contact],["Email",selected.email],["Phone",selected.phone],["Origin",selected.origin],["Destination",selected.destination],["Route",selected.route],["Shipment size",selected.shipmentSize],["Timeline",selected.timeline]].map(([label,value])=><div key={label} className="min-w-0 border border-[#E0E4E8] bg-white p-3"><p className="text-[8px] font-extrabold uppercase tracking-[.12em] text-[#75808D]">{label}</p><p className="mt-1 break-words text-xs font-semibold">{value||"—"}</p></div>)}</div>
        <section className="border border-[#E0E4E8] bg-white p-4 sm:p-5"><div className="flex items-center gap-2"><FileCheck2 size={17} className="text-[#B8121C]"/><h3 className="text-sm font-extrabold">Transaction controls</h3></div><div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Stage"><select className={control} value={form.stage} onChange={e=>setForm(s=>({...s,stage:e.target.value}))}>{stages.map(x=><option key={x}>{x}</option>)}</select></Field>
          <Field label="Authority status"><select className={control} value={form.authorityStatus} onChange={e=>setForm(s=>({...s,authorityStatus:e.target.value}))}>{authorityOptions.map(x=><option key={x}>{x}</option>)}</select></Field>
          <Field label="Documents status"><select className={control} value={form.documentsStatus} onChange={e=>setForm(s=>({...s,documentsStatus:e.target.value}))}>{documentOptions.map(x=><option key={x}>{x}</option>)}</select></Field>
          <Field label="Priority"><select className={control} value={form.priority} onChange={e=>setForm(s=>({...s,priority:e.target.value}))}><option>Low</option><option>Normal</option><option>High</option></select></Field>
          <Field label="Next action"><input className={control} maxLength={500} value={form.nextAction} onChange={e=>setForm(s=>({...s,nextAction:e.target.value}))}/></Field>
          <Field label="Follow-up date"><input className={control} type="date" value={form.followUpDate} onChange={e=>setForm(s=>({...s,followUpDate:e.target.value}))}/></Field>
        </div>
        <div className="mt-5"><p className="text-[9px] font-extrabold uppercase tracking-[.14em] text-[#637083]">Risk flags</p><div className="mt-3 grid gap-2 sm:grid-cols-2">{riskOptions.map(risk=><label key={risk} className="flex items-start gap-2 text-xs text-[#34465B]"><input type="checkbox" checked={form.riskFlags.includes(risk)} onChange={()=>toggleRisk(risk)} className="mt-0.5 accent-[#B8121C]"/>{risk}</label>)}</div></div>
        <Field label="Add internal note (appends to history)"><textarea rows={3} maxLength={1000} className={control+" py-3"} value={form.internalNote} onChange={e=>setForm(s=>({...s,internalNote:e.target.value}))} placeholder="Record a decision, verification source or follow-up…"/></Field>
        <div className="border-l-2 border-[#B8121C] bg-[#F7F1E9] p-3 text-xs leading-5 text-[#5D6874]">Authority gate: {form.stage==="Compliance hold"?"Work is paused pending a documented compliance or authority review.":securedStages.has(form.stage)?"This stage requires Hubil or partner authority to be verified.":"This stage does not authorise regulated representation."} No customs filing or payment is performed by this system.</div>
        {selected.internalNotes&&<details className="border border-[#E0E4E8] bg-white p-4"><summary className="cursor-pointer text-xs font-extrabold">Internal history</summary><pre className="mt-3 whitespace-pre-wrap break-words text-xs leading-5 text-[#637083]">{selected.internalNotes}</pre></details>}
        </section>
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-[#D9DEE5] bg-white p-4 sm:px-7"><a href={selected.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-xs font-bold text-[#637083] hover:text-[#10263B]">Open Notion <ArrowUpRight size={14}/></a><button onClick={save} disabled={saving} className="inline-flex min-h-11 items-center gap-2 bg-[#B8121C] px-5 text-xs font-extrabold text-white disabled:opacity-50">{saving?<RefreshCw className="animate-spin" size={15}/>:<Check size={15}/>} Save changes</button></div>
    </aside></div>}
  </main>;
}
