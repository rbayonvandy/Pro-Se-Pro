import { useState } from 'react'
import {
  FileText,
  ArrowRight,
  ArrowLeft,
  Copy,
  Check,
  HelpCircle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'
import StepIndicator from '../components/StepIndicator'
import { DisclaimerBlock, InlineDisclaimer } from '../components/Disclaimer'

const CASE_TYPES = [
  { value: '', label: 'Select your case type...' },
  { value: 'eviction', label: 'Eviction / Housing' },
  { value: 'small-claims', label: 'Small Claims (Money Dispute)' },
  { value: 'family', label: 'Family Law (Custody, Divorce, Support)' },
  { value: 'employment', label: 'Employment Dispute' },
  { value: 'consumer', label: 'Consumer / Debt Collection' },
  { value: 'personal-injury', label: 'Personal Injury' },
  { value: 'contract', label: 'Contract Dispute' },
  { value: 'landlord-tenant', label: 'Landlord-Tenant (Other)' },
  { value: 'other', label: 'Other' },
]

const ROLES = [
  { value: '', label: 'Select your role...' },
  { value: 'plaintiff', label: 'Plaintiff (I am suing / filing the case)' },
  { value: 'defendant', label: 'Defendant (I was sued / responding to a case)' },
  { value: 'petitioner', label: 'Petitioner (I am requesting something from the court)' },
  { value: 'respondent', label: 'Respondent (I am responding to a petition)' },
]

const STATES = [
  '', 'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado',
  'Connecticut', 'Delaware', 'Florida', 'Georgia', 'Hawaii', 'Idaho', 'Illinois',
  'Indiana', 'Iowa', 'Kansas', 'Kentucky', 'Louisiana', 'Maine', 'Maryland',
  'Massachusetts', 'Michigan', 'Minnesota', 'Mississippi', 'Missouri', 'Montana',
  'Nebraska', 'Nevada', 'New Hampshire', 'New Jersey', 'New Mexico', 'New York',
  'North Carolina', 'North Dakota', 'Ohio', 'Oklahoma', 'Oregon', 'Pennsylvania',
  'Rhode Island', 'South Carolina', 'South Dakota', 'Tennessee', 'Texas', 'Utah',
  'Vermont', 'Virginia', 'Washington', 'West Virginia', 'Wisconsin', 'Wyoming',
  'District of Columbia',
]

const steps = ['Case Info', 'Your Facts', 'Key Dates', 'Review']

function HelpTip({ text }) {
  const [open, setOpen] = useState(false)
  return (
    <span className="relative inline-block ml-1">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="text-surface-400 hover:text-brand-600 transition-colors"
      >
        <HelpCircle className="w-4 h-4" />
      </button>
      {open && (
        <span className="absolute left-0 top-6 z-10 bg-surface-800 text-white text-xs rounded-lg p-3 w-64 shadow-lg">
          {text}
          <button
            onClick={() => setOpen(false)}
            className="block mt-2 text-brand-300 underline text-xs"
          >
            Got it
          </button>
        </span>
      )}
    </span>
  )
}

export default function FactBuilder() {
  const [step, setStep] = useState(0)
  const [copied, setCopied] = useState(false)
  const [showTips, setShowTips] = useState(true)

  const [form, setForm] = useState({
    caseType: '',
    caseTypeOther: '',
    role: '',
    state: '',
    county: '',
    opposingParty: '',
    whatHappened: '',
    whatYouWant: '',
    keyDates: '',
    evidence: '',
    priorActions: '',
  })

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  const canAdvance = () => {
    if (step === 0)
      return form.caseType && form.role && form.state
    if (step === 1)
      return form.whatHappened.trim().length > 20
    if (step === 2) return true
    return true
  }

  // --- Helpers for narrative generation ---
  const getCaseInfo = () => {
    const caseLabel = form.caseType === 'other'
      ? form.caseTypeOther
      : CASE_TYPES.find((c) => c.value === form.caseType)?.label
    const isPlaintiffSide = form.role === 'plaintiff' || form.role === 'petitioner'
    const partyTitle = form.role === 'plaintiff' ? 'Plaintiff'
      : form.role === 'defendant' ? 'Defendant'
      : form.role === 'petitioner' ? 'Petitioner'
      : 'Respondent'
    const opposingTitle = isPlaintiffSide
      ? (form.role === 'petitioner' ? 'Respondent' : 'Defendant')
      : (form.role === 'respondent' ? 'Petitioner' : 'Plaintiff')
    const jurisdiction = form.county
      ? `${form.county} County, ${form.state}`
      : form.state
    const opposingName = form.opposingParty || `[${opposingTitle}]`
    return { caseLabel, isPlaintiffSide, partyTitle, opposingTitle, jurisdiction, opposingName }
  }

  // Rewrite informal prose into formal legal language
  const formalize = (rawText, partyTitle, opposingTitle, opposingName) => {
    let text = rawText.trim()

    // --- Phase 1: Whole-phrase replacements (order matters) ---
    const phrases = [
      // Compound phrases with "my/the" + role noun → opposing party
      [/\b(?:my|the) (?:landlord|property manager|management company|property management company)(?:'s)?\b/gi, opposingTitle],
      [/\b(?:my|the) employer(?:'s)?\b/gi, opposingTitle],
      [/\b(?:the )?(?:other side|other party|opposing party)\b/gi, opposingTitle],
      // "they/them/their" when clearly referring to the opposing party (at sentence start or after period)
      [/(?:^|\. )They /gm, `. ${opposingTitle} `],
      [/(?:^|\. )them /gm, `. ${opposingTitle} `],
      // First-person → third-person with correct verb conjugation
      [/\bI am\b/g, `${partyTitle} is`],
      [/\bI was\b/g, `${partyTitle} was`],
      [/\bI have\b/g, `${partyTitle} has`],
      [/\bI had\b/g, `${partyTitle} had`],
      [/\bI do\b/g, `${partyTitle} does`],
      [/\bI did\b/g, `${partyTitle} did`],
      [/\bI don't\b/gi, `${partyTitle} does not`],
      [/\bI didn't\b/gi, `${partyTitle} did not`],
      [/\bI can't\b/gi, `${partyTitle} cannot`],
      [/\bI can\b/g, `${partyTitle} can`],
      [/\bI could\b/g, `${partyTitle} could`],
      [/\bI would\b/g, `${partyTitle} would`],
      [/\bI will\b/g, `${partyTitle} will`],
      [/\bI won't\b/gi, `${partyTitle} will not`],
      [/\bI believe\b/g, `${partyTitle} believes`],
      [/\bI think\b/g, `${partyTitle} believes`],
      [/\bI feel\b/g, `${partyTitle} contends`],
      [/\bI understand\b/g, `${partyTitle} understands`],
      [/\bI know\b/g, `${partyTitle} is aware`],
      [/\bI want\b/g, `${partyTitle} requests`],
      [/\bI need\b/g, `${partyTitle} requires`],
      [/\bI live\b/g, `${partyTitle} resides`],
      [/\bI own\b/g, `${partyTitle} owns`],
      [/\bI owe\b/g, `${partyTitle} owes`],
      [/\bI live\b/g, `${partyTitle} resides`],
      [/\bI reside\b/g, `${partyTitle} resides`],
      [/\bI work\b/g, `${partyTitle} works`],
      // Common past-tense (no conjugation change needed for 3rd person past)
      [/\bI ('ve|have) been\b/gi, `${partyTitle} has been`],
      [/\bI ('ve|have) had\b/gi, `${partyTitle} has had`],
      [/\bI ('ve|have) not\b/gi, `${partyTitle} has not`],
      [/\bI'm\b/gi, `${partyTitle} is`],
      [/\bI've\b/gi, `${partyTitle} has`],
      // Catch-all: "I [past-tense verb]" — 3rd person past tense is the same
      [/\bI ([a-z]+ed)\b/g, `${partyTitle} $1`],
      [/\bI ([a-z]+[^s\s])\b/g, (match, verb) => {
        // For remaining "I + verb", add 's' for present tense
        const pastIndicators = /^(was|were|had|did|got|went|came|made|took|gave|found|told|said|sent|paid|put|ran|saw|knew|left|kept|let|set|cut|hit|hurt|read|became|began|broke|brought|built|bought|caught|chose|dealt|drew|drove|ate|fell|felt|flew|forgot|forgave|froze|grew|heard|held|hid|hung|kept|laid|led|lost|meant|met|proved|rode|rose|sang|sat|shook|shot|showed|shut|slept|slid|spoke|spent|split|spread|stood|stole|struck|swore|swept|swam|swung|taught|tore|threw|understood|woke|wore|won|wrote|filed|called|asked|tried|moved|lived|worked|signed|hired|entered|placed|discovered|terminated|regained|performed|received|contacted)$/
        if (pastIndicators.test(verb)) return `${partyTitle} ${verb}`
        return `${partyTitle} ${verb}s`
      }],
      // Possessives and object pronouns
      [/\bmy\b/gi, `${partyTitle}'s`],
      [/\bmine\b/gi, `${partyTitle}'s`],
      [/\bme\b/g, partyTitle],
      [/\bmyself\b/gi, partyTitle],
    ]

    for (const [pattern, replacement] of phrases) {
      text = text.replace(pattern, replacement)
    }

    // --- Phase 2: Informal language → formal legal language ---
    const formalizations = [
      [/\bmessed up\b/gi, 'acted negligently'],
      [/\bfumbled\b/gi, 'failed to perform adequately'],
      [/\bbotched\b/gi, 'negligently mishandled'],
      [/\bgot angry\b/gi, 'became adversarial'],
      [/\bgot upset\b/gi, 'became adversarial'],
      [/\bnot fair\b/gi, 'improper and contrary to law'],
      [/\bisn't fair\b/gi, 'is improper and contrary to law'],
      [/\bkicked (?:me |us )?out\b/gi, 'unlawfully dispossessed'],
      [/\bgot fired\b/gi, 'was wrongfully terminated'],
      [/\bfired me\b/gi, `wrongfully terminated ${partyTitle}`],
      [/\bgot evicted\b/gi, 'was subject to eviction proceedings'],
      [/\bripped (?:me )?off\b/gi, 'defrauded'],
      [/\bscammed\b/gi, 'defrauded'],
      [/\blied(?: to me)?\b/gi, 'made material misrepresentations'],
      [/\bbroke the contract\b/gi, 'breached the agreement'],
      [/\bbroke their promise\b/gi, 'breached the agreement'],
      [/\bdidn't pay\b/gi, 'failed to pay'],
      [/\bdid not pay\b/gi, 'failed to pay'],
      [/\bnever paid\b/gi, 'failed to pay'],
      [/\bhurt me\b/gi, `caused injury to ${partyTitle}`],
      [/\bwon't fix\b/gi, 'has failed and refused to remediate'],
      [/\brefused to fix\b/gi, 'failed and refused to remediate'],
      [/\ba lot of money\b/gi, 'substantial monetary damages'],
      [/\batrocious\b/gi, 'grossly deficient'],
      [/\bincompetent\b/gi, 'negligent'],
      [/\bdoubled down\b/gi, 'continued and escalated the violation'],
      [/\bterrible condition\b/gi, 'a state of serious disrepair'],
      [/\bin the hole\b/gi, 'in monetary losses'],
      [/\bcookie cutter\b/gi, 'generic and non-substantive'],
      [/\bmake (?:me|us) whole\b/gi, `compensate ${partyTitle} for all damages sustained`],
      [/\bneed to make .+ whole\b/gi, `is obligated to compensate ${partyTitle} for all damages sustained`],
      [/\bthey need to\b/gi, `${opposingTitle} is required to`],
      [/\bthey should\b/gi, `${opposingTitle} should`],
      [/\bthey are\b/gi, `${opposingTitle} is`],
      [/\bthey were\b/gi, `${opposingTitle} was`],
      [/\bthey have\b/gi, `${opposingTitle} has`],
      [/\bthey had\b/gi, `${opposingTitle} had`],
      [/\bthey do\b/gi, `${opposingTitle} does`],
      [/\bthey don't\b/gi, `${opposingTitle} does not`],
      [/\bthey didn't\b/gi, `${opposingTitle} did not`],
      [/\bthey can\b/gi, `${opposingTitle} can`],
      [/\bthey will\b/gi, `${opposingTitle} will`],
      [/\bthey won't\b/gi, `${opposingTitle} will not`],
      [/\bthey refuse\b/gi, `${opposingTitle} refuses`],
      [/\bthey want\b/gi, `${opposingTitle} seeks`],
      // Catch-all: "they [past-tense verb]" — past tense is same in 3rd person
      [/\b[Tt]hey ([a-z]+ed)\b/g, `${opposingTitle} $1`],
      [/\b[Tt]hey ([a-z]+)\b/g, `${opposingTitle} $1`],
      // "them" as object
      [/\bthem\b/g, opposingTitle],
      [/\bseems predatory\b/gi, 'appears to constitute an unconscionable contract term'],
      [/\bhealth risk\b/gi, 'hazard to health and safety'],
      [/\bsure enough,?\s*/gi, 'As anticipated, '],
      [/\bneedless to say\b/gi, 'Notably,'],
      [/\bhere's a brief summary of the issue:\s*/gi, ''],
    ]

    for (const [pattern, replacement] of formalizations) {
      text = text.replace(pattern, replacement)
    }

    // --- Phase 3: Fix compound verbs ("Plaintiff resides... and own" → "and owns") ---
    // When "I live and own" becomes "Plaintiff resides and own", fix the second verb
    const compoundVerbFixes = [
      [/(\b(?:Plaintiff|Defendant|Petitioner|Respondent) \w+s?\b.*?) and own\b/g, '$1 and owns'],
      [/(\b(?:Plaintiff|Defendant|Petitioner|Respondent) \w+s?\b.*?) and live\b/g, '$1 and resides'],
      [/(\b(?:Plaintiff|Defendant|Petitioner|Respondent) \w+s?\b.*?) and have\b/g, '$1 and has'],
      [/(\b(?:Plaintiff|Defendant|Petitioner|Respondent) \w+s?\b.*?) and do\b/g, '$1 and does'],
    ]
    for (const [pattern, replacement] of compoundVerbFixes) {
      text = text.replace(pattern, replacement)
    }

    // --- Phase 4: Fix verb agreement after party title replacement ---
    // "Defendant refuse" → "Defendant refuses", "Defendant have" → "Defendant has", etc.
    const verbFixes = [
      [new RegExp(`\\b${opposingTitle} have\\b`, 'g'), `${opposingTitle} has`],
      [new RegExp(`\\b${opposingTitle} are\\b`, 'g'), `${opposingTitle} is`],
      [new RegExp(`\\b${opposingTitle} were\\b`, 'g'), `${opposingTitle} was`],
      [new RegExp(`\\b${opposingTitle} refuse\\b`, 'g'), `${opposingTitle} refuses`],
      [new RegExp(`\\b${opposingTitle} do\\b`, 'g'), `${opposingTitle} does`],
      [new RegExp(`\\b${opposingTitle} don't\\b`, 'g'), `${opposingTitle} does not`],
      [new RegExp(`\\b${partyTitle} have\\b`, 'g'), `${partyTitle} has`],
      [new RegExp(`\\b${partyTitle} are\\b`, 'g'), `${partyTitle} is`],
      [new RegExp(`\\b${partyTitle} were\\b`, 'g'), `${partyTitle} was`],
      [new RegExp(`\\b${partyTitle} refuse\\b`, 'g'), `${partyTitle} refuses`],
      [new RegExp(`\\b${partyTitle} do\\b`, 'g'), `${partyTitle} does`],
      [new RegExp(`\\b${partyTitle} don't\\b`, 'g'), `${partyTitle} does not`],
    ]
    for (const [pattern, replacement] of verbFixes) {
      text = text.replace(pattern, replacement)
    }

    // --- Phase 4: Clean up artifacts ---
    // Fix double spaces
    text = text.replace(/ {2,}/g, ' ')
    // Fix double commas or comma-period
    text = text.replace(/,{2,}/g, ',')
    text = text.replace(/,\./g, '.')
    // Fix ". ." or ".."
    text = text.replace(/\.{2,}/g, '.')
    // Fix ". . " at start from sentence-start replacements
    text = text.replace(/^\. /gm, '')
    // Capitalize after periods
    text = text.replace(/\. ([a-z])/g, (_, c) => `. ${c.toUpperCase()}`)

    return text
  }

  // Split raw text into clean paragraphs — one sentence per numbered paragraph
  const splitIntoParagraphs = (rawText, partyTitle, opposingTitle, opposingName) => {
    const formalized = formalize(rawText, partyTitle, opposingTitle, opposingName)

    // First split on line breaks
    const lineChunks = formalized
      .split(/\r?\n/)
      .map(p => p.replace(/^[-•*]\s*/, '').trim())
      .filter(p => p.length > 3)

    // Then split each chunk into individual sentences
    const sentences = []
    for (const chunk of lineChunks) {
      // Split on period + space + capital letter (lookbehind for sentence end)
      const parts = chunk.split(/(?<=\.)\s+(?=[A-Z])/)
      for (const part of parts) {
        const trimmed = part.trim()
        if (trimmed.length > 5) sentences.push(trimmed)
      }
    }

    return sentences.map(s => {
      let clean = s.charAt(0).toUpperCase() + s.slice(1)
      if (!/[.!?]$/.test(clean)) clean += '.'
      // Replace exclamation marks (too informal for legal docs)
      clean = clean.replace(/!/g, '.')
      clean = clean.replace(/\.{2,}/g, '.')
      return clean
    })
  }

  const generateNarrative = () => {
    const { caseLabel, partyTitle, opposingTitle, jurisdiction, opposingName } = getCaseInfo()
    const lines = []
    let n = 1

    lines.push('STATEMENT OF FACTS')
    lines.push('')

    // Intro paragraph identifying parties and nature of dispute
    lines.push(`${n}. This action arises from a ${caseLabel.toLowerCase()} dispute in ${jurisdiction}. ${partyTitle} brings this action against ${opposingName} ("${opposingTitle}").`)
    n++
    lines.push('')

    // Core facts — formalized from user's raw input
    const factParas = splitIntoParagraphs(form.whatHappened, partyTitle, opposingTitle, opposingName)
    for (const para of factParas) {
      lines.push(`${n}. ${para}`)
      n++
    }
    lines.push('')

    // Timeline (if provided)
    if (form.keyDates.trim()) {
      const raw = formalize(form.keyDates, partyTitle, opposingTitle, opposingName)
      const dateEntries = raw
        .split(/\r?\n/)
        .map(d => d.replace(/^[-•*]\s*/, '').trim())
        .filter(d => d.length > 3)
      if (dateEntries.length > 0) {
        lines.push(`${n}. The following is a chronology of relevant events:`)
        n++
        for (const entry of dateEntries) {
          let clean = entry.charAt(0).toUpperCase() + entry.slice(1)
          if (!/[.!?]$/.test(clean)) clean += '.'
          lines.push(`    - ${clean}`)
        }
        lines.push('')
      }
    }

    // Evidence (if provided)
    if (form.evidence.trim()) {
      const items = form.evidence.trim()
        .split(/\r?\n/)
        .map(e => e.replace(/^[-•*]\s*/, '').trim())
        .filter(e => e.length > 3)
      if (items.length > 0) {
        lines.push(`${n}. In support of the foregoing, the following evidence is available:`)
        n++
        for (const item of items) {
          let clean = item.charAt(0).toUpperCase() + item.slice(1)
          if (!/[.;]$/.test(clean)) clean += '.'
          lines.push(`    - ${clean}`)
        }
        lines.push('')
      }
    }

    // Prior actions (if provided)
    if (form.priorActions.trim()) {
      const actionParas = splitIntoParagraphs(form.priorActions, partyTitle, opposingTitle, opposingName)
      for (const para of actionParas) {
        lines.push(`${n}. ${para}`)
        n++
      }
      lines.push('')
    }

    return lines.join('\n')
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(generateNarrative())
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 bg-brand-50 text-brand-700 text-sm font-medium px-4 py-1.5 rounded-full mb-4">
          <FileText className="w-4 h-4" />
          Step 1 of 4 — Fact Builder
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-surface-900 mb-2">
          Build Your Case
        </h1>
        <p className="text-surface-600 max-w-lg mx-auto">
          Answer the questions below and we'll organize your facts into a clear,
          structured narrative you can use in your legal filings.
        </p>
      </div>

      {/* Tips toggle */}
      <button
        onClick={() => setShowTips(!showTips)}
        className="flex items-center gap-1.5 text-sm text-brand-600 font-medium mb-4 hover:text-brand-800"
      >
        {showTips ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        {showTips ? 'Hide' : 'Show'} Helpful Tips
      </button>
      {showTips && (
        <div className="bg-brand-50 border border-brand-200 rounded-xl p-4 mb-6 text-sm text-surface-700">
          <strong className="text-brand-800">Tips for this tool:</strong>
          <ul className="mt-2 space-y-1 list-disc list-inside">
            <li>Write in your own words — don't worry about "sounding legal"</li>
            <li>Be specific: include names, dates, addresses, and amounts</li>
            <li>Stick to facts — what happened, not how you felt about it</li>
            <li>This tool organizes your story; a lawyer should review it before you file anything</li>
          </ul>
        </div>
      )}

      <StepIndicator steps={steps} current={step} />

      <div className="bg-white rounded-2xl border border-surface-200 shadow-sm p-6 sm:p-8">
        {/* Step 0: Case Info */}
        {step === 0 && (
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-surface-800 mb-1.5">
                What type of case is this?
                <HelpTip text="Choose the category that best fits your situation. If none match, select 'Other' and type your own." />
              </label>
              <select
                value={form.caseType}
                onChange={set('caseType')}
                className="w-full border border-surface-300 rounded-xl px-4 py-3 text-surface-800 bg-white"
              >
                {CASE_TYPES.map((ct) => (
                  <option key={ct.value} value={ct.value}>{ct.label}</option>
                ))}
              </select>
              {form.caseType === 'other' && (
                <input
                  type="text"
                  placeholder="Describe your case type..."
                  value={form.caseTypeOther}
                  onChange={set('caseTypeOther')}
                  className="w-full mt-2 border border-surface-300 rounded-xl px-4 py-3"
                />
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-surface-800 mb-1.5">
                What is your role in this case?
                <HelpTip text="A Plaintiff or Petitioner is the person who started the case. A Defendant or Respondent is the person responding to it." />
              </label>
              <select
                value={form.role}
                onChange={set('role')}
                className="w-full border border-surface-300 rounded-xl px-4 py-3 text-surface-800 bg-white"
              >
                {ROLES.map((r) => (
                  <option key={r.value} value={r.value}>{r.label}</option>
                ))}
              </select>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-surface-800 mb-1.5">
                  What state is your case in?
                </label>
                <select
                  value={form.state}
                  onChange={set('state')}
                  className="w-full border border-surface-300 rounded-xl px-4 py-3 text-surface-800 bg-white"
                >
                  <option value="">Select a state...</option>
                  {STATES.filter(Boolean).map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-surface-800 mb-1.5">
                  County <span className="text-surface-400 font-normal">(optional)</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g., Davidson County"
                  value={form.county}
                  onChange={set('county')}
                  className="w-full border border-surface-300 rounded-xl px-4 py-3"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-surface-800 mb-1.5">
                Name of the other party{' '}
                <span className="text-surface-400 font-normal">(optional)</span>
              </label>
              <input
                type="text"
                placeholder="e.g., ABC Property Management LLC"
                value={form.opposingParty}
                onChange={set('opposingParty')}
                className="w-full border border-surface-300 rounded-xl px-4 py-3"
              />
            </div>
          </div>
        )}

        {/* Step 1: Facts */}
        {step === 1 && (
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-surface-800 mb-1.5">
                What happened? Tell your story in your own words.
                <HelpTip text="Write out the key events in the order they happened. Include who did what, when, and where. Don't worry about legal language — just tell us what happened as clearly as you can." />
              </label>
              <textarea
                rows={8}
                placeholder="Example: On January 15, 2025, my landlord John Smith sent me a letter saying I had 3 days to move out of my apartment at 123 Main St. I had been living there for 2 years and always paid rent on time. I believe this eviction notice was given because I complained about a broken heater in December 2024..."
                value={form.whatHappened}
                onChange={set('whatHappened')}
                className="w-full border border-surface-300 rounded-xl px-4 py-3 text-surface-800 leading-relaxed"
              />
              <p className="text-xs text-surface-400 mt-1">
                {form.whatHappened.length < 20
                  ? `Please write at least 20 characters (currently ${form.whatHappened.length})`
                  : `${form.whatHappened.length} characters`}
              </p>
            </div>

          </div>
        )}

        {/* Step 2: Dates & Evidence */}
        {step === 2 && (
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-surface-800 mb-1.5">
                Key dates and timeline{' '}
                <span className="text-surface-400 font-normal">(optional but recommended)</span>
                <HelpTip text="List the important dates in order. This helps the court understand your timeline." />
              </label>
              <textarea
                rows={5}
                placeholder="Example:
- March 2023: Signed lease at 123 Main St
- December 2024: Reported broken heater to landlord
- January 15, 2025: Received 3-day eviction notice
- January 18, 2025: Filed response with the court"
                value={form.keyDates}
                onChange={set('keyDates')}
                className="w-full border border-surface-300 rounded-xl px-4 py-3 text-surface-800 leading-relaxed"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-surface-800 mb-1.5">
                What evidence do you have?{' '}
                <span className="text-surface-400 font-normal">(optional)</span>
                <HelpTip text="List any documents, photos, texts, emails, witnesses, or other proof that supports your story." />
              </label>
              <textarea
                rows={4}
                placeholder="Example:
- Copy of the lease agreement
- Text messages with landlord about heater repair
- Photos of the broken heater
- Bank statements showing rent payments"
                value={form.evidence}
                onChange={set('evidence')}
                className="w-full border border-surface-300 rounded-xl px-4 py-3 text-surface-800 leading-relaxed"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-surface-800 mb-1.5">
                Have you already taken any legal steps?{' '}
                <span className="text-surface-400 font-normal">(optional)</span>
                <HelpTip text="Have you filed anything with the court, sent any letters, or taken any other legal action? If so, describe it here." />
              </label>
              <textarea
                rows={3}
                placeholder="Example: I filed an answer to the eviction complaint on January 18. I also sent a certified letter to the landlord requesting repairs on December 5."
                value={form.priorActions}
                onChange={set('priorActions')}
                className="w-full border border-surface-300 rounded-xl px-4 py-3 text-surface-800 leading-relaxed"
              />
            </div>
          </div>
        )}

        {/* Step 3: Review */}
        {step === 3 && (
          <div>
            {/* Statement of Facts */}
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-surface-900">
                Your Statement of Facts
              </h3>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 text-sm font-medium text-brand-600 hover:text-brand-800 bg-brand-50 px-3 py-1.5 rounded-lg transition-colors"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied!' : 'Copy to Clipboard'}
              </button>
            </div>
            <p className="text-xs text-surface-500 mb-3">
              This is a formalized version of your facts. You can paste this directly into a complaint or other filing.
              Review it carefully and edit anything that doesn't sound right before using it.
            </p>
            <pre className="bg-surface-50 border border-surface-200 rounded-xl p-5 text-sm text-surface-800 whitespace-pre-wrap leading-relaxed font-sans overflow-x-auto max-h-[500px] overflow-y-auto">
              {generateNarrative()}
            </pre>

            <DisclaimerBlock />
          </div>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between mt-8 pt-6 border-t border-surface-200">
          <button
            onClick={() => setStep(Math.max(0, step - 1))}
            disabled={step === 0}
            className="flex items-center gap-1.5 text-sm font-medium text-surface-600 hover:text-surface-900 disabled:opacity-30 disabled:cursor-not-allowed px-4 py-2 rounded-lg hover:bg-surface-100 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </button>

          {step < 3 ? (
            <button
              onClick={() => setStep(step + 1)}
              disabled={!canAdvance()}
              className="flex items-center gap-1.5 text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 disabled:bg-surface-300 disabled:cursor-not-allowed px-6 py-2.5 rounded-xl transition-colors"
            >
              Continue <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 text-sm font-semibold text-white bg-success-600 hover:bg-success-500 px-6 py-2.5 rounded-xl transition-colors"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied!' : 'Copy Narrative'}
            </button>
          )}
        </div>
      </div>

      <InlineDisclaimer />
    </div>
  )
}
