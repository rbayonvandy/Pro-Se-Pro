import { useState } from 'react'
import { Wand2, Copy, Check, ChevronDown, ChevronUp, HelpCircle, ArrowRight } from 'lucide-react'
import { DisclaimerBlock, InlineDisclaimer } from '../components/Disclaimer'

const PROMPT_GOALS = [
  { value: '', label: 'What do you want AI to help you with?' },
  { value: 'research-law', label: 'Research the law that applies to my situation' },
  { value: 'draft-motion', label: 'Draft a legal motion or document' },
  { value: 'explain-document', label: 'Explain a legal document I received' },
  { value: 'find-defenses', label: 'Find defenses or arguments for my case' },
  { value: 'counter-arguments', label: 'Anticipate what the other side will argue' },
  { value: 'procedure', label: 'Understand court procedures and next steps' },
  { value: 'letter', label: 'Draft a demand letter or formal communication' },
  { value: 'other', label: 'Something else (describe below)' },
]

const CASE_TYPES = [
  { value: '', label: 'Select case type...' },
  { value: 'eviction', label: 'Eviction / Housing' },
  { value: 'small-claims', label: 'Small Claims' },
  { value: 'family', label: 'Family Law' },
  { value: 'employment', label: 'Employment' },
  { value: 'consumer', label: 'Consumer / Debt' },
  { value: 'personal-injury', label: 'Personal Injury' },
  { value: 'contract', label: 'Contract Dispute' },
  { value: 'other', label: 'Other' },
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

function buildPrompt(form) {
  const goalLabel = PROMPT_GOALS.find((g) => g.value === form.goal)?.label || form.goalOther
  const caseLabel = CASE_TYPES.find((c) => c.value === form.caseType)?.label || form.caseType

  const personaBlock = `You are an experienced legal research assistant. You have deep knowledge of ${form.state} state law${form.caseType ? ` as it relates to ${caseLabel.toLowerCase()} cases` : ''}. You are helping a self-represented (pro se) litigant understand their legal situation.`

  const guardrailBlock = `IMPORTANT RULES YOU MUST FOLLOW:
1. Only cite REAL cases that actually exist. If you are not 100% certain a case is real, DO NOT cite it. Instead, describe the legal principle and say "you should verify this citation using Google Scholar or a law library."
2. Only reference laws and statutes from ${form.state}. Do NOT apply law from other states unless explicitly asked.
3. Clearly distinguish between what the law says and what your opinion/analysis is.
4. If you are uncertain about anything, say so clearly. Do NOT guess or make things up.
5. At the end of your response, include a section called "VERIFY THESE ITEMS" that lists every case name, statute number, and legal claim you referenced so the user can check each one.
6. Remember: the user is not a lawyer. Explain everything in plain, simple language.`

  const contextBlock = form.situation.trim()
    ? `HERE IS MY SITUATION:\n${form.situation.trim()}`
    : ''

  const taskBlock = `MY REQUEST: ${goalLabel}${form.specificQuestion.trim() ? `\n\nSpecifically: ${form.specificQuestion.trim()}` : ''}`

  const outputBlock = `FORMAT YOUR RESPONSE AS FOLLOWS:
1. PLAIN LANGUAGE SUMMARY — Explain the key points in simple terms
2. DETAILED ANALYSIS — Provide your full analysis with references to ${form.state} law
3. SUGGESTED NEXT STEPS — What concrete actions should I consider?
4. VERIFY THESE ITEMS — List every citation, statute, and legal claim for me to verify
5. IMPORTANT LIMITATIONS — What might you be wrong about? What should I double-check?`

  return `${personaBlock}

${guardrailBlock}

${contextBlock}

${taskBlock}

${outputBlock}

Remember: I am representing myself in a legal matter. I need accurate, ${form.state}-specific information. Do not fabricate any citations. If you're not sure about something, tell me you're not sure rather than making something up.`
}

export default function PromptBuilder() {
  const [copied, setCopied] = useState(false)
  const [generated, setGenerated] = useState(false)
  const [showTips, setShowTips] = useState(true)

  const [form, setForm] = useState({
    goal: '',
    goalOther: '',
    caseType: '',
    state: '',
    situation: '',
    specificQuestion: '',
  })

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  const canGenerate = form.goal && form.state

  const handleCopy = () => {
    navigator.clipboard.writeText(buildPrompt(form))
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 bg-purple-50 text-purple-700 text-sm font-medium px-4 py-1.5 rounded-full mb-4">
          <Wand2 className="w-4 h-4" />
          Step 2 of 4 — Prompt Builder
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-surface-900 mb-2">
          Generate Safe Prompts
        </h1>
        <p className="text-surface-600 max-w-lg mx-auto">
          Tell us what you need help with, and we'll create an expertly crafted
          prompt you can copy-paste into ChatGPT, Perplexity, or any AI chatbot.
        </p>
      </div>

      {/* Tips */}
      <button
        onClick={() => setShowTips(!showTips)}
        className="flex items-center gap-1.5 text-sm text-purple-600 font-medium mb-4 hover:text-purple-800"
      >
        {showTips ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        {showTips ? 'Hide' : 'Show'} Why Better Prompts Matter
      </button>
      {showTips && (
        <div className="bg-purple-50 border border-purple-200 rounded-xl p-4 mb-6 text-sm text-surface-700">
          <strong className="text-purple-800">Why use our prompts instead of just asking ChatGPT directly?</strong>
          <ul className="mt-2 space-y-1 list-disc list-inside">
            <li>Our prompts tell the AI to only cite <strong>real</strong> cases and laws</li>
            <li>They force the AI to specify your state so it doesn't mix up jurisdictions</li>
            <li>They require the AI to list everything you should verify</li>
            <li>They ask the AI to admit when it's unsure instead of making things up</li>
            <li>They structure the response so it's easier for you to use</li>
          </ul>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-surface-200 shadow-sm p-6 sm:p-8">
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-surface-800 mb-1.5">
              What do you want AI to help you with?
            </label>
            <select
              value={form.goal}
              onChange={set('goal')}
              className="w-full border border-surface-300 rounded-xl px-4 py-3 text-surface-800 bg-white"
            >
              {PROMPT_GOALS.map((g) => (
                <option key={g.value} value={g.value}>{g.label}</option>
              ))}
            </select>
            {form.goal === 'other' && (
              <input
                type="text"
                placeholder="Describe what you need..."
                value={form.goalOther}
                onChange={set('goalOther')}
                className="w-full mt-2 border border-surface-300 rounded-xl px-4 py-3"
              />
            )}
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
                Case type <span className="text-surface-400 font-normal">(optional)</span>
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
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-surface-800 mb-1.5">
              Briefly describe your situation{' '}
              <span className="text-surface-400 font-normal">(optional but recommended)</span>
            </label>
            <textarea
              rows={4}
              placeholder="Example: I'm a tenant in Nashville, TN. My landlord sent me a 14-day eviction notice but I believe it's retaliatory because I reported code violations to the city last month."
              value={form.situation}
              onChange={set('situation')}
              className="w-full border border-surface-300 rounded-xl px-4 py-3 text-surface-800 leading-relaxed"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-surface-800 mb-1.5">
              Any specific question?{' '}
              <span className="text-surface-400 font-normal">(optional)</span>
            </label>
            <input
              type="text"
              placeholder="Example: Can my landlord evict me for reporting code violations?"
              value={form.specificQuestion}
              onChange={set('specificQuestion')}
              className="w-full border border-surface-300 rounded-xl px-4 py-3"
            />
          </div>

          <button
            onClick={() => setGenerated(true)}
            disabled={!canGenerate}
            className="w-full flex items-center justify-center gap-2 text-sm font-semibold text-white bg-purple-600 hover:bg-purple-700 disabled:bg-surface-300 disabled:cursor-not-allowed px-6 py-3 rounded-xl transition-colors"
          >
            <Wand2 className="w-4 h-4" />
            Generate Safe Prompt
          </button>
        </div>

        {/* Generated Prompt */}
        {generated && canGenerate && (
          <div className="mt-8 pt-6 border-t border-surface-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-surface-900">
                Your Safe Prompt
              </h3>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 text-sm font-medium text-purple-600 hover:text-purple-800 bg-purple-50 px-3 py-1.5 rounded-lg transition-colors"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied!' : 'Copy Prompt'}
              </button>
            </div>

            <div className="bg-surface-50 border border-surface-200 rounded-xl p-5 text-sm text-surface-800 whitespace-pre-wrap leading-relaxed font-mono overflow-x-auto max-h-[400px] overflow-y-auto">
              {buildPrompt(form)}
            </div>

            <div className="mt-4 bg-brand-50 border border-brand-200 rounded-xl p-4 text-sm text-surface-700">
              <strong className="text-brand-800">How to use this prompt:</strong>
              <ol className="mt-2 space-y-1 list-decimal list-inside">
                <li>Click "Copy Prompt" above</li>
                <li>Open ChatGPT, Perplexity, Claude, or any AI chatbot</li>
                <li>Paste the entire prompt into the chat</li>
                <li>Read the AI's response carefully</li>
                <li>
                  <strong>Use the Red-Flag Checker</strong> (Step 3) to verify what the AI told you
                </li>
              </ol>
            </div>

            <DisclaimerBlock />
          </div>
        )}
      </div>

      <InlineDisclaimer />
    </div>
  )
}
