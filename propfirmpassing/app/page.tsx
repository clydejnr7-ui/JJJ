'use client'

import Link from 'next/link'
import { motion, useInView } from 'framer-motion'
import { useRef } from 'react'
import {
  Shield, Zap, TrendingUp, CheckCircle2, ChevronRight,
  Trophy, Clock, CreditCard, Star, Users, BarChart3,
  ArrowUpRight, Sparkles, Lock, Globe
} from 'lucide-react'
import Navbar from '@/components/Navbar'

const PRICING = [
  { size: '$5,000',  phase1: 29,  phase2: 22  },
  { size: '$10,000', phase1: 49,  phase2: 38  },
  { size: '$25,000', phase1: 79,  phase2: 59  },
  { size: '$50,000', phase1: 119, phase2: 89,  popular: true },
  { size: '$100,000',phase1: 159, phase2: 119 },
  { size: '$200,000',phase1: 219, phase2: 169 },
]

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } },
}

const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.5 } },
}

const stagger = {
  visible: { transition: { staggerChildren: 0.11 } },
}

function AnimatedStat({ value, label, prefix = '', suffix = '' }: { value: string; label: string; prefix?: string; suffix?: string }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })
  return (
    <div ref={ref} className="text-center">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="text-4xl md:text-5xl font-bold mb-2"
      >
        <span className="gradient-text">{prefix}{value}{suffix}</span>
      </motion.div>
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  )
}

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background overflow-hidden">
      <Navbar />

      {/* ── Background ─────────────────────────────────────── */}
      <div className="fixed inset-0 -z-10 grid-bg" />
      <div className="fixed inset-0 -z-10">
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-blue-600/8 rounded-full blur-[120px]" />
        <div className="absolute top-1/3 right-0 w-[500px] h-[500px] bg-violet-600/7 rounded-full blur-[100px]" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-indigo-600/6 rounded-full blur-[100px]" />
      </div>

      {/* ══ HERO ════════════════════════════════════════════ */}
      <section className="relative pt-32 pb-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">

            {/* Left: Copy */}
            <motion.div initial="hidden" animate="visible" variants={stagger}>
              <motion.div variants={fadeUp} className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full glass border border-emerald-500/25 text-sm text-emerald-400 mb-8">
                <span className="live-dot" />
                <span>Trusted by 500+ prop traders worldwide</span>
              </motion.div>

              <motion.h1 variants={fadeUp} className="text-5xl md:text-6xl lg:text-6xl font-bold mb-6 leading-[1.08] tracking-tight">
                Pass Your Prop Firm
                <span className="block gradient-text mt-2">Challenge. Guaranteed.</span>
              </motion.h1>

              <motion.p variants={fadeUp} className="text-lg text-muted-foreground max-w-lg mb-10 leading-relaxed">
                Our expert traders handle your challenge from start to finish. Submit your account, pay per phase, and receive your funded account — fast and stress-free.
              </motion.p>

              <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-4 mb-10">
                <Link
                  href="/signup"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl transition-all duration-300 glow-blue group text-base"
                >
                  Get Started Today
                  <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  href="#how-it-works"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 glass hover:bg-white/6 text-white font-semibold rounded-xl transition-all duration-300 border border-white/10 text-base"
                >
                  See How It Works
                </Link>
              </motion.div>

              <motion.div variants={fadeUp} className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
                <div className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-400" />Crypto & fiat payments</div>
                <div className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-400" />7-day challenge phases</div>
                <div className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-400" />94% pass rate</div>
              </motion.div>
            </motion.div>

            {/* Right: Floating dashboard cards */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.9, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="relative h-[420px] hidden lg:block"
            >
              {/* Card 1 – Active phase */}
              <div className="animate-float absolute top-0 left-8 glass-strong rounded-2xl p-5 w-[220px] shadow-2xl">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
                    <span className="live-dot" />
                    LIVE
                  </div>
                  <span className="text-xs text-muted-foreground">Phase 1</span>
                </div>
                <div className="text-sm font-semibold mb-0.5">FTMO $100K</div>
                <div className="text-xs text-muted-foreground mb-3">Account #839201</div>
                <div className="h-2 rounded-full bg-white/8 overflow-hidden mb-2">
                  <div className="h-full w-[57%] bg-gradient-to-r from-blue-500 to-emerald-500 rounded-full" />
                </div>
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Day 4 of 7</span>
                  <span className="text-blue-400">57%</span>
                </div>
              </div>

              {/* Card 2 – Pass rate */}
              <div className="animate-float-b absolute top-6 right-0 glass-strong rounded-2xl p-5 w-[190px] shadow-2xl">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/15 flex items-center justify-center">
                    <TrendingUp className="w-4 h-4 text-emerald-400" />
                  </div>
                  <span className="text-xs text-muted-foreground font-medium">Pass Rate</span>
                </div>
                <div className="text-4xl font-bold gradient-text-green mb-0.5">94%</div>
                <div className="flex items-center gap-1 text-xs text-emerald-400">
                  <ArrowUpRight className="w-3 h-3" />
                  +2% this quarter
                </div>
              </div>

              {/* Card 3 – Funded traders */}
              <div className="animate-float-c absolute bottom-8 left-1/2 -translate-x-1/2 glass-strong rounded-2xl p-5 w-[230px] shadow-2xl">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-blue-600/20 flex items-center justify-center">
                    <Trophy className="w-5 h-5 text-blue-400" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold">500+</div>
                    <div className="text-xs text-muted-foreground">Traders Funded</div>
                  </div>
                </div>
                <div className="mt-3 flex gap-1">
                  {['FTMO','The5ers','MyFx','TopStep'].map(f => (
                    <span key={f} className="text-[10px] px-1.5 py-0.5 rounded bg-white/6 text-muted-foreground border border-white/8">{f}</span>
                  ))}
                </div>
              </div>

              {/* Card 4 – Phase passed */}
              <div className="animate-float absolute bottom-28 right-4 glass-strong rounded-2xl p-4 w-[180px] shadow-2xl border border-emerald-500/20">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/15 flex items-center justify-center">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-emerald-400">Phase Passed!</div>
                    <div className="text-[10px] text-muted-foreground">E8 Funding $50K</div>
                  </div>
                </div>
              </div>

              {/* Decorative glow behind cards */}
              <div className="absolute inset-0 bg-blue-500/5 rounded-3xl blur-3xl -z-10" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* ══ TRUST BAR ═══════════════════════════════════════ */}
      <section className="py-10 px-4 border-y border-border">
        <div className="max-w-5xl mx-auto">
          <p className="text-center text-xs text-muted-foreground uppercase tracking-widest mb-6">Supporting challenges at top prop firms</p>
          <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
            {['FTMO', 'The 5%ers', 'TopStep', 'Apex Trader', 'E8 Funding', 'Blue Guardian', 'Funding Pips', 'The Funded Trader'].map(firm => (
              <span key={firm} className="text-sm font-semibold text-muted-foreground/60 hover:text-muted-foreground transition-colors cursor-default">{firm}</span>
            ))}
          </div>
        </div>
      </section>

      {/* ══ STATS ════════════════════════════════════════════ */}
      <section className="py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-4">
            <AnimatedStat value="94" suffix="%" label="Challenge pass rate" />
            <AnimatedStat value="500" suffix="+" label="Traders successfully funded" />
            <AnimatedStat value="7" label="Day average completion time" />
            <AnimatedStat prefix="$" value="2M+" label="In funded capital secured" />
          </div>
        </div>
      </section>

      {/* ══ HOW IT WORKS ════════════════════════════════════ */}
      <section id="how-it-works" className="py-24 px-4">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}
            className="text-center mb-16"
          >
            <motion.p variants={fadeUp} className="text-xs font-semibold uppercase tracking-widest text-blue-400 mb-3">Process</motion.p>
            <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl font-bold mb-4">
              Three steps to your funded account
            </motion.h2>
            <motion.p variants={fadeUp} className="text-muted-foreground max-w-xl mx-auto">
              We&apos;ve made the process simple, transparent, and fast. You focus on your next trade — we handle the challenge.
            </motion.p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6 relative">
            {/* Connecting line */}
            <div className="hidden md:block absolute top-8 left-[calc(16.66%+1rem)] right-[calc(16.66%+1rem)] h-px bg-gradient-to-r from-blue-500/30 via-violet-500/30 to-emerald-500/30" />

            {[
              {
                step: '01', icon: CreditCard, color: 'bg-blue-600/15 text-blue-400',
                title: 'Submit & Pay',
                description: 'Create your account, submit your prop firm credentials, and pay for Phase 1 securely with crypto or fiat via NowPayments.',
              },
              {
                step: '02', icon: BarChart3, color: 'bg-violet-600/15 text-violet-400',
                title: 'We Trade',
                description: 'Our expert traders take over your challenge. Track real-time progress from your dashboard — day by day, with full transparency.',
              },
              {
                step: '03', icon: Trophy, color: 'bg-emerald-600/15 text-emerald-400',
                title: 'Get Funded',
                description: 'Phase passed! Move to Phase 2 if needed, then collect your fully funded account credentials and start earning.',
              },
            ].map((item, i) => (
              <motion.div
                key={item.step}
                initial="hidden" whileInView="visible" viewport={{ once: true }}
                variants={{ hidden: { opacity: 0, y: 24 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] } } }}
                className="glass-card rounded-2xl p-7 relative"
              >
                <div className="flex items-center gap-3 mb-5">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${item.color.split(' ')[0]}`}>
                    <item.icon className={`w-5 h-5 ${item.color.split(' ')[1]}`} />
                  </div>
                  <span className="text-4xl font-black text-white/8">{item.step}</span>
                </div>
                <h3 className="font-bold text-lg mb-2">{item.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ FEATURES ════════════════════════════════════════ */}
      <section className="py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="text-center mb-14">
            <motion.p variants={fadeUp} className="text-xs font-semibold uppercase tracking-widest text-violet-400 mb-3">Why Choose Us</motion.p>
            <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl font-bold">Built for serious traders</motion.h2>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              { icon: Shield, color: 'text-blue-400 bg-blue-500/10', title: 'Secure Payments', desc: 'NowPayments integration with HMAC-verified webhooks. Your funds are always protected.' },
              { icon: Zap, color: 'text-yellow-400 bg-yellow-500/10', title: 'Lightning Fast', desc: 'Phase activation within hours of payment. No delays, no manual approval bottlenecks.' },
              { icon: BarChart3, color: 'text-violet-400 bg-violet-500/10', title: 'Live Tracking', desc: 'Real-time dashboard shows exactly where your challenge stands, updated every second.' },
              { icon: Lock, color: 'text-emerald-400 bg-emerald-500/10', title: 'Full Discretion', desc: 'Your account credentials are handled with military-grade privacy and security protocols.' },
              { icon: Globe, color: 'text-cyan-400 bg-cyan-500/10', title: 'All Major Firms', desc: 'We support FTMO, The5ers, TopStep, Apex, E8, Blue Guardian, Funding Pips, and more.' },
              { icon: Sparkles, color: 'text-pink-400 bg-pink-500/10', title: '94% Pass Rate', desc: 'Our track record speaks for itself. Hundreds of funded accounts and counting.' },
            ].map((f, i) => (
              <motion.div
                key={f.title}
                initial="hidden" whileInView="visible" viewport={{ once: true }}
                variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5, delay: i * 0.08 } } }}
                className="glass-card rounded-2xl p-6"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${f.color.split(' ')[1]}`}>
                  <f.icon className={`w-5 h-5 ${f.color.split(' ')[0]}`} />
                </div>
                <h3 className="font-semibold mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ PRICING ══════════════════════════════════════════ */}
      <section id="pricing" className="py-24 px-4">
        <div className="max-w-5xl mx-auto">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="text-center mb-6">
            <motion.p variants={fadeUp} className="text-xs font-semibold uppercase tracking-widest text-blue-400 mb-3">Pricing</motion.p>
            <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl font-bold mb-4">Pay per phase. By account size.</motion.h2>
            <motion.p variants={fadeUp} className="text-muted-foreground max-w-lg mx-auto">
              Each phase is paid <span className="text-foreground font-medium">before it starts</span>. No subscriptions, no hidden fees — only pay when you&apos;re ready for the next step.
            </motion.p>
          </motion.div>

          {/* Phase legend */}
          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
            className="flex flex-wrap justify-center gap-6 mb-10 text-sm"
          >
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-blue-500" />
              <span className="text-muted-foreground">Phase 1 — Challenge <span className="text-foreground">(paid upfront)</span></span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-violet-500" />
              <span className="text-muted-foreground">Phase 2 — Verification <span className="text-foreground">(paid after Phase 1 passes)</span></span>
            </div>
          </motion.div>

          {/* Pricing table */}
          <div className="overflow-hidden rounded-2xl border border-white/8">
            {/* Header */}
            <div className="grid grid-cols-4 bg-white/4 border-b border-white/8 px-6 py-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <div>Account Size</div>
              <div className="text-center text-blue-400">Phase 1 Price</div>
              <div className="text-center text-violet-400">Phase 2 Price</div>
              <div className="text-right">Total (Both Phases)</div>
            </div>

            {/* Rows */}
            {PRICING.map((row, i) => (
              <motion.div
                key={row.size}
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: i * 0.07, ease: [0.22, 1, 0.36, 1] }}
                className={`grid grid-cols-4 items-center px-6 py-5 border-b border-white/6 transition-colors group ${
                  row.popular
                    ? 'bg-blue-600/8 border-blue-500/20'
                    : 'hover:bg-white/2'
                }`}
              >
                {/* Account size */}
                <div className="flex items-center gap-3">
                  <span className="font-bold text-base">{row.size}</span>
                  {row.popular && (
                    <span className="px-2 py-0.5 bg-blue-600 rounded-full text-[10px] font-semibold text-white">
                      Most Popular
                    </span>
                  )}
                </div>

                {/* Phase 1 */}
                <div className="text-center">
                  <div className={`inline-flex flex-col items-center gap-0.5 px-4 py-2 rounded-xl ${row.popular ? 'bg-blue-600/15 border border-blue-500/25' : 'bg-white/4 border border-white/6'}`}>
                    <span className="text-xl font-bold text-blue-400">${row.phase1}</span>
                    <span className="text-[10px] text-muted-foreground">paid before start</span>
                  </div>
                </div>

                {/* Phase 2 */}
                <div className="text-center">
                  <div className={`inline-flex flex-col items-center gap-0.5 px-4 py-2 rounded-xl ${row.popular ? 'bg-violet-600/15 border border-violet-500/25' : 'bg-white/4 border border-white/6'}`}>
                    <span className="text-xl font-bold text-violet-400">${row.phase2}</span>
                    <span className="text-[10px] text-muted-foreground">paid if Phase 1 passes</span>
                  </div>
                </div>

                {/* Total */}
                <div className="text-right">
                  <span className="text-lg font-semibold">${row.phase1 + row.phase2}</span>
                  <div className="text-xs text-muted-foreground">total max</div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* What's included */}
          <motion.div
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}
            className="mt-8 grid md:grid-cols-2 gap-5"
          >
            {/* Phase 1 card */}
            <motion.div variants={fadeUp} className="glass-card rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-blue-600/15 flex items-center justify-center">
                  <CreditCard className="w-4 h-4 text-blue-400" />
                </div>
                <span className="font-semibold text-blue-400">Phase 1 — Challenge</span>
              </div>
              <ul className="space-y-2.5">
                {[
                  'Paid before the challenge begins',
                  'Expert trader handles your account',
                  '7-day challenge window',
                  'Live dashboard tracking',
                  'Email notifications on updates',
                ].map(f => (
                  <li key={f} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                    {f}
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* Phase 2 card */}
            <motion.div variants={fadeUp} className="glass-card rounded-2xl p-6 border-violet-500/15">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-violet-600/15 flex items-center justify-center">
                  <Trophy className="w-4 h-4 text-violet-400" />
                </div>
                <span className="font-semibold text-violet-400">Phase 2 — Verification</span>
              </div>
              <ul className="space-y-2.5">
                {[
                  'Paid only after Phase 1 is passed',
                  'Priority trader assignment',
                  '7-day verification window',
                  'Advanced progress tracking',
                  'Funded account delivered on pass',
                ].map(f => (
                  <li key={f} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
                    {f}
                  </li>
                ))}
              </ul>
            </motion.div>
          </motion.div>

          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="text-center mt-10">
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 px-10 py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-all duration-300 glow-blue text-base group"
            >
              Choose Your Account Size
              <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <p className="text-xs text-muted-foreground mt-3">Select your account size after signing up. Pay Phase 2 only if Phase 1 passes.</p>
          </motion.div>
        </div>
      </section>

      {/* ══ TESTIMONIALS ════════════════════════════════════ */}
      <section className="py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="text-center mb-14">
            <motion.p variants={fadeUp} className="text-xs font-semibold uppercase tracking-widest text-emerald-400 mb-3">Social Proof</motion.p>
            <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl font-bold">Traders love us</motion.h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-5">
            {[
              {
                name: 'Alex K.',
                firm: 'FTMO $100K',
                initials: 'AK',
                color: 'bg-blue-600',
                text: 'Phase 1 passed in just 5 days. The real-time dashboard kept me informed the whole way. Already on Phase 2 now.',
                rating: 5,
              },
              {
                name: 'Maria S.',
                firm: 'The 5%ers $200K',
                initials: 'MS',
                color: 'bg-violet-600',
                text: 'Crypto payment was instant, and the team was professional throughout. Got my funded account in under two weeks.',
                rating: 5,
              },
              {
                name: 'James L.',
                firm: 'TopStep $150K',
                initials: 'JL',
                color: 'bg-emerald-600',
                text: 'Admin updated my status within hours of completion. Fast, reliable, and exactly what I needed. Highly recommend.',
                rating: 5,
              },
            ].map((t, i) => (
              <motion.div
                key={t.name}
                initial="hidden" whileInView="visible" viewport={{ once: true }}
                variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6, delay: i * 0.1 } } }}
                className="glass-card rounded-2xl p-6"
              >
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: t.rating }).map((_, j) => (
                    <Star key={j} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-sm text-muted-foreground mb-5 leading-relaxed">&ldquo;{t.text}&rdquo;</p>
                <div className="flex items-center gap-3 pt-4 border-t border-border">
                  <div className={`w-9 h-9 rounded-full ${t.color} flex items-center justify-center text-xs font-bold text-white`}>
                    {t.initials}
                  </div>
                  <div>
                    <div className="font-semibold text-sm">{t.name}</div>
                    <div className="text-xs text-muted-foreground">{t.firm}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ CTA BANNER ══════════════════════════════════════ */}
      <section className="py-24 px-4">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="gradient-border rounded-3xl p-12 text-center relative overflow-hidden"
            style={{ background: 'rgba(8, 12, 28, 0.9)' }}
          >
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[400px] h-[200px] bg-blue-600/12 rounded-full blur-3xl pointer-events-none" />
            <div className="relative">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-600/15 border border-blue-500/25 text-sm text-blue-400 mb-6">
                <Sparkles className="w-4 h-4" />
                Limited spots available
              </div>
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Ready to get funded?
              </h2>
              <p className="text-muted-foreground mb-8 max-w-md mx-auto">
                Join 500+ traders who&apos;ve already passed their challenges. Your funded account is one step away.
              </p>
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 px-10 py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-all duration-300 glow-blue text-base group"
              >
                Start Phase 1 — from $29
                <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ══ FOOTER ══════════════════════════════════════════ */}
      <footer className="border-t border-border py-12 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-8">
            <div>
              <div className="font-bold text-xl gradient-text mb-1">PropFirmPassing</div>
              <p className="text-xs text-muted-foreground max-w-xs">
                Professional prop firm challenge passing. Fast, reliable, and fully transparent.
              </p>
            </div>
            <div className="flex gap-8 text-sm text-muted-foreground">
              <Link href="/privacy" className="hover:text-foreground transition-colors">Privacy Policy</Link>
              <Link href="/terms" className="hover:text-foreground transition-colors">Terms of Service</Link>
              <a href="mailto:support@propfirmpassing.online" className="hover:text-foreground transition-colors">Contact</a>
            </div>
          </div>
          <div className="border-t border-border pt-6 text-center text-xs text-muted-foreground">
            © {new Date().getFullYear()} PropFirmPassing. All rights reserved. · propfirmpassing.online
          </div>
        </div>
      </footer>
    </div>
  )
}
