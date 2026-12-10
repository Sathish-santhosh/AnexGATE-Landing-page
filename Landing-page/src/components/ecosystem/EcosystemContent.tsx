import React from 'react';
import Link from 'next/link';
import { COMPANY_INFO } from '@/data/ecosystem';
import { ALL_RESOURCE_DOCUMENTS, DATASHEETS } from '@/data/datasheets';
import {
  Network,
  Handshake,
  ArrowRight,
  Layers,
  Users,
  GraduationCap,
  MapPin,
  ClipboardCheck,
  Award,
  Youtube,
  Landmark,
  CheckCircle2,
  Boxes,
  LayoutDashboard,
  Rocket,
  ShieldCheck,
  Cpu,
  BadgeCheck,
  PenTool,
  FileText,
  BookOpen,
  Target,
  Server,
  TrendingUp,
  Gauge,
  Search,
  Lock,
  Zap,
  Package,
  Power,
  Settings,
  Laptop,
  Bug,
  Headphones,
  Building2,
  Activity,
  MessageSquare,
  Wrench,
  Cloud,
  Shield,
  Download,
  ChevronRight,
  Presentation,
  type LucideIcon,
} from 'lucide-react';

interface VisualItem {
  icon: LucideIcon;
  label: string;
}

type BenefitVisual =
  | { type: 'flow'; steps: VisualItem[] }
  | { type: 'icons'; items: VisualItem[] }
  | { type: 'badges'; items: string[] }
  | { type: 'fanout'; from: VisualItem; to: VisualItem; count: number };

interface PartnerBenefit {
  icon: LucideIcon;
  title: string;
  summary: string;
  visual: BenefitVisual;
  link?: { label: string; href: string };
}

interface JourneyStage {
  step: string;
  stage: string;
  color: string;
  icon: LucideIcon;
  benefits: PartnerBenefit[];
}

const PARTNER_JOURNEY: JourneyStage[] = [
  {
    step: '01',
    stage: 'Learn & Certify',
    color: '#059669',
    icon: BookOpen,
    benefits: [
      {
        icon: GraduationCap,
        title: 'Partner Training Programme',
        summary: 'Structured product training for your sales and technical teams.',
        visual: {
          type: 'icons',
          items: [
            { icon: Shield, label: 'USG' },
            { icon: Network, label: 'SD-WAN' },
            { icon: Lock, label: 'VPN' },
            { icon: Cloud, label: 'Cloud' },
          ],
        },
      },
      {
        icon: Award,
        title: 'Certification Programme',
        summary: 'Get your engineers certified to prove their AnexGATE expertise.',
        visual: {
          type: 'flow',
          steps: [
            { icon: BookOpen, label: 'Train' },
            { icon: ClipboardCheck, label: 'Assess' },
            { icon: Award, label: 'Certified' },
          ],
        },
      },
      {
        icon: Youtube,
        title: 'Training Modules on YouTube',
        summary: 'Self-paced video lessons your team can watch anytime.',
        visual: {
          type: 'icons',
          items: [
            { icon: Settings, label: 'Configure' },
            { icon: Rocket, label: 'Deploy' },
            { icon: Wrench, label: 'Troubleshoot' },
          ],
        },
        link: { label: 'Watch Training Videos', href: COMPANY_INFO.trainingYoutubeUrl },
      },
      {
        icon: PenTool,
        title: 'AnexDRAW Design Studio & Learning Lab',
        summary: 'Design customer networks, audit them and export diagrams for proposals.',
        visual: {
          type: 'flow',
          steps: [
            { icon: PenTool, label: 'Design' },
            { icon: ShieldCheck, label: 'Audit' },
            { icon: Download, label: 'Export' },
          ],
        },
      },
    ],
  },
  {
    step: '02',
    stage: 'Design & Win',
    color: '#1D4ED8',
    icon: Target,
    benefits: [
      {
        icon: Layers,
        title: 'Technical Architecture Access',
        summary: 'Our engineers help you design and size every solution.',
        visual: {
          type: 'flow',
          steps: [
            { icon: Layers, label: 'Design' },
            { icon: Gauge, label: 'Sizing' },
            { icon: Server, label: 'Architecture' },
          ],
        },
      },
      {
        icon: MapPin,
        title: 'Onsite Visit & Site Survey',
        summary: 'Our engineers visit customer sites with you before deployment.',
        visual: {
          type: 'flow',
          steps: [
            { icon: Building2, label: 'Site Visit' },
            { icon: Search, label: 'Survey' },
            { icon: Network, label: 'Topology' },
          ],
        },
      },
      {
        icon: ClipboardCheck,
        title: 'Deal Registration',
        summary: 'Register your deals to protect them and get pricing priority.',
        visual: {
          type: 'flow',
          steps: [
            { icon: ClipboardCheck, label: 'Register' },
            { icon: Lock, label: 'Protected' },
            { icon: Zap, label: 'Priority' },
          ],
        },
      },
      {
        icon: Landmark,
        title: 'Make in India & GeM Tender Support',
        summary: 'Class-1 OEM status and compliance documents for government tenders.',
        visual: { type: 'badges', items: ['Class-1 OEM', 'Make in India', 'GeM Aligned', 'Tender Docs'] },
      },
    ],
  },
  {
    step: '03',
    stage: 'Deploy with Confidence',
    color: '#7C3AED',
    icon: Server,
    benefits: [
      {
        icon: Boxes,
        title: 'Complete Single-Vendor Portfolio',
        summary: 'Firewall, SD-WAN, VPN, cloud and SIEM from one OEM for every deal.',
        visual: {
          type: 'badges',
          items: [
            'USG',
            'ACE SD-WAN',
            'VPN',
            'AnexConnect',
            'AnexHub',
            'AnexShield',
            'AnexSPOT',
            'Nexus SIEM',
            'OT SHIELD',
          ],
        },
      },
      {
        icon: BadgeCheck,
        title: 'Certified, Compliance-Ready Hardware',
        summary: 'Appliances meet Indian and global certification standards.',
        visual: {
          type: 'badges',
          items: ['CE', 'ISO', 'TEC MTCTE-ER', 'FCC Class B', 'RoHS', 'UL / cUL', 'Common Criteria · In Progress'],
        },
      },
      {
        icon: FileText,
        title: 'Datasheets & Deployment Toolkit',
        summary: `${DATASHEETS.length} hardware datasheets (${ALL_RESOURCE_DOCUMENTS.length} total PDFs including guides & case studies), docs and tools ready for onboarding.`,
        visual: {
          type: 'icons',
          items: [
            { icon: FileText, label: 'Datasheets' },
            { icon: BookOpen, label: 'Docs' },
            { icon: Laptop, label: 'VPN Clients' },
            { icon: Bug, label: 'AnexDebug' },
          ],
        },
      },
      {
        icon: Rocket,
        title: 'Zero-Touch Branch Rollouts',
        summary: 'New branch devices configure themselves, with no on-site staging visit.',
        visual: {
          type: 'flow',
          steps: [
            { icon: Package, label: 'Ship' },
            { icon: Power, label: 'Plug In' },
            { icon: Settings, label: 'Auto-Config' },
          ],
        },
      },
    ],
  },
  {
    step: '04',
    stage: 'Support & Grow',
    color: '#E11D48',
    icon: TrendingUp,
    benefits: [
      {
        icon: Users,
        title: 'Our Team Will Help',
        summary: 'AnexGATE support from the first demo through go-live and after.',
        visual: {
          type: 'flow',
          steps: [
            { icon: Presentation, label: 'Demo & PoC' },
            { icon: Rocket, label: 'Go-Live' },
            { icon: Headphones, label: 'Post-Sales' },
          ],
        },
      },
      {
        icon: LayoutDashboard,
        title: 'Multi-Customer Fleet Management',
        summary: "Manage all your customers' sites from one AnexConnect console.",
        visual: {
          type: 'fanout',
          from: { icon: LayoutDashboard, label: 'AnexConnect' },
          to: { icon: Building2, label: 'All Customer Sites' },
          count: 3,
        },
      },
      {
        icon: ShieldCheck,
        title: 'Managed Security Services',
        summary: 'Offer 24/7 SIEM-based security monitoring to your customers.',
        visual: {
          type: 'flow',
          steps: [
            { icon: Activity, label: 'Logs' },
            { icon: ShieldCheck, label: 'Nexus SIEM' },
            { icon: Headphones, label: '24/7 SOC' },
          ],
        },
      },
      {
        icon: Cpu,
        title: 'In-House R&D & Faster Customisation',
        summary: 'Feature requests go straight to our Indian R&D team for faster turnaround.',
        visual: {
          type: 'flow',
          steps: [
            { icon: MessageSquare, label: 'Request' },
            { icon: Cpu, label: 'Coimbatore R&D' },
            { icon: Wrench, label: 'Customised' },
          ],
        },
      },
    ],
  },
];

const TOTAL_BENEFITS = PARTNER_JOURNEY.reduce((sum, s) => sum + s.benefits.length, 0);

const CHANNEL_TYPES = [
  'System Integrators (SI)',
  'Managed Service Providers (MSP)',
  'ISPs & Telecom Operators',
  'Value-Added Resellers (VAR)',
  'Public Sector & GeM Partners',
];

function VisualNode({ item, color }: { item: VisualItem; color: string }) {
  const Icon = item.icon;
  return (
    <div className="flex-1 min-w-0 flex flex-col items-center text-center">
      <span
        className="w-7 h-7 rounded-full flex items-center justify-center"
        style={{ backgroundColor: `${color}14`, color }}
      >
        <Icon className="w-3.5 h-3.5" />
      </span>
      <span className="mt-1 text-[10px] font-semibold text-slate-600 leading-tight">{item.label}</span>
    </div>
  );
}

function BenefitInfographic({ visual, color }: { visual: BenefitVisual; color: string }) {
  if (visual.type === 'flow') {
    return (
      <div className="mt-2.5 flex items-start max-w-[260px]">
        {visual.steps.map((s, i) => (
          <React.Fragment key={s.label}>
            {i > 0 && (
              <ChevronRight aria-hidden="true" className="w-3.5 h-3.5 mt-[7px] shrink-0" style={{ color }} />
            )}
            <VisualNode item={s} color={color} />
          </React.Fragment>
        ))}
      </div>
    );
  }

  if (visual.type === 'icons') {
    return (
      <div
        className="mt-2.5 grid gap-1 max-w-[260px]"
        style={{ gridTemplateColumns: `repeat(${visual.items.length}, minmax(0, 1fr))` }}
      >
        {visual.items.map((item) => (
          <VisualNode key={item.label} item={item} color={color} />
        ))}
      </div>
    );
  }

  if (visual.type === 'badges') {
    return (
      <ul className="mt-2.5 flex flex-wrap gap-1.5">
        {visual.items.map((item) => (
          <li
            key={item}
            className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold border"
            style={{ backgroundColor: `${color}0F`, borderColor: `${color}33`, color }}
          >
            {item}
          </li>
        ))}
      </ul>
    );
  }

  const FromIcon = visual.from.icon;
  const ToIcon = visual.to.icon;
  return (
    <div className="mt-2.5 flex items-center gap-1.5">
      <div className="flex flex-col items-center text-center">
        <span
          className="w-9 h-9 rounded-full flex items-center justify-center text-white"
          style={{ backgroundColor: color }}
        >
          <FromIcon className="w-4 h-4" />
        </span>
        <span className="mt-1 text-[10px] font-semibold text-slate-600 leading-tight">{visual.from.label}</span>
      </div>
      <svg aria-hidden="true" width="28" height="64" viewBox="0 0 28 64" className="shrink-0 -mt-4">
        {[10, 32, 54].slice(0, visual.count).map((y) => (
          <line key={y} x1="0" y1="32" x2="28" y2={y} stroke={color} strokeWidth="1.5" strokeDasharray="3 3" />
        ))}
      </svg>
      <div className="flex flex-col gap-0.5 -mt-4">
        {Array.from({ length: visual.count }).map((_, i) => (
          <span
            key={i}
            className="w-5 h-5 rounded-full flex items-center justify-center"
            style={{ backgroundColor: `${color}14`, color }}
          >
            <ToIcon className="w-3 h-3" />
          </span>
        ))}
      </div>
      <span className="ml-1 -mt-4 text-[10px] font-semibold text-slate-600 leading-tight max-w-[70px]">
        {visual.to.label}
      </span>
    </div>
  );
}

export default function EcosystemContent() {
  return (
    <main id="main-content" className="min-h-screen bg-[#F4F8FD] text-slate-900 cyber-grid pt-10 pb-16">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-10">
          <span className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-[0.15em] text-[#1E3A8A] glossy-pill px-3 py-1 rounded-full">
            <Network className="w-3.5 h-3.5" />
            <span>Partner &amp; OEM Ecosystem</span>
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 mt-4">
            AnexGATE Authorized <span className="text-gradient-tricolor">Partner Network</span>
          </h1>
          <p className="mt-4 text-slate-600 text-sm sm:text-base leading-relaxed">
            AnexGATE partners with telecom operators, managed service providers, and system integrators across India to
            deliver indigenous Make-in-India firewalls, bonded Multi-WAN SD-WAN, and centralized cloud networking.
          </p>
        </div>

        {/* Partner Benefits: Journey Infographic */}
        <section className="mb-12">
          <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-widest text-[#059669] mb-2">
            <Handshake className="w-4 h-4" />
            <span>Partner Benefits</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">What You Get as an AnexGATE Partner</h2>
          <p className="text-sm text-slate-600 mt-2 mb-10">
            {TOTAL_BENEFITS} benefits across {PARTNER_JOURNEY.length} stages of your partner journey, from first
            training to long-term growth.
          </p>

          <ol className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-12 sm:gap-x-8">
            {PARTNER_JOURNEY.map((stage, i) => {
              const StageIcon = stage.icon;
              const next = PARTNER_JOURNEY[i + 1];
              return (
                <li key={stage.stage} className="relative">
                  {/* Connector to next stage (wide screens) */}
                  {next && (
                    <div
                      aria-hidden="true"
                      className="hidden xl:block absolute top-[27px] left-[68px] -right-[20px] h-[3px] rounded-full"
                      style={{ background: `linear-gradient(90deg, ${stage.color}, ${next.color})` }}
                    >
                      <span
                        className="cmd-beam-pulse absolute top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-white"
                        style={{ boxShadow: `0 0 8px ${next.color}` }}
                      />
                    </div>
                  )}

                  {/* Stage node */}
                  <div className="flex items-center gap-4 xl:block">
                    <div
                      className="relative w-14 h-14 shrink-0 rounded-full flex items-center justify-center text-white ring-4 ring-[#F4F8FD]"
                      style={{ backgroundColor: stage.color, boxShadow: `0 8px 24px ${stage.color}40` }}
                    >
                      <StageIcon className="w-6 h-6" />
                      <span
                        className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-white text-[10px] font-mono font-bold flex items-center justify-center shadow"
                        style={{ color: stage.color }}
                      >
                        {stage.step}
                      </span>
                    </div>
                    <div className="xl:mt-4">
                      <p className="text-[10px] font-mono font-bold uppercase tracking-widest" style={{ color: stage.color }}>
                        Stage {stage.step}
                      </p>
                      <h3 className="text-lg font-bold text-slate-900 leading-snug">{stage.stage}</h3>
                    </div>
                  </div>

                  {/* Benefits timeline */}
                  <ul
                    className="mt-6 ml-[27px] pl-6 border-l-2 border-dashed space-y-6"
                    style={{ borderColor: `${stage.color}55` }}
                  >
                    {stage.benefits.map((b) => {
                      const Icon = b.icon;
                      return (
                        <li key={b.title} className="relative">
                          <span
                            className="absolute -left-[37px] top-0 w-6 h-6 rounded-full bg-[#F4F8FD] border-2 flex items-center justify-center"
                            style={{ borderColor: stage.color, color: stage.color }}
                          >
                            <Icon className="w-3.5 h-3.5" />
                          </span>
                          <h4 className="text-sm font-bold text-slate-900 leading-snug">{b.title}</h4>
                          <p className="text-xs text-slate-600 mt-1 leading-snug">{b.summary}</p>
                          <BenefitInfographic visual={b.visual} color={stage.color} />
                          {b.link && (
                            <a
                              href={b.link.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-2 inline-flex items-center gap-1.5 text-xs font-mono font-bold hover:text-slate-900 transition-colors"
                              style={{ color: stage.color }}
                            >
                              {b.link.label}
                              <ArrowRight className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </li>
              );
            })}
          </ol>
        </section>

        {/* Channel Partner Types */}
        <section className="p-6 sm:p-7 rounded-2xl cyber-card cyber-card-purple">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Channel Partners</h2>
              <p className="text-sm text-slate-600 mt-1">Who can join the AnexGATE partner programme</p>
              <ul className="flex flex-wrap gap-2.5 mt-4">
                {CHANNEL_TYPES.map((c) => (
                  <li
                    key={c}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-sm font-semibold text-slate-700 shadow-sm"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#059669]" />
                    {c}
                  </li>
                ))}
              </ul>
            </div>
            <Link
              href="/work-with-us"
              className="shrink-0 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#1D4ED8] to-[#7C3AED] text-white font-bold text-sm hover:brightness-110 transition-all glossy-btn-primary"
            >
              <span>Become a Partner</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
 