import { useState, type FormEvent } from "react";
import {
  ArrowRight, ArrowUpRight, Boxes, Check, ChevronRight, FileCheck2,
  Globe2, Menu, PackageCheck, ShieldCheck, Ship, X
} from "lucide-react";
import { SITE } from "@/config/site";

type Enquiry = {
  direction: string;
  service: string;
  goods: string;
  origin: string;
  destination: string;
  route: string;
  timeline: string;
  name: string;
  company: string;
  contact: string;
  shipmentSize: string;
  consent: boolean;
  website: string;
};

const initial: Enquiry = {
  direction: "Import",
  service: "Customs agency enquiry",
  goods: "",
  origin: "",
  destination: "Nigeria",
  route: "",
  timeline: "Within 30 days",
  name: "",
  company: "",
  contact: "",
  shipmentSize: "",
  consent: false,
  website: "",
};

const services = [
  { n: "01", icon: Ship, title: "Import coordination", text: "Structured support from pre-arrival preparation through document review, customs processes and cargo release coordination." },
  { n: "02", icon: Globe2, title: "Export coordination", text: "Support for exporters preparing goods, commercial documents, regulatory checks and shipment handover." },
  { n: "03", icon: FileCheck2, title: "Customs agency enquiries", text: "A disciplined first review of the transaction, required documents, applicable approvals and the right licensed representation." },
  { n: "04", icon: Boxes, title: "Trade documentation", text: "Document readiness checks, transaction records and coordination with the relevant agencies and service providers." },
];

const steps = [
  ["01", "Understand the movement", "Tell us what is moving, where it is coming from or going, and what support is required."],
  ["02", "Review the requirements", "We identify documentation, product-specific controls, authorisations and unresolved questions."],
  ["03", "Agree the scope", "A human reviews the transaction and confirms responsibilities, fees, dependencies and next steps in writing."],
  ["04", "Coordinate the work", "Work proceeds against an agreed checklist, with clear status updates and a record of decisions."],
];

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="grid gap-2 text-[11px] font-bold uppercase tracking-[.13em] text-[#5D6874]">{label}{children}</label>;
}

const inputClass = "min-h-12 w-full border border-[#D9DDE0] bg-white px-4 text-sm font-medium text-[#10263B] outline-none transition focus:border-[#B8121C] focus:ring-2 focus:ring-[#B8121C]/10";

const enquiryIntakeEnabled = import.meta.env.VITE_TRADE_ENQUIRIES_ENABLED === "true";

export default function TradeAgency() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [form, setForm] = useState<Enquiry>(initial);
  const [submittedReference, setSubmittedReference] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting || !enquiryIntakeEnabled) return;
    setSubmitting(true);
    setSubmitError("");
    setSubmittedReference("");
    try {
      const response = await fetch("/api/trade/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "We could not receive your enquiry.");
      setSubmittedReference(result.reference || "Received");
      setForm(initial);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "We could not receive your enquiry. Please contact Hubil directly.");
    } finally {
      setSubmitting(false);
    }
  }

  function update<K extends keyof Enquiry>(key: K, value: Enquiry[K]) {
    setForm(current => ({ ...current, [key]: value }));
  }

  return (
    <main className="min-h-screen bg-[#F5F4F0] text-[#10263B]">
      <header className="absolute inset-x-0 top-0 z-30 border-b border-white/15 bg-[#0B2034]/90 text-white backdrop-blur-md">
        <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-14">
          <a href="#top" className="flex items-center gap-3" aria-label="Hubil Group home">
            <span className="grid h-11 w-11 place-items-center bg-white p-1.5"><img src="/hubil-logo.png" alt="" className="h-full w-full object-contain" /></span>
            <span><strong className="block text-lg tracking-[.12em]">HUBIL GROUP</strong><span className="block text-[9px] uppercase tracking-[.24em] text-white/55">Trade & commercial services</span></span>
          </a>
          <nav className="hidden items-center gap-8 text-xs font-semibold text-white/75 md:flex">
            <a href="#services" className="hover:text-white">Services</a>
            <a href="#process" className="hover:text-white">How we work</a>
            <a href="#standards" className="hover:text-white">Operating standards</a>
            <a href="#enquiry" className="bg-[#B8121C] px-5 py-3 text-white hover:bg-[#D02731]">Make an enquiry <ArrowUpRight className="ml-2 inline" size={14}/></a>
          </nav>
          <button className="grid h-10 w-10 place-items-center md:hidden" onClick={() => setMenuOpen(v => !v)} aria-label={menuOpen ? "Close menu" : "Open menu"}>{menuOpen ? <X/> : <Menu/>}</button>
        </div>
        {menuOpen && <nav className="grid gap-4 border-t border-white/10 bg-[#0B2034] px-6 py-5 text-sm md:hidden"><a onClick={() => setMenuOpen(false)} href="#services">Services</a><a onClick={() => setMenuOpen(false)} href="#process">How we work</a><a onClick={() => setMenuOpen(false)} href="#standards">Operating standards</a><a onClick={() => setMenuOpen(false)} href="#enquiry" className="font-bold text-[#F5B8BB]">Make an enquiry →</a></nav>}
      </header>

      <section id="top" className="relative isolate flex min-h-[720px] items-end overflow-hidden bg-[#0B2034] pb-16 pt-36 text-white sm:min-h-[780px] sm:pb-24">
        <div className="absolute inset-0 -z-20 bg-[url('https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=2200&q=85')] bg-cover bg-center"/>
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#071827]/95 via-[#0B2034]/75 to-[#0B2034]/15"/>
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#071827]/70 via-transparent to-[#071827]/25"/>
        <div className="mx-auto grid w-full max-w-[1440px] gap-12 px-5 sm:px-8 lg:grid-cols-[1.2fr_.8fr] lg:items-end lg:px-14">
          <div className="max-w-3xl">
            <div className="mb-8 flex items-center gap-3 text-[10px] font-bold uppercase tracking-[.28em] text-[#F2B8A9]"><span className="h-px w-10 bg-[#F2B8A9]"/> Nigerian trade · Import · Export · Customs</div>
            <h1 className="max-w-3xl font-display text-[clamp(3.3rem,8vw,7.4rem)] leading-[.92] tracking-[-.065em]">Move goods.<br/><span className="text-[#E9B8A5]">Move with clarity.</span></h1>
            <p className="mt-8 max-w-xl text-base leading-7 text-white/75 sm:text-lg">Trade coordination and customs service enquiries, approached with disciplined documentation, clear responsibilities and human oversight.</p>
            <div className="mt-10 flex flex-wrap gap-3">
              <a href="#enquiry" className="inline-flex min-h-14 items-center bg-[#B8121C] px-6 text-sm font-bold text-white transition hover:bg-[#D02731]">Discuss a shipment <ArrowUpRight className="ml-3" size={17}/></a>
              <a href="#services" className="inline-flex min-h-14 items-center border border-white/35 px-6 text-sm font-bold text-white transition hover:bg-white/10">Explore services <ChevronRight className="ml-3" size={16}/></a>
            </div>
          </div>
          <div className="max-w-sm border-l border-white/30 pl-6 lg:justify-self-end">
            <p className="text-[10px] font-bold uppercase tracking-[.25em] text-[#E9B8A5]">The Hubil approach</p>
            <p className="mt-4 text-xl leading-8 text-white">Understand the transaction before making a promise.</p>
            <p className="mt-4 text-sm leading-6 text-white/60">Every movement begins with the goods, the route, the documents and the applicable requirements.</p>
          </div>
        </div>
      </section>

      <section className="border-b border-[#D9DDE0] bg-white">
        <div className="mx-auto grid max-w-[1440px] gap-0 px-5 sm:px-8 md:grid-cols-3 lg:px-14">
          {[["01","Clarity before quotation"],["02","Documents before commitment"],["03","Human review at every critical step"]].map(([n,t]) => <div key={n} className="flex items-center gap-4 border-b border-[#E7E8E8] py-6 last:border-0 md:border-b-0 md:border-r md:px-6 md:first:pl-0 md:last:border-0"><span className="font-display text-3xl text-[#B8121C]">{n}</span><span className="text-sm font-semibold">{t}</span></div>)}
        </div>
      </section>

      <section id="services" className="mx-auto max-w-[1440px] px-5 py-24 sm:px-8 lg:px-14 lg:py-32">
        <div className="grid gap-8 lg:grid-cols-[.75fr_1.25fr] lg:items-end">
          <div><p className="mb-5 text-[10px] font-bold uppercase tracking-[.25em] text-[#B8121C]">What we are building around</p><h2 className="font-display text-5xl leading-[1.02] tracking-[-.05em] sm:text-6xl">Trade support<br/>with a clear process.</h2></div>
          <p className="max-w-xl text-base leading-7 text-[#65717B] lg:justify-self-end">The first commercial focus for Hubil Group is import, export and customs agency work. The exact scope of each engagement is confirmed only after the relevant company credentials, transaction details and regulatory requirements are checked.</p>
        </div>
        <div className="mt-14 grid gap-px bg-[#D9DDE0] sm:grid-cols-2 lg:grid-cols-4">
          {services.map(({n,icon:Icon,title,text}) => <article key={n} className="group min-h-[270px] bg-[#F5F4F0] p-7 transition hover:bg-white sm:p-8"><div className="flex items-center justify-between"><span className="text-xs font-bold text-[#B8121C]">{n}</span><Icon size={22} strokeWidth={1.5} className="text-[#687681] transition group-hover:text-[#B8121C]"/></div><h3 className="mt-12 font-display text-2xl tracking-[-.03em]">{title}</h3><p className="mt-4 text-sm leading-6 text-[#65717B]">{text}</p></article>)}
        </div>
      </section>

      <section id="process" className="bg-[#0B2034] py-24 text-white sm:py-28">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-14">
          <div className="max-w-2xl"><p className="mb-5 text-[10px] font-bold uppercase tracking-[.25em] text-[#E9B8A5]">A disciplined sequence</p><h2 className="font-display text-5xl leading-[1.02] tracking-[-.05em] sm:text-6xl">No guesswork.<br/>No blind commitments.</h2></div>
          <div className="mt-16 grid gap-10 border-t border-white/20 pt-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map(([n,title,text]) => <div key={n}><span className="font-display text-4xl text-[#E9B8A5]">{n}</span><h3 className="mt-8 text-lg font-semibold">{title}</h3><p className="mt-3 text-sm leading-6 text-white/60">{text}</p></div>)}
          </div>
        </div>
      </section>

      <section id="standards" className="mx-auto grid max-w-[1440px] gap-12 px-5 py-24 sm:px-8 lg:grid-cols-[.9fr_1.1fr] lg:px-14 lg:py-32">
        <div><p className="mb-5 text-[10px] font-bold uppercase tracking-[.25em] text-[#B8121C]">Trust is operational</p><h2 className="font-display text-5xl leading-[1.02] tracking-[-.05em] sm:text-6xl">The details are the business.</h2><p className="mt-7 max-w-lg text-base leading-7 text-[#65717B]">Trade depends on accurate declarations, appropriate permits, accountable representation and reliable records. We do not promise clearance outcomes, fixed timelines or regulatory approvals before reviewing the facts.</p></div>
        <div className="grid gap-4">
          {[["Scope checked","The service provider, licence scope, port or station and transaction authority must match the engagement."],["Documents reviewed","Commodity, classification, origin, destination, invoices, transport documents and product-specific approvals are checked."],["Responsibilities recorded","Fees, statutory charges, third-party costs, client obligations and decision points are documented before work begins."],["Progress made visible","The client receives clear updates and a record of outstanding requirements, holds and completed steps."]].map(([title,text]) => <div key={title} className="flex gap-5 border-b border-[#D9DDE0] py-5"><ShieldCheck className="mt-1 shrink-0 text-[#B8121C]" size={20}/><div><h3 className="font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-[#65717B]">{text}</p></div></div>)}
        </div>
      </section>

      <section className="bg-[#E8E7E1] py-16">
        <div className="mx-auto grid max-w-[1440px] gap-8 px-5 sm:px-8 md:grid-cols-[1fr_auto] md:items-center lg:px-14">
          <div><p className="text-[10px] font-bold uppercase tracking-[.24em] text-[#B8121C]">Trade information</p><h2 className="mt-3 font-display text-3xl tracking-[-.04em]">Work from the official process.</h2><p className="mt-3 max-w-2xl text-sm leading-6 text-[#65717B]">B’Odogwu is the Nigeria Customs Service trade portal. Its current notices and workflows should be checked for every relevant transaction.</p></div>
          <div className="flex flex-wrap gap-3"><a href="https://bodogwu.customs.gov.ng/manifest" target="_blank" rel="noreferrer" className="inline-flex items-center border border-[#10263B]/25 px-4 py-3 text-xs font-bold hover:bg-white">B’Odogwu portal <ArrowUpRight className="ml-2" size={14}/></a><a href="https://nepc.gov.ng/get-started/export-documents-procedures/" target="_blank" rel="noreferrer" className="inline-flex items-center border border-[#10263B]/25 px-4 py-3 text-xs font-bold hover:bg-white">NEPC export guide <ArrowUpRight className="ml-2" size={14}/></a></div>
        </div>
      </section>

      <section id="enquiry" className="bg-white py-24 sm:py-28">
        <div className="mx-auto grid max-w-[1440px] gap-14 px-5 sm:px-8 lg:grid-cols-[.7fr_1.3fr] lg:px-14">
          <div><p className="mb-5 text-[10px] font-bold uppercase tracking-[.25em] text-[#B8121C]">Start with the facts</p><h2 className="font-display text-5xl leading-[1.02] tracking-[-.05em] sm:text-6xl">Tell us what needs to move.</h2><p className="mt-7 max-w-md text-sm leading-7 text-[#65717B]">Share the basic transaction details. Your enquiry is recorded for a Hubil operator to review. It does not create an engagement, confirm a licence scope or guarantee customs clearance.</p><div className="mt-10 border-l-2 border-[#B8121C] pl-5"><p className="text-sm font-semibold">Need to speak first?</p><a href={SITE.primaryWhatsAppUrl} className="mt-2 inline-flex items-center text-sm font-bold text-[#B8121C]">Contact Hubil on WhatsApp <ArrowUpRight className="ml-2" size={15}/></a></div></div>
          <form onSubmit={submit} className="border border-[#D9DDE0] p-5 sm:p-8">
            {!enquiryIntakeEnabled && <div role="status" className="mb-7 border-l-2 border-[#B8121C] bg-[#F5F4F0] p-4"><p className="text-sm font-bold text-[#10263B]">Online enquiry intake is not yet open.</p><p className="mt-2 text-xs leading-5 text-[#65717B]">We are completing privacy and live-handling approvals before collecting enquiry details here. Please do not submit personal, shipment or identity information through this form yet.</p></div>}
            <fieldset disabled={!enquiryIntakeEnabled} className="min-w-0 disabled:opacity-45">
            <input tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" value={form.website} onChange={e=>update("website",e.target.value)} name="website"/>
            <div className="mb-8 flex items-center justify-between border-b border-[#E5E6E5] pb-5"><div><p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#B8121C]">Trade enquiry</p><h3 className="mt-2 font-display text-2xl">Transaction overview</h3></div><PackageCheck className="text-[#9AA3A9]" size={25}/></div>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Movement"><select className={inputClass} value={form.direction} onChange={e=>update("direction",e.target.value)}><option>Import</option><option>Export</option><option>Transit / other</option></select></Field>
              <Field label="Support required"><select className={inputClass} value={form.service} onChange={e=>update("service",e.target.value)}><option>Customs agency enquiry</option><option>Import coordination</option><option>Export coordination</option><option>Trade documentation</option><option>Shipment coordination</option><option value="Other">Not sure yet</option></select></Field>
              <Field label="Goods / commodity"><input required className={inputClass} value={form.goods} onChange={e=>update("goods",e.target.value)} placeholder="What goods are involved?"/></Field>
              <Field label="Country of origin"><input className={inputClass} value={form.origin} onChange={e=>update("origin",e.target.value)} placeholder="e.g. China"/></Field>
              <Field label="Destination country"><input required className={inputClass} value={form.destination} onChange={e=>update("destination",e.target.value)} placeholder="e.g. Nigeria"/></Field>
              <Field label="Port / route (if known)"><input className={inputClass} value={form.route} onChange={e=>update("route",e.target.value)} placeholder="e.g. Apapa / Tin Can"/></Field>
              <Field label="Estimated shipment size (optional)"><input className={inputClass} value={form.shipmentSize} onChange={e=>update("shipmentSize",e.target.value)} placeholder="Quantity, weight or container count"/></Field>
              <Field label="Expected timeline"><select className={inputClass} value={form.timeline} onChange={e=>update("timeline",e.target.value)}><option>Within 7 days</option><option>Within 30 days</option><option>Within 90 days</option><option>Planning / not yet fixed</option></select></Field>
              <Field label="Your name"><input required className={inputClass} value={form.name} onChange={e=>update("name",e.target.value)} placeholder="Full name"/></Field>
              <Field label="Company / organisation"><input className={inputClass} value={form.company} onChange={e=>update("company",e.target.value)} placeholder="Company name (optional)"/></Field>
              <Field label="Phone or email"><input required type="text" className={inputClass} value={form.contact} onChange={e=>update("contact",e.target.value)} placeholder="+234… or name@example.com"/></Field>
            </div>
            <label className="mt-6 flex items-start gap-3 text-xs leading-5 text-[#65717B]"><input type="checkbox" required checked={form.consent} onChange={e=>update("consent",e.target.checked)} className="mt-0.5 accent-[#B8121C]"/>I agree that Hubil Group may use these details to review this enquiry and contact me about it. I understand this is not an engagement or clearance confirmation.</label>
            <button type="submit" disabled={submitting} className="mt-6 flex min-h-14 w-full items-center justify-center bg-[#B8121C] px-6 text-sm font-bold text-white transition hover:bg-[#D02731] disabled:cursor-wait disabled:opacity-60">{submitting ? "Submitting securely…" : "Submit trade enquiry"} <ArrowRight className="ml-3" size={17}/></button>
            <p className="mt-4 text-[11px] leading-5 text-[#78838C]">Do not include passwords, bank details or identity documents. If the shipment requires document review, the team will explain a secure channel after initial qualification.</p>
            {submitError && <p role="alert" className="mt-3 text-xs font-semibold text-[#A51C25]">{submitError}</p>}
            {submittedReference && <div role="status" className="mt-5 border border-[#B8D8C8] bg-[#F0F8F3] p-4"><p className="flex items-center gap-2 text-xs font-bold text-[#23654D]"><Check size={15}/> Enquiry received</p><p className="mt-2 font-display text-2xl text-[#10263B]">{submittedReference}</p><p className="mt-1 text-xs leading-5 text-[#526174]">Your enquiry is in the review queue. A Hubil operator must verify the scope and next steps before any commercial commitment.</p></div>}
            </fieldset>
          </form>
        </div>
      </section>

      <footer className="bg-[#071827] py-10 text-white">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-8 px-5 sm:px-8 md:flex-row md:items-end md:justify-between lg:px-14">
          <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center bg-white p-1.5"><img src="/hubil-logo.png" alt="" className="h-full w-full object-contain"/></span><div><strong className="text-sm tracking-[.16em]">HUBIL GROUP</strong><p className="mt-1 text-[9px] uppercase tracking-[.2em] text-white/45">Import · Export · Customs</p></div></div>
          <div className="text-xs leading-6 text-white/50 md:text-right"><p>Strategy, coordination and responsible trade support.</p><p><a className="mt-2 inline-block text-white/70 underline underline-offset-4 hover:text-white" href="/firstline">Explore FirstLine digital systems</a></p><p>All regulated services remain subject to verification of current authorisations and agreed scope.</p><p className="mt-2">© {new Date().getFullYear()} Hubil Group. All rights reserved.</p></div>
        </div>
      </footer>
      <div className="fixed bottom-4 right-4 z-20 hidden sm:block"><a href="#enquiry" className="inline-flex items-center bg-[#B8121C] px-5 py-3 text-xs font-bold text-white shadow-xl shadow-black/20">Make an enquiry <ArrowUpRight className="ml-2" size={14}/></a></div>
    </main>
  );
}
