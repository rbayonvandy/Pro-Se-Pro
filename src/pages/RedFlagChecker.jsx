import { useState } from 'react'
import {
  ShieldCheck,
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
  Search,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  ExternalLink,
} from 'lucide-react'
import { DisclaimerBlock, InlineDisclaimer } from '../components/Disclaimer'

// Pattern-based red flag detection (runs client-side, no AI API needed)
function analyzeText(text) {
  const flags = []
  const warnings = []
  const tips = []

  // Check for case citation patterns
  const casePattern = /([A-Z][a-z]+(?:\s(?:v\.?|vs\.?)\s)[A-Z][a-z]+(?:.*?)(?:\d+\s\w+\.?\s?\w*\.?\s\d+|\d+\sU\.S\.\s\d+|\d+\sF\.\s?\d+[a-z]*\s\d+|\d+\sS\.\s?Ct\.\s\d+))/g
  const citations = text.match(casePattern) || []
  if (citations.length > 0) {
    flags.push({
      type: 'citation',
      severity: 'high',
      title: `Found ${citations.length} case citation(s) that need verification`,
      detail: `The following citations were detected. AI frequently fabricates case names and citations. You MUST verify each one exists using Google Scholar (scholar.google.com) or a law library before using them in any filing.`,
      items: citations,
      action: 'Search each case name on Google Scholar (scholar.google.com) to confirm it exists.',
    })
  }

  // Check for statute references
  const statutePattern = /(?:§\s?\d+[\w.-]*|\d+\s(?:U\.S\.C\.|C\.F\.R\.|Stat\.)\s§?\s?\d+[\w.-]*|(?:Cal\.|N\.Y\.|Tex\.|Fla\.|Ill\.|Ohio|Pa\.)\s\w+\.?\s(?:Code|Law|Stat)\.?\s(?:Ann\.\s)?§?\s?\d+[\w.-]*)/g
  const statutes = text.match(statutePattern) || []
  if (statutes.length > 0) {
    warnings.push({
      type: 'statute',
      severity: 'medium',
      title: `Found ${statutes.length} statute reference(s) to verify`,
      detail: 'AI sometimes cites repealed, renumbered, or nonexistent statutes. Verify each one on your state legislature\'s website.',
      items: statutes,
      action: 'Look up each statute on your state\'s official legislative website to confirm it exists and is current.',
    })
  }

  // Check for confident legal claims
  const certaintyPhrases = [
    /the law (?:clearly |plainly |unambiguously )?(?:requires|states|mandates|provides|establishes)/gi,
    /(?:it is |this is )?(?:well[- ])?(?:settled|established|clear) (?:law |that )/gi,
    /(?:courts have )?(?:uniformly|consistently|unanimously) (?:held|ruled|found)/gi,
    /there is no (?:question|doubt|dispute) (?:that |about )/gi,
    /you (?:will|shall) (?:definitely|certainly|undoubtedly) (?:win|prevail|succeed)/gi,
  ]
  const overconfidentMatches = []
  for (const pattern of certaintyPhrases) {
    const matches = text.match(pattern)
    if (matches) overconfidentMatches.push(...matches)
  }
  if (overconfidentMatches.length > 0) {
    warnings.push({
      type: 'overconfidence',
      severity: 'medium',
      title: 'Overconfident legal language detected',
      detail: 'AI often states things with more certainty than warranted. Phrases like these may be misleading — the law is rarely as clear-cut as AI makes it sound.',
      items: overconfidentMatches.slice(0, 5),
      action: 'Be skeptical of any AI statement that sounds too definitive. The other side will likely argue the opposite.',
    })
  }

  // Check for potential jurisdiction issues
  const stateNames = [
    'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado',
    'Connecticut', 'Delaware', 'Florida', 'Georgia', 'Hawaii', 'Idaho',
    'Illinois', 'Indiana', 'Iowa', 'Kansas', 'Kentucky', 'Louisiana',
    'Maine', 'Maryland', 'Massachusetts', 'Michigan', 'Minnesota',
    'Mississippi', 'Missouri', 'Montana', 'Nebraska', 'Nevada',
    'New Hampshire', 'New Jersey', 'New Mexico', 'New York',
    'North Carolina', 'North Dakota', 'Ohio', 'Oklahoma', 'Oregon',
    'Pennsylvania', 'Rhode Island', 'South Carolina', 'South Dakota',
    'Tennessee', 'Texas', 'Utah', 'Vermont', 'Virginia', 'Washington',
    'West Virginia', 'Wisconsin', 'Wyoming',
  ]
  const mentionedStates = stateNames.filter((s) => text.includes(s))
  if (mentionedStates.length > 1) {
    warnings.push({
      type: 'jurisdiction',
      severity: 'medium',
      title: `Multiple states mentioned: ${mentionedStates.join(', ')}`,
      detail: 'The AI response references laws or cases from multiple states. Make sure the law being cited applies to YOUR state and YOUR case. AI commonly mixes up jurisdictions.',
      items: [],
      action: 'Confirm that every law and case referenced applies to the state where your case is filed.',
    })
  }

  // Check for quotation marks (potential fabricated quotes)
  const quotePattern = /"([^"]{20,})"/g
  const quotes = []
  let qMatch
  while ((qMatch = quotePattern.exec(text)) !== null) {
    quotes.push(qMatch[1])
  }
  if (quotes.length > 0) {
    flags.push({
      type: 'quotes',
      severity: 'high',
      title: `Found ${quotes.length} quoted passage(s) that need verification`,
      detail: 'AI frequently fabricates quotations from cases and statutes. Even when the case is real, the quote may be entirely made up. You must verify each quote against the original source.',
      items: quotes.map((q) => `"${q.substring(0, 80)}${q.length > 80 ? '...' : ''}"`),
      action: 'Look up the original source and confirm the quote is accurate before using it.',
    })
  }

  // Check for common AI hedge phrases (good sign)
  const hedges = [
    /I (?:should note|want to clarify|must emphasize)/gi,
    /(?:please |you should )?consult (?:with )?(?:a |an )?(?:attorney|lawyer)/gi,
    /this is not legal advice/gi,
    /I (?:cannot|can't) provide legal advice/gi,
  ]
  let hedgeCount = 0
  for (const h of hedges) {
    const m = text.match(h)
    if (m) hedgeCount += m.length
  }
  if (hedgeCount > 0) {
    tips.push({
      type: 'hedge',
      severity: 'info',
      title: 'AI included appropriate disclaimers',
      detail: `The AI included ${hedgeCount} disclaimer/hedge phrase(s). This is a good sign, but it doesn't mean the rest of the content is accurate.`,
      items: [],
      action: 'Good — but still verify all factual and legal claims independently.',
    })
  }

  // General tips
  if (text.length > 100) {
    tips.push({
      type: 'general',
      severity: 'info',
      title: 'General Safety Reminders',
      detail: '',
      items: [
        'Never file an AI-generated document without reading and understanding every word of it.',
        'The other side will look for weaknesses — anticipate their arguments.',
        'Court clerks cannot give you legal advice, but they can help with procedural questions.',
        'Many courts have self-help centers or legal aid offices. Check if you qualify for free help.',
        'If the AI used legal terms you don\'t understand, ask it to explain in plain language.',
      ],
      action: '',
    })
  }

  return { flags, warnings, tips }
}

function FlagCard({ item, iconColor, bgColor, Icon }) {
  const [expanded, setExpanded] = useState(true)
  return (
    <div className={`${bgColor} border rounded-xl p-4 mb-3`}>
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-start gap-3 text-left"
      >
        <Icon className={`w-5 h-5 ${iconColor} shrink-0 mt-0.5`} />
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-surface-900 text-sm">{item.title}</h4>
            {expanded ? (
              <ChevronUp className="w-4 h-4 text-surface-400" />
            ) : (
              <ChevronDown className="w-4 h-4 text-surface-400" />
            )}
          </div>
        </div>
      </button>
      {expanded && (
        <div className="mt-2 ml-8">
          {item.detail && (
            <p className="text-sm text-surface-600 mb-2">{item.detail}</p>
          )}
          {item.items && item.items.length > 0 && (
            <ul className="space-y-1 mb-2">
              {item.items.map((it, i) => (
                <li
                  key={i}
                  className="text-sm bg-white/60 px-3 py-1.5 rounded-lg text-surface-800 font-mono"
                >
                  {it}
                </li>
              ))}
            </ul>
          )}
          {item.action && (
            <p className="text-sm font-medium text-surface-800 mt-2">
              <strong>What to do:</strong> {item.action}
            </p>
          )}
        </div>
      )}
    </div>
  )
}

export default function RedFlagChecker() {
  const [text, setText] = useState('')
  const [results, setResults] = useState(null)
  const [showTips, setShowTips] = useState(true)
  const [copied, setCopied] = useState(false)

  const handleCheck = () => {
    setResults(analyzeText(text))
  }

  const generateReport = () => {
    if (!results) return ''
    let report = `PRO-SE PRO — RED FLAG REPORT\n${'='.repeat(40)}\n\n`

    if (results.flags.length > 0) {
      report += `HIGH-PRIORITY FLAGS (${results.flags.length})\n${'-'.repeat(30)}\n`
      results.flags.forEach((f) => {
        report += `\n⚠ ${f.title}\n${f.detail}\n`
        if (f.items.length) report += f.items.map((i) => `  • ${i}`).join('\n') + '\n'
        if (f.action) report += `→ Action: ${f.action}\n`
      })
    }

    if (results.warnings.length > 0) {
      report += `\nWARNINGS (${results.warnings.length})\n${'-'.repeat(30)}\n`
      results.warnings.forEach((w) => {
        report += `\n⚡ ${w.title}\n${w.detail}\n`
        if (w.items.length) report += w.items.map((i) => `  • ${i}`).join('\n') + '\n'
        if (w.action) report += `→ Action: ${w.action}\n`
      })
    }

    if (results.tips.length > 0) {
      report += `\nTIPS\n${'-'.repeat(30)}\n`
      results.tips.forEach((t) => {
        report += `\nℹ ${t.title}\n`
        if (t.detail) report += `${t.detail}\n`
        if (t.items.length) report += t.items.map((i) => `  • ${i}`).join('\n') + '\n'
      })
    }

    report += `\n${'='.repeat(40)}\nDISCLAIMER: This analysis is NOT legal advice. It is a basic pattern-matching scan and may miss issues or flag false positives. Always verify everything with a licensed attorney or official legal resources.\n`
    return report
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(generateReport())
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 bg-red-50 text-danger-600 text-sm font-medium px-4 py-1.5 rounded-full mb-4">
          <ShieldCheck className="w-4 h-4" />
          Step 3 of 4 — Red-Flag Checker
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-surface-900 mb-2">
          Check What AI Told You
        </h1>
        <p className="text-surface-600 max-w-lg mx-auto">
          Paste any AI-generated legal text below and we'll scan it for common
          red flags — fake citations, wrong laws, and weaknesses the other side
          might exploit.
        </p>
      </div>

      {/* Tips */}
      <button
        onClick={() => setShowTips(!showTips)}
        className="flex items-center gap-1.5 text-sm text-danger-600 font-medium mb-4 hover:text-danger-500"
      >
        {showTips ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        {showTips ? 'Hide' : 'Show'} What We Check For
      </button>
      {showTips && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6 text-sm text-surface-700">
          <strong className="text-danger-600">Our scan looks for:</strong>
          <ul className="mt-2 space-y-1 list-disc list-inside">
            <li><strong>Case citations</strong> — AI frequently invents fake case names and docket numbers</li>
            <li><strong>Statute references</strong> — AI sometimes cites repealed or nonexistent laws</li>
            <li><strong>Quoted passages</strong> — Even when the case is real, AI often fabricates the quote</li>
            <li><strong>Overconfident language</strong> — Phrases that sound too definitive may be misleading</li>
            <li><strong>Jurisdiction issues</strong> — AI may mix up laws from different states</li>
          </ul>
          <p className="mt-2 text-xs text-surface-500 italic">
            Note: This is a pattern-based scan, not a comprehensive legal review. It may miss issues
            or flag things that are actually fine. Always verify independently.
          </p>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-surface-200 shadow-sm p-6 sm:p-8">
        <div>
          <label className="block text-sm font-semibold text-surface-800 mb-1.5">
            Paste the AI-generated text you want to check:
          </label>
          <textarea
            rows={10}
            placeholder="Paste the response you got from ChatGPT, Perplexity, Claude, or any other AI tool here..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full border border-surface-300 rounded-xl px-4 py-3 text-surface-800 leading-relaxed font-mono text-sm"
          />
          <p className="text-xs text-surface-400 mt-1">
            {text.length} characters
          </p>
        </div>

        <button
          onClick={handleCheck}
          disabled={text.trim().length < 20}
          className="w-full mt-4 flex items-center justify-center gap-2 text-sm font-semibold text-white bg-danger-600 hover:bg-danger-500 disabled:bg-surface-300 disabled:cursor-not-allowed px-6 py-3 rounded-xl transition-colors"
        >
          <Search className="w-4 h-4" />
          Scan for Red Flags
        </button>

        {/* Results */}
        {results && (
          <div className="mt-8 pt-6 border-t border-surface-200">
            {/* Summary bar */}
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-surface-900">Scan Results</h3>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 text-sm font-medium text-danger-600 hover:text-danger-500 bg-red-50 px-3 py-1.5 rounded-lg transition-colors"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied!' : 'Copy Report'}
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 mb-6">
              <div className="bg-red-50 rounded-xl p-3 text-center">
                <div className="text-2xl font-bold text-danger-600">{results.flags.length}</div>
                <div className="text-xs text-surface-600">High Priority</div>
              </div>
              <div className="bg-amber-50 rounded-xl p-3 text-center">
                <div className="text-2xl font-bold text-amber-600">{results.warnings.length}</div>
                <div className="text-xs text-surface-600">Warnings</div>
              </div>
              <div className="bg-blue-50 rounded-xl p-3 text-center">
                <div className="text-2xl font-bold text-brand-600">{results.tips.length}</div>
                <div className="text-xs text-surface-600">Tips</div>
              </div>
            </div>

            {results.flags.length === 0 && results.warnings.length === 0 && (
              <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-4 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-success-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-surface-900 text-sm">No obvious red flags detected</h4>
                  <p className="text-sm text-surface-600 mt-1">
                    Our scan didn't find common patterns of AI errors. However, this does{' '}
                    <strong>NOT</strong> mean the content is accurate. You should still verify
                    all claims, citations, and legal statements independently.
                  </p>
                </div>
              </div>
            )}

            {/* High priority flags */}
            {results.flags.map((f, i) => (
              <FlagCard
                key={`flag-${i}`}
                item={f}
                Icon={AlertCircle}
                iconColor="text-danger-600"
                bgColor="bg-red-50 border-red-200"
              />
            ))}

            {/* Warnings */}
            {results.warnings.map((w, i) => (
              <FlagCard
                key={`warn-${i}`}
                item={w}
                Icon={AlertTriangle}
                iconColor="text-amber-600"
                bgColor="bg-amber-50 border-amber-200"
              />
            ))}

            {/* Tips */}
            {results.tips.map((t, i) => (
              <FlagCard
                key={`tip-${i}`}
                item={t}
                Icon={CheckCircle2}
                iconColor="text-brand-600"
                bgColor="bg-blue-50 border-blue-200"
              />
            ))}

            {/* Verification resources */}
            <div className="mt-6 bg-surface-50 border border-surface-200 rounded-xl p-4">
              <h4 className="font-semibold text-surface-900 text-sm mb-2">
                Free Verification Resources
              </h4>
              <div className="space-y-2 text-sm text-surface-600">
                <div className="flex items-center gap-2">
                  <ExternalLink className="w-3.5 h-3.5 text-brand-600" />
                  <span><strong>Google Scholar</strong> (scholar.google.com) — Search for case names to see if they exist</span>
                </div>
                <div className="flex items-center gap-2">
                  <ExternalLink className="w-3.5 h-3.5 text-brand-600" />
                  <span><strong>Your state court website</strong> — Look up local rules and procedures</span>
                </div>
                <div className="flex items-center gap-2">
                  <ExternalLink className="w-3.5 h-3.5 text-brand-600" />
                  <span><strong>Law library</strong> — Many courthouses have free law libraries open to the public</span>
                </div>
                <div className="flex items-center gap-2">
                  <ExternalLink className="w-3.5 h-3.5 text-brand-600" />
                  <span><strong>Legal aid</strong> — Search "legal aid" + your state for free or low-cost help</span>
                </div>
              </div>
            </div>

            <DisclaimerBlock />
          </div>
        )}
      </div>

      <InlineDisclaimer />
    </div>
  )
}
