import { useState } from "react";
import {
  ArrowDownRight, ArrowRight, ArrowUpRight, BriefcaseBusiness, Building2,
  CheckCircle2, ChevronDown, Compass, Factory, FileCheck2, Globe2, Handshake,
  Layers3, Menu, Network, PackageCheck, ShieldCheck, Ship, X
} from "lucide-react";
import { SITE } from "@/config/site";

const portfolio = [
  {
    number: "01",
    title: "Trade & commercial services",
    description: "A structured entry point for import, export, trade documentation and customs-related enquiries.",
    tags: ["Import coordination", "Export coordination", "Trade documentation"],
    href: "/trade",
    icon: Ship,
    status: "Current public service pathway",
  },
  {
    number: "02",
    title: "Digital operations & systems",
    description: "Digital operating tools, business presence diagnostics and structured workflows through Hubil FirstLine.",
    tags: ["Digital presence", "Workflow systems", "Operational coordination"],
    href: "/firstline",
    icon: Layers3,
    status: "Hubil FirstLine",
  },
  {
    number: "03",
    title: "Other Group business interests",
    description: "Additional business activities will be presented here after their scope, operating entities and supporting records are confirmed.",
    tags: ["Portfolio in verification", "Evidence-led publication"],
    href: "#engage",
    icon: Factory,
    status: "Details being verified",
  },
];

const pathways = [
  {
    title: "Become a client",
    description: "Tell us what you need to achieve. We will review the scope and determine whether Hubil or an appropriate delivery partner is the right fit.",
    action: "Explore services",
    href: "/trade#enquiry",
    icon: BriefcaseBusiness,
    number: "01",
  },
  {
    title: "Partner with the Group",
    description: "Introduce your organisation, capabilities and the kind of commercial or technical collaboration you want to explore.",
    action: "Start a conversation",
    href: `mailto:${SITE.email}?subject=Hubil%20Group%20partnership%20enquiry`,
    icon: Handshake,
    number: "02",
  },
  {
    title: "Register supplier interest",
    description: "Share the goods or services you provide, your operating coverage and the credentials available for review.",
    action: "Contact the Group",
    href: `mailto:${SITE.email}?subject=Hubil%20Group%20supplier%20interest`,
    icon: PackageCheck,
    number: "03",
  },
];

const principles = [
  ["01", "Clear responsibility", "We distinguish the legal company, Group identity, operating initiatives and delivery partners."],
  ["02", "Evidence before claims", "Capabilities, credentials and project experience are published only when the supporting information is approved."],
  ["03", "Human-led engagement", "Enquiries are reviewed by people. No automated promise, quotation or commitment is made on the Group's behalf."],
];

function Eyebrow({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return (
    <div className={`mb-5 flex items-center gap-3 text-[10px] font-extrabold uppercase tracking-[.24em] ${light ? "text-[#E7A3A6]" : "text-[#A20F1B]"}`}>
      <span className={`h-px w-8 ${light ? "bg-[#E7A3A6]" : "bg-[#A20F1B]"}`} />
      {children}
    </div>
  );
}

export default function GroupHome() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <main className="min-h-screen overflow-x-clip bg-[#F5F3EE] text-[#142333]">
      <header className="absolute inset-x-0 top-0 z-40 border-b border-white/10 bg-[#101E2A]/90 text-white backdrop-blur-xl">
        <div className="mx-auto flex h-[78px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-14">
          <a href="#top" aria-label="Hubil Group home" className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center bg-white p-1.5">
              <img src="/hubil-logo.png" alt="Hubil Group" className="h-full w-full object-contain" />
            </span>
            <span className="leading-none">
              <strong className="block text-[15px] font-black tracking-[.15em]">HUBIL GROUP</strong>
              <span className="mt-1.5 block text-[9px] uppercase tracking-[.19em] text-white/55">Business · Trade · Systems</span>
            </span>
          </a>
          <nav aria-label="Main navigation" className="hidden items-center gap-8 text-xs font-semibold text-white/75 lg:flex">
            <a href="#group" className="transition hover:text-white">The Group</a>
            <a href="#portfolio" className="transition hover:text-white">Our businesses</a>
            <a href="#approach" className="transition hover:text-white">How we work</a>
            <a href="#engage" className="transition hover:text-white">Engage Hubil</a>
            <a href="/trade" className="bg-[#B31320] px-5 py-3 font-bold text-white transition hover:bg-[#C92834]">Trade services <ArrowUpRight className="ml-2 inline" size={14}/></a>
          </nav>
          <button type="button" onClick={() => setMenuOpen(v => !v)} className="grid h-10 w-10 place-items-center lg:hidden" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen}>
            {menuOpen ? <X/> : <Menu/>}
          </button>
        </div>
        {menuOpen && (
          <nav className="grid gap-1 border-t border-white/10 bg-[#101E2A] px-5 py-4 lg:hidden">
            {[["#group", "The Group"], ["#portfolio", "Our businesses"], ["#approach", "How we work"], ["#engage", "Engage Hubil"], ["/trade", "Trade services"], ["/firstline", "Hubil FirstLine"]].map(([href, label]) => (
              <a key={href} href={href} onClick={closeMenu} className="border-b border-white/10 py-3 text-sm font-semibold">{label}<ArrowUpRight className="float-right" size={16}/></a>
            ))}
          </nav>
        )}
      </header>

      <section id="top" className="relative isolate flex min-h-[720px] items-center overflow-hidden bg-[#101E2A] pb-16 pt-32 text-white sm:min-h-[790px]">
        <div className="absolute inset-0 -z-20 bg-[radial-gradient(ellipse_at_78%_26%,rgba(179,19,32,.24),transparent_33%),linear-gradient(125deg,#101E2A_0%,#142A3B_58%,#0D1721_100%)]"/>
        <div className="absolute inset-y-0 right-0 -z-10 hidden w-[56%] lg:block">
          <div className="absolute inset-0 bg-[linear-gradient(90deg,#101E2A_0%,rgba(16,30,42,.16)_45%,rgba(16,30,42,.1)_100%)]"/>
          <div className="absolute right-[10%] top-[18%] h-[430px] w-[430px] rounded-full border border-white/10"/>
          <div className="absolute right-[16%] top-[25%] h-[320px] w-[320px] rounded-full border border-white/10"/>
          <div className="absolute right-[22%] top-[32%] h-[210px] w-[210px] rounded-full border border-[#B31320]/50"/>
          <div className="absolute right-[29%] top-[39%] grid h-[115px] w-[115px] place-items-center border border-white/20 bg-white/5 backdrop-blur-sm">
            <img src="/hubil-logo.png" alt="" className="w-[78px]"/>
          </div>
          <div className="absolute right-[8%] top-[26%] border border-white/15 bg-[#182C3B]/90 px-4 py-3 text-[10px] uppercase tracking-[.17em] text-white/70">
            <span className="mb-1 block text-[#E7A3A6]">The operating idea</span>
            Connected capabilities
          </div>
          <div className="absolute bottom-[18%] right-[15%] border border-white/15 bg-[#182C3B]/90 px-4 py-3 text-[10px] uppercase tracking-[.17em] text-white/70">
            <span className="mb-1 block text-[#E7A3A6]">The standard</span>
            Evidence · Responsibility · Delivery
          </div>
        </div>
        <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-14">
          <div className="max-w-[760px]">
            <Eyebrow light>Hubil Global Services Ltd · Corporate identity</Eyebrow>
            <h1 className="font-display max-w-[760px] text-[clamp(3.2rem,7vw,6.8rem)] leading-[.92] tracking-[-.055em]">
              Business built on <span className="text-[#E7A3A6]">structure.</span>
            </h1>
            <p className="mt-8 max-w-[560px] text-base leading-7 text-white/70 sm:text-lg sm:leading-8">
              Hubil Group brings together business interests, commercial services and practical operating systems under one corporate identity.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <a href="#portfolio" className="inline-flex min-h-14 items-center justify-center gap-3 bg-[#B31320] px-7 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#C92834]">
                Explore the Group <ArrowUpRight size={17}/>
              </a>
              <a href="#engage" className="inline-flex min-h-14 items-center justify-center gap-3 border border-white/25 px-7 text-sm font-bold text-white transition hover:border-white hover:bg-white/5">
                Work with Hubil <ArrowDownRight size={17}/>
              </a>
            </div>
            <div className="mt-14 grid max-w-[650px] grid-cols-3 gap-4 border-t border-white/15 pt-5">
              <div><span className="block text-[10px] uppercase tracking-[.15em] text-white/45">Identity</span><strong className="mt-1 block text-xs sm:text-sm">Hubil Group</strong></div>
              <div><span className="block text-[10px] uppercase tracking-[.15em] text-white/45">Legal company</span><strong className="mt-1 block text-xs sm:text-sm">Hubil Global Services Ltd</strong></div>
              <div><span className="block text-[10px] uppercase tracking-[.15em] text-white/45">Engagement</span><strong className="mt-1 block text-xs sm:text-sm">By reviewed enquiry</strong></div>
            </div>
          </div>
        </div>
      </section>

      <section id="group" className="border-b border-[#D9D5CD] bg-[#EAE7DF]">
        <div className="mx-auto grid max-w-[1320px] gap-8 px-5 py-14 sm:px-8 lg:grid-cols-[.8fr_1.2fr] lg:items-center lg:px-14 lg:py-20">
          <div>
            <Eyebrow>Who we are</Eyebrow>
            <h2 className="font-display max-w-[500px] text-4xl leading-[1.02] tracking-[-.04em] sm:text-5xl">One Group identity. Distinct business activities.</h2>
          </div>
          <div className="max-w-[650px]">
            <p className="text-base leading-7 text-[#475564]">Hubil Group is the corporate identity of Hubil Global Services Ltd and its business interests. Each activity should be understood by its actual scope, responsible entity and delivery capability.</p>
            <p className="mt-4 text-sm leading-6 text-[#66717B]">Hubil FirstLine is a digital operations initiative within the wider Group. It is not the parent company or the legal contracting entity.</p>
          </div>
        </div>
      </section>

      <section id="portfolio" className="bg-[#F5F3EE] py-20 sm:py-28">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-14">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div><Eyebrow>Business portfolio</Eyebrow><h2 className="font-display max-w-[680px] text-4xl leading-[1.02] tracking-[-.04em] sm:text-6xl">Capabilities with a clear place in the Group.</h2></div>
            <p className="max-w-[350px] text-sm leading-6 text-[#66717B]">A practical overview of the operating pathways currently represented in the website. Additional business lines will be added after verification.</p>
          </div>
          <div className="mt-12 grid gap-4 lg:grid-cols-3">
            {portfolio.map((item) => {
              const Icon = item.icon;
              return (
                <article key={item.number} className="group flex min-h-[370px] flex-col border border-[#D9D5CD] bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-[#B31320]/50 hover:shadow-xl hover:shadow-[#142333]/5 sm:p-8">
                  <div className="flex items-start justify-between"><span className="font-display text-4xl text-[#B31320]/35">{item.number}</span><span className="grid h-12 w-12 place-items-center bg-[#F1EFEA] text-[#B31320]"><Icon size={22}/></span></div>
                  <p className="mt-8 text-[9px] font-extrabold uppercase tracking-[.16em] text-[#A20F1B]">{item.status}</p>
                  <h3 className="mt-3 font-display text-2xl leading-tight tracking-[-.025em]">{item.title}</h3>
                  <p className="mt-4 text-sm leading-6 text-[#66717B]">{item.description}</p>
                  <div className="mt-5 flex flex-wrap gap-2">{item.tags.map(tag => <span key={tag} className="border border-[#E4E0D8] px-2.5 py-1.5 text-[10px] font-semibold text-[#596673]">{tag}</span>)}</div>
                  <a href={item.href} className="mt-auto inline-flex items-center gap-2 pt-8 text-xs font-extrabold text-[#142333] group-hover:text-[#A20F1B]">{item.href === "#engage" ? "Discuss with Hubil" : "Explore pathway"} <ArrowUpRight size={15}/></a>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section id="approach" className="bg-[#142333] py-20 text-white sm:py-24">
        <div className="mx-auto grid max-w-[1320px] gap-12 px-5 sm:px-8 lg:grid-cols-[.75fr_1.25fr] lg:px-14">
          <div><Eyebrow light>How we operate</Eyebrow><h2 className="font-display text-4xl leading-[1.02] tracking-[-.04em] sm:text-5xl">Credibility is built into the process.</h2><p className="mt-6 max-w-[390px] text-sm leading-6 text-white/60">We want every engagement to begin with a clear scope, a responsible party and an honest view of what can be delivered.</p></div>
          <div className="divide-y divide-white/15 border-y border-white/15">
            {principles.map(([number, title, description]) => <div key={number} className="grid gap-3 py-6 sm:grid-cols-[60px_1fr] sm:gap-5"><span className="font-display text-3xl text-[#E7A3A6]">{number}</span><div><h3 className="text-lg font-bold">{title}</h3><p className="mt-2 max-w-[560px] text-sm leading-6 text-white/60">{description}</p></div></div>)}
          </div>
        </div>
      </section>

      <section id="engage" className="bg-white py-20 sm:py-28">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-14">
          <div className="max-w-[760px]"><Eyebrow>Work with Hubil</Eyebrow><h2 className="font-display text-4xl leading-[1.02] tracking-[-.04em] sm:text-6xl">Start with the right conversation.</h2><p className="mt-5 max-w-[600px] text-base leading-7 text-[#66717B]">Choose the path that best describes why you are contacting the Group. Each route should lead to a focused conversation, not a generic contact form.</p></div>
          <div className="mt-12 grid gap-4 lg:grid-cols-3">
            {pathways.map(item => {
              const Icon = item.icon;
              return <article key={item.number} className="flex min-h-[300px] flex-col border border-[#D9D5CD] p-6 sm:p-8">
                <div className="flex items-center justify-between"><span className="text-[10px] font-extrabold tracking-[.2em] text-[#A20F1B]">{item.number} / ENGAGEMENT</span><Icon size={22} className="text-[#A20F1B]"/></div>
                <h3 className="mt-9 font-display text-2xl">{item.title}</h3><p className="mt-3 text-sm leading-6 text-[#66717B]">{item.description}</p>
                <a href={item.href} className="mt-auto inline-flex items-center gap-2 pt-8 text-xs font-extrabold">{item.action}<ArrowUpRight size={15}/></a>
              </article>;
            })}
          </div>
          <div className="mt-5 border border-dashed border-[#CFC9BF] bg-[#F7F5F0] p-5 text-xs leading-5 text-[#66717B]"><ShieldCheck className="mr-2 inline text-[#A20F1B]" size={15}/>Public enquiry intake is not being activated by this redesign. Email pathways open a direct message; formal registration and document submission will only be introduced after privacy, verification and operational approval.</div>
        </div>
      </section>

      <section className="bg-[#EAE7DF] py-16 sm:py-20">
        <div className="mx-auto grid max-w-[1320px] gap-8 px-5 sm:px-8 lg:grid-cols-[1fr_auto] lg:items-center lg:px-14">
          <div><Eyebrow>Hubil FirstLine</Eyebrow><h2 className="font-display max-w-[680px] text-3xl leading-tight sm:text-4xl">A digital operations initiative within Hubil Group.</h2><p className="mt-4 max-w-[620px] text-sm leading-6 text-[#66717B]">FirstLine helps structure business presence and operating needs. It remains a distinct initiative under the Group identity.</p></div>
          <a href="/firstline" className="inline-flex min-h-12 items-center justify-center gap-3 bg-[#142333] px-6 text-sm font-bold text-white transition hover:bg-[#263D50]">Explore FirstLine <ArrowUpRight size={16}/></a>
        </div>
      </section>

      <footer className="bg-[#101E2A] py-12 text-white">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-14">
          <div className="grid gap-10 border-b border-white/15 pb-10 md:grid-cols-[1fr_auto]">
            <div className="max-w-[440px]"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center bg-white p-1"><img src="/hubil-logo.png" alt="" className="h-full w-full object-contain"/></span><strong className="text-sm tracking-[.15em]">HUBIL GROUP</strong></div><p className="mt-5 text-sm leading-6 text-white/55">A corporate identity of Hubil Global Services Ltd.</p></div>
            <div className="grid content-start gap-3 text-sm text-white/65"><a href="/trade" className="hover:text-white">Trade services</a><a href="/firstline" className="hover:text-white">Hubil FirstLine</a><a href={`mailto:${SITE.email}`} className="hover:text-white">Email the Group</a></div>
          </div>
          <div className="flex flex-col gap-2 pt-6 text-[10px] leading-5 text-white/40 sm:flex-row sm:items-center sm:justify-between"><span>© {new Date().getFullYear()} Hubil Global Services Ltd. All rights reserved.</span><span>Hubil Group is the corporate identity. Service scope is subject to verification and written agreement.</span></div>
        </div>
      </footer>
    </main>
  );
}
