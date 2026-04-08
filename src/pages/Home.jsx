import { Link } from 'react-router-dom'
import {
  FileText,
  Wand2,
  ShieldCheck,
  Printer,
  ArrowRight,
  Scale,
  Shield,
  Lightbulb,
} from 'lucide-react'
import Logo from '../components/Logo'

const tools = [
  {
    to: '/fact-builder',
    icon: FileText,
    color: 'bg-brand-50 text-brand-600',
    title: 'Build Your Case',
    subtitle: 'Fact Builder',
    desc: 'Turn the messy facts of your situation into a clear, organized legal narrative. We walk you through it step by step — no legal knowledge needed.',
  },
  {
    to: '/prompt-builder',
    icon: Wand2,
    color: 'bg-purple-50 text-purple-600',
    title: 'Generate Safe Prompts',
    subtitle: 'Prompt Builder',
    desc: 'Get expertly crafted prompts you can copy-paste into ChatGPT or other AI tools. Designed to get you better, safer answers for your specific legal situation.',
  },
  {
    to: '/red-flag-checker',
    icon: ShieldCheck,
    color: 'bg-red-50 text-danger-600',
    title: 'Check What AI Told You',
    subtitle: 'Red-Flag Checker',
    desc: "Paste any AI-generated legal text and we'll scan it for fake case citations, misstatements of law, outdated precedents, and weaknesses the other side might exploit.",
  },
  {
    to: '/court-packet',
    icon: Printer,
    color: 'bg-green-50 text-success-600',
    title: 'Print / Export',
    subtitle: 'Court-Visit Packet',
    desc: "Tell us about your next court appearance and we'll generate a preparation guide: what to expect, what to bring, and how to present your case effectively.",
  },
]

const stats = [
  { value: '75%+', label: 'of U.S. civil cases have a self-represented party' },
  { value: '324', label: 'U.S. cases with AI-use issues tracked by courts' },
  { value: '$350/hr', label: 'average attorney cost — out of reach for most' },
]

export default function Home() {
  return (
    <div>
      {/* Hero */}
      <section className="hero-gradient text-white py-20 lg:py-28">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex justify-center mb-6">
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl px-5 py-3">
              <Logo size="lg" showText dark />
            </div>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight mb-5">
            Use AI for Your Legal Case —<br />
            <span className="text-accent-400">Safely.</span>
          </h1>

          <p className="text-lg sm:text-xl text-white/80 max-w-2xl mx-auto mb-8 leading-relaxed">
            Pro-Se Pro helps self-represented litigants organize their case,
            generate safer AI prompts, catch AI mistakes, and prepare for court
            — all without giving legal advice.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/fact-builder"
              className="inline-flex items-center justify-center gap-2 bg-white text-brand-700 font-semibold px-7 py-3.5 rounded-xl text-base hover:bg-brand-50 transition-colors no-underline shadow-lg"
            >
              Get Started — It's Free
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="#how-it-works"
              className="inline-flex items-center justify-center gap-2 bg-white/10 text-white font-medium px-7 py-3.5 rounded-xl text-base hover:bg-white/20 transition-colors no-underline border border-white/20"
            >
              How It Works
            </a>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white border-b border-surface-200 py-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
            {stats.map((s, i) => (
              <div key={i}>
                <div className="text-3xl font-extrabold text-brand-700">{s.value}</div>
                <div className="text-sm text-surface-600 mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Problem / Solution */}
      <section className="py-16 lg:py-20 bg-surface-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-surface-900 mb-3">
              The Problem with Using AI for Legal Help
            </h2>
            <p className="text-surface-600 max-w-2xl mx-auto">
              AI tools like ChatGPT can be incredibly helpful, but they can also
              get you in serious trouble if used carelessly.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: Scale,
                title: 'Fake Case Citations',
                text: 'AI frequently invents case names, docket numbers, and legal holdings that don\'t exist. Filing these can result in sanctions.',
              },
              {
                icon: Shield,
                title: 'Wrong Jurisdiction',
                text: 'AI may apply laws from the wrong state or cite repealed statutes. What\'s true in New York may be wrong in Tennessee.',
              },
              {
                icon: Lightbulb,
                title: 'False Confidence',
                text: 'AI outputs look polished and professional, making it easy to trust them without verification. That confidence can backfire.',
              },
            ].map((item, i) => (
              <div key={i} className="bg-white rounded-xl p-6 border border-surface-200">
                <div className="w-10 h-10 bg-danger-50 text-danger-600 rounded-lg flex items-center justify-center mb-3">
                  <item.icon className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-surface-900 mb-2">{item.title}</h3>
                <p className="text-sm text-surface-600 leading-relaxed">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works / Tools */}
      <section id="how-it-works" className="py-16 lg:py-20 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-surface-900 mb-3">
              Four Tools to Keep You Safe
            </h2>
            <p className="text-surface-600 max-w-2xl mx-auto">
              Each tool addresses a critical gap in how pro se litigants use AI
              today. Use them in order, or jump to what you need.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {tools.map((tool, i) => (
              <Link key={i} to={tool.to} className="no-underline group">
                <div className="tool-card bg-surface-50 rounded-xl p-6 border border-surface-200 h-full">
                  <div className="flex items-start gap-4">
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${tool.color}`}
                    >
                      <tool.icon className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="text-xs font-medium text-surface-400 uppercase tracking-wider mb-0.5">
                        Step {i + 1} — {tool.subtitle}
                      </div>
                      <h3 className="text-lg font-bold text-surface-900 group-hover:text-brand-700 transition-colors mb-1.5">
                        {tool.title}
                      </h3>
                      <p className="text-sm text-surface-600 leading-relaxed">
                        {tool.desc}
                      </p>
                      <span className="inline-flex items-center gap-1 text-sm font-medium text-brand-600 mt-3 group-hover:gap-2 transition-all">
                        Open Tool <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-16 bg-brand-950 text-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold mb-4">
            Ready to Organize Your Case?
          </h2>
          <p className="text-white/70 mb-8">
            Start with the Fact Builder to get your case story straight, then
            use our other tools to prompt AI safely and catch its mistakes.
          </p>
          <Link
            to="/fact-builder"
            className="inline-flex items-center gap-2 bg-accent-500 hover:bg-accent-600 text-white font-semibold px-8 py-4 rounded-xl text-lg transition-colors no-underline shadow-lg"
          >
            Start Building Your Case
            <ArrowRight className="w-5 h-5" />
          </Link>
          <p className="text-xs text-white/40 mt-6 max-w-md mx-auto">
            Pro-Se Pro is a free educational tool. It does not provide legal
            advice and no attorney-client relationship is formed.
          </p>
        </div>
      </section>
    </div>
  )
}
