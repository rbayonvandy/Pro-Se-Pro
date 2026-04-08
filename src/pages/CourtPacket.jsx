import { useState } from 'react'
import {
  Printer,
  ArrowRight,
  ArrowLeft,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Download,
} from 'lucide-react'
import StepIndicator from '../components/StepIndicator'
import { DisclaimerBlock, InlineDisclaimer } from '../components/Disclaimer'

const PROCEEDINGS = [
  { value: '', label: 'What type of proceeding is next?' },
  { value: 'status-hearing', label: 'Status Hearing / Case Management Conference' },
  { value: 'motion-hearing', label: 'Motion Hearing' },
  { value: 'mediation', label: 'Mediation' },
  { value: 'arbitration', label: 'Arbitration' },
  { value: 'trial', label: 'Trial (Bench or Jury)' },
  { value: 'small-claims-trial', label: 'Small Claims Trial' },
  { value: 'arraignment', label: 'Arraignment' },
  { value: 'deposition', label: 'Deposition' },
  { value: 'settlement-conference', label: 'Settlement Conference' },
  { value: 'eviction-hearing', label: 'Eviction / Unlawful Detainer Hearing' },
  { value: 'other', label: 'Other (describe below)' },
]

const steps = ['Proceeding', 'Case History', 'Your Packet']

const PROCEEDING_INFO = {
  'status-hearing': {
    title: 'Status Hearing / Case Management Conference',
    whatToExpect: [
      'This is usually a short hearing (5-15 minutes) where the judge checks on the progress of your case.',
      'The judge may ask both sides about upcoming deadlines, whether you\'ve exchanged documents (discovery), and whether settlement is possible.',
      'You probably will NOT present evidence or testimony at this hearing.',
      'The judge may set future deadlines and schedule the next hearing or trial date.',
    ],
    howToPrepare: [
      'Know the current status of your case — what has been filed, what is pending.',
      'Bring a list of any deadlines you are aware of.',
      'Be ready to tell the judge if you have tried to settle the case.',
      'Have your calendar available in case the judge wants to schedule future dates.',
      'Dress professionally (business casual at minimum).',
      'Arrive at least 15 minutes early to find the courtroom and check in.',
    ],
    whatToBring: [
      'Your case file (copies of everything you have filed and received)',
      'A notepad and pen to write down any new dates or instructions',
      'Your calendar or phone to check availability for future dates',
      'A photo ID',
    ],
    commonMistakes: [
      'Not showing up — failure to appear can result in your case being dismissed or a default judgment against you.',
      'Not knowing basic facts about your own case (case number, what has been filed, etc.).',
      'Arguing your case when the judge only wants a status update.',
    ],
  },
  'motion-hearing': {
    title: 'Motion Hearing',
    whatToExpect: [
      'One side has asked the judge to make a decision about something specific (the "motion"). The judge will hear arguments from both sides.',
      'The side that filed the motion speaks first, then the other side responds, then the first side may get a brief reply.',
      'The judge may ask you questions. Answer directly and honestly.',
      'The judge may rule immediately or may "take it under advisement" (decide later).',
    ],
    howToPrepare: [
      'READ the motion that was filed and any response/opposition carefully.',
      'Prepare a brief (2-3 minute) oral argument summarizing your position.',
      'Anticipate what the other side will argue and prepare responses.',
      'Know the specific legal standard that applies to the motion (e.g., for a motion to dismiss, the standard is different from a motion for summary judgment).',
      'Practice saying your argument out loud before the hearing.',
      'Do NOT interrupt the judge or the other side.',
    ],
    whatToBring: [
      'The motion papers and any responses/oppositions filed',
      'Any cases or laws you want to reference (printed copies)',
      'Your case file with all relevant documents',
      'A one-page outline of your argument',
      'A notepad and pen',
    ],
    commonMistakes: [
      'Rambling instead of making clear, concise points.',
      'Getting emotional or personal instead of focusing on the legal arguments.',
      'Not having read the other side\'s papers.',
      'Citing cases or laws you haven\'t actually read or verified.',
    ],
  },
  'mediation': {
    title: 'Mediation',
    whatToExpect: [
      'Mediation is NOT a court hearing. It is a negotiation session with a neutral third party (the mediator) helping both sides try to reach an agreement.',
      'The mediator does NOT make decisions — they help facilitate discussion.',
      'You may be in the same room as the other side, or the mediator may go back and forth between separate rooms ("caucus" sessions).',
      'Anything said in mediation is usually confidential and cannot be used in court later.',
      'You are NOT required to agree to anything. If you can\'t reach an agreement, your case continues in court.',
    ],
    howToPrepare: [
      'Know your "best case" outcome and your "bottom line" (the minimum you would accept).',
      'Prepare a brief summary of your position and what you want.',
      'Think about what the other side wants and what compromises might work.',
      'Bring any documents that support your position.',
      'Be open-minded — mediation works best when both sides are flexible.',
      'Remember: a mediator is not a judge. You can speak more freely.',
    ],
    whatToBring: [
      'A written summary of your position (one page)',
      'Supporting documents (receipts, contracts, photos, etc.)',
      'A list of what you want and what you might be willing to compromise on',
      'A calculator (if money is involved)',
      'Something to write with',
    ],
    commonMistakes: [
      'Being too rigid and refusing to negotiate at all.',
      'Getting angry or making personal attacks.',
      'Not having authority to make decisions (if someone else needs to approve, they should be there or reachable by phone).',
      'Forgetting that mediation is confidential — don\'t record it or share details.',
    ],
  },
  'arbitration': {
    title: 'Arbitration',
    whatToExpect: [
      'Arbitration is like a less formal trial. An arbitrator (similar to a private judge) will hear both sides and make a decision.',
      'Unlike mediation, the arbitrator DOES make a decision — and it may be binding (you can\'t appeal).',
      'You will present your case, including evidence and witnesses, just like in a trial but with fewer procedural rules.',
      'The arbitrator\'s decision usually comes in writing a few weeks after the hearing.',
    ],
    howToPrepare: [
      'Organize your evidence and know what points each piece of evidence supports.',
      'Prepare an opening statement (2-3 minutes) summarizing your case.',
      'If you have witnesses, prepare them and know what questions you\'ll ask.',
      'Know the key facts and dates of your case without needing to look at papers.',
      'Review any arbitration rules provided to you (some arbitration has specific procedures).',
    ],
    whatToBring: [
      'Multiple copies of all evidence (one for you, one for the arbitrator, one for the other side)',
      'A chronological list of key events',
      'Your opening statement (written out or outlined)',
      'A list of questions for any witnesses',
      'Your case file with all filings and correspondence',
    ],
    commonMistakes: [
      'Not bringing enough copies of your documents.',
      'Presenting evidence out of order or without context.',
      'Forgetting that arbitration may be binding — treat it as seriously as trial.',
      'Not objecting when the other side says something inaccurate.',
    ],
  },
  'trial': {
    title: 'Trial (Bench or Jury)',
    whatToExpect: [
      'This is the main event. You will present your entire case to a judge (bench trial) or jury.',
      'The trial follows a formal structure: opening statements, presentation of evidence, cross-examination, closing arguments.',
      'The plaintiff/petitioner goes first, then the defendant/respondent.',
      'Rules of evidence apply — not all documents or testimony may be allowed.',
      'The judge or jury will decide the outcome based on the evidence presented at trial.',
    ],
    howToPrepare: [
      'Organize ALL evidence chronologically and by topic.',
      'Write out your opening statement (keep it under 5 minutes).',
      'Prepare direct examination questions for each of your witnesses.',
      'Prepare cross-examination questions for the other side\'s witnesses.',
      'Write out your closing argument (summarize why you should win).',
      'Visit the courtroom before trial day to know the layout.',
      'Dress professionally.',
      'Practice, practice, practice — do a full run-through of your case.',
    ],
    whatToBring: [
      'Multiple organized copies of all exhibits (tabbed and labeled)',
      'Witness list with contact information',
      'Written opening and closing statements',
      'Questions for direct and cross-examination',
      'Relevant case law and statutes (printed)',
      'Notepad, pens, and highlighters',
      'Water bottle',
      'A timeline of key events as a reference',
    ],
    commonMistakes: [
      'Not having evidence properly organized and ready to present.',
      'Arguing with the judge when they make a ruling.',
      'Failing to object to inadmissible evidence from the other side.',
      'Getting emotional instead of sticking to facts and law.',
      'Not asking for what you want in your closing argument.',
      'Running out of time because you focused on minor details.',
    ],
  },
  'small-claims-trial': {
    title: 'Small Claims Trial',
    whatToExpect: [
      'Small claims court is more informal than regular court. Rules of evidence are relaxed.',
      'You will tell the judge your side of the story and show your evidence. Then the other side does the same.',
      'The judge may ask questions to both sides.',
      'Most small claims trials take 15-30 minutes.',
      'Lawyers are not allowed in some states\' small claims courts.',
      'The judge usually decides within a few days to a few weeks.',
    ],
    howToPrepare: [
      'Organize your evidence in the order you want to present it.',
      'Prepare a 3-5 minute summary of your case.',
      'Bring the best 5-10 pieces of evidence — quality over quantity.',
      'Know exactly how much money you are asking for and how you calculated it.',
      'Be polite and speak clearly. Address the judge as "Your Honor."',
    ],
    whatToBring: [
      'Three copies of all evidence (for you, the judge, and the other side)',
      'A one-page summary of your case and what you are asking for',
      'Any contracts, receipts, photos, or text messages that support your case',
      'A calculator',
      'Your photo ID',
    ],
    commonMistakes: [
      'Bringing too many documents without organization.',
      'Not being able to clearly state how much money you want and why.',
      'Getting into a back-and-forth argument with the other side (speak to the judge, not to them).',
      'Bringing up irrelevant details that distract from your main points.',
    ],
  },
  'eviction-hearing': {
    title: 'Eviction / Unlawful Detainer Hearing',
    whatToExpect: [
      'Eviction hearings are usually fast (15-30 minutes). The judge will hear from both the landlord and tenant.',
      'The landlord typically needs to prove proper notice was given and that there is a valid reason for eviction.',
      'As a tenant, you can present defenses (improper notice, retaliation, habitability issues, etc.).',
      'The judge may rule immediately or issue a written decision later.',
      'If you lose, there is usually a short period before you must move out.',
    ],
    howToPrepare: [
      'Read the eviction notice carefully and check if proper procedures were followed.',
      'Research your state\'s tenant protection laws.',
      'Gather evidence of any landlord failures (uninhabitable conditions, broken promises, retaliation).',
      'Bring proof of rent payments if the eviction claims unpaid rent.',
      'Contact local tenant rights organizations for advice.',
    ],
    whatToBring: [
      'The eviction notice you received',
      'Your lease agreement',
      'Proof of rent payments (bank statements, receipts, money orders)',
      'Photos of property conditions (if relevant)',
      'Any written communication with your landlord (texts, emails, letters)',
      'Records of complaints you made (to landlord, to code enforcement, etc.)',
    ],
    commonMistakes: [
      'Not showing up — this almost always results in automatic eviction.',
      'Not bringing proof of rent payments when the claim is unpaid rent.',
      'Not knowing your state\'s specific eviction notice requirements.',
      'Not raising defenses you may have (retaliation, habitability, improper notice).',
    ],
  },
  'deposition': {
    title: 'Deposition',
    whatToExpect: [
      'A deposition is a formal question-and-answer session under oath, usually at a lawyer\'s office.',
      'The other side\'s attorney will ask you questions. A court reporter will record everything.',
      'Your answers can be used against you in court later, so be careful and precise.',
      'Depositions can last anywhere from 1 hour to a full day.',
      'You have the right to take breaks and consult with an attorney if you have one.',
    ],
    howToPrepare: [
      'Review all documents related to your case before the deposition.',
      'Practice answering questions out loud — keep answers short and truthful.',
      'Only answer the question that was asked. Do not volunteer extra information.',
      'If you don\'t know or don\'t remember something, say so. Do NOT guess.',
      'Take your time before answering. There is no rush.',
      'Ask for questions to be rephrased if you don\'t understand them.',
    ],
    whatToBring: [
      'Any documents you were told to bring (check the deposition notice)',
      'Your case file for reference',
      'A notepad and pen',
      'Water and snacks (depositions can be long)',
      'Your photo ID',
    ],
    commonMistakes: [
      'Guessing or speculating instead of saying "I don\'t know."',
      'Volunteering information that wasn\'t asked for.',
      'Getting angry or argumentative with the questioning attorney.',
      'Not reading documents carefully before commenting on them during the deposition.',
      'Forgetting that everything you say is under oath and being recorded.',
    ],
  },
  'settlement-conference': {
    title: 'Settlement Conference',
    whatToExpect: [
      'A settlement conference is a meeting (often with a judge or magistrate) to see if the case can be resolved without going to trial.',
      'The judge may give opinions about the strengths and weaknesses of each side\'s case.',
      'You will be expected to negotiate in good faith.',
      'If you reach an agreement, it will be put in writing and become a binding court order.',
      'If you don\'t reach an agreement, your case continues toward trial.',
    ],
    howToPrepare: [
      'Know what you want and what you\'d be willing to accept as a compromise.',
      'Prepare a one-page summary of your case and your settlement position.',
      'Think about the risks of going to trial versus settling.',
      'Bring any evidence that demonstrates the strength of your position.',
      'Be prepared for the judge to be blunt about weaknesses in your case.',
    ],
    whatToBring: [
      'A written settlement proposal',
      'Supporting documents for your position',
      'A list of your key arguments',
      'Authority to agree to a settlement (don\'t need someone else\'s approval)',
      'Your case file',
    ],
    commonMistakes: [
      'Not being prepared with a realistic settlement number or proposal.',
      'Taking the judge\'s candid feedback personally.',
      'Refusing to negotiate at all.',
      'Not understanding what you\'d be giving up in a settlement versus going to trial.',
    ],
  },
  'arraignment': {
    title: 'Arraignment',
    whatToExpect: [
      'An arraignment is your first court appearance in a criminal case.',
      'The judge will read the charges against you and ask how you plead (guilty, not guilty, or no contest).',
      'This hearing is usually very short (5-10 minutes).',
      'The judge may address bail/bond conditions.',
      'You do NOT need to present your defense at this stage.',
    ],
    howToPrepare: [
      'Understand the charges against you before you arrive.',
      'Generally, attorneys recommend pleading "not guilty" at arraignment to preserve your options.',
      'STRONGLY consider getting a lawyer for criminal matters — even a public defender.',
      'Do not discuss your case with anyone except your attorney.',
      'Arrive early and dress professionally.',
    ],
    whatToBring: [
      'Your photo ID',
      'Any paperwork you received related to your case',
      'Bail/bond documents if applicable',
      'Contact information for character references (the judge may consider these for bail)',
    ],
    commonMistakes: [
      'Pleading guilty without understanding the consequences.',
      'Talking about your case in the hallway where others can hear.',
      'Not asking for a public defender if you can\'t afford a lawyer.',
      'Missing the arraignment — a warrant may be issued for your arrest.',
    ],
  },
}

const DEFAULT_PROCEEDING = {
  title: 'Court Proceeding',
  whatToExpect: [
    'Court procedures vary by type of proceeding and jurisdiction.',
    'Generally, arrive early, dress professionally, and bring all relevant documents.',
    'Address the judge as "Your Honor" and speak only when it is your turn.',
    'Be prepared to briefly explain your case and what you are asking the court to do.',
  ],
  howToPrepare: [
    'Review all documents in your case file.',
    'Prepare a brief summary of your position.',
    'Bring multiple copies of any documents you want the judge to see.',
    'Know your case number and the name of the judge assigned to your case.',
    'Check the court\'s website for specific local rules and procedures.',
  ],
  whatToBring: [
    'Your complete case file',
    'Photo ID',
    'Notepad and pen',
    'Copies of all relevant documents',
  ],
  commonMistakes: [
    'Not showing up on time.',
    'Not being prepared with basic information about your case.',
    'Being disrespectful to the judge or other parties.',
    'Not bringing copies of your documents.',
  ],
}

export default function CourtPacket() {
  const [step, setStep] = useState(0)
  const [copied, setCopied] = useState(false)
  const [showTips, setShowTips] = useState(true)

  const [form, setForm] = useState({
    proceedingType: '',
    proceedingOther: '',
    date: '',
    courtName: '',
    caseNumber: '',
    judgeName: '',
    caseHistory: '',
    mainConcern: '',
  })

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  const info = PROCEEDING_INFO[form.proceedingType] || DEFAULT_PROCEEDING

  const generatePacket = () => {
    const procLabel = form.proceedingType === 'other'
      ? form.proceedingOther
      : PROCEEDINGS.find((p) => p.value === form.proceedingType)?.label

    return `${'═'.repeat(50)}
     PRO-SE PRO — COURT-VISIT PREPARATION PACKET
${'═'.repeat(50)}

PROCEEDING: ${procLabel}
${form.date ? `DATE: ${form.date}` : ''}
${form.courtName ? `COURT: ${form.courtName}` : ''}
${form.caseNumber ? `CASE NUMBER: ${form.caseNumber}` : ''}
${form.judgeName ? `JUDGE: ${form.judgeName}` : ''}

${'─'.repeat(50)}
WHAT TO EXPECT
${'─'.repeat(50)}
${info.whatToExpect.map((item, i) => `${i + 1}. ${item}`).join('\n\n')}

${'─'.repeat(50)}
HOW TO PREPARE
${'─'.repeat(50)}
${info.howToPrepare.map((item) => `☐ ${item}`).join('\n')}

${'─'.repeat(50)}
WHAT TO BRING (CHECKLIST)
${'─'.repeat(50)}
${info.whatToBring.map((item) => `☐ ${item}`).join('\n')}

${'─'.repeat(50)}
COMMON MISTAKES TO AVOID
${'─'.repeat(50)}
${info.commonMistakes.map((item) => `✗ ${item}`).join('\n')}

${form.caseHistory.trim() ? `${'─'.repeat(50)}
YOUR CASE HISTORY (FOR YOUR REFERENCE)
${'─'.repeat(50)}
${form.caseHistory.trim()}` : ''}

${form.mainConcern.trim() ? `${'─'.repeat(50)}
YOUR MAIN CONCERN
${'─'.repeat(50)}
${form.mainConcern.trim()}` : ''}

${'─'.repeat(50)}
GENERAL COURTROOM TIPS
${'─'.repeat(50)}
☐ Arrive at least 15-30 minutes early
☐ Dress professionally (no hats, no shorts, no flip-flops)
☐ Turn off your cell phone before entering the courtroom
☐ Stand when the judge enters or addresses you
☐ Address the judge as "Your Honor"
☐ Speak clearly and only when it is your turn
☐ Do not interrupt anyone, including the other side
☐ Bring something to take notes with
☐ If you don't understand something, politely ask the judge to explain

${'═'.repeat(50)}
DISCLAIMER: This preparation packet was generated by Pro-Se Pro,
an educational tool. This is NOT legal advice. No attorney-client
relationship is formed. Always verify procedures with your specific
court and consider consulting a licensed attorney. Court rules vary
by jurisdiction and may differ from this general guidance.
${'═'.repeat(50)}`
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(generatePacket())
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handlePrint = () => {
    const printWindow = window.open('', '_blank')
    printWindow.document.write(`
      <html>
        <head>
          <title>Court-Visit Packet — Pro-Se Pro</title>
          <style>
            body { font-family: 'Courier New', monospace; font-size: 12px; line-height: 1.6; padding: 40px; max-width: 700px; margin: 0 auto; }
            pre { white-space: pre-wrap; word-wrap: break-word; }
          </style>
        </head>
        <body>
          <pre>${generatePacket()}</pre>
        </body>
      </html>
    `)
    printWindow.document.close()
    printWindow.print()
  }

  const canAdvance = () => {
    if (step === 0) return form.proceedingType
    return true
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 bg-green-50 text-success-600 text-sm font-medium px-4 py-1.5 rounded-full mb-4">
          <Printer className="w-4 h-4" />
          Step 4 of 4 — Court-Visit Packet
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-surface-900 mb-2">
          Prepare for Your Court Visit
        </h1>
        <p className="text-surface-600 max-w-lg mx-auto">
          Tell us about your next court proceeding and we'll create a
          preparation guide you can print and bring with you.
        </p>
      </div>

      {/* Tips */}
      <button
        onClick={() => setShowTips(!showTips)}
        className="flex items-center gap-1.5 text-sm text-success-600 font-medium mb-4 hover:text-success-500"
      >
        {showTips ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        {showTips ? 'Hide' : 'Show'} Tips
      </button>
      {showTips && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6 text-sm text-surface-700">
          <strong className="text-success-600">What this tool does:</strong>
          <ul className="mt-2 space-y-1 list-disc list-inside">
            <li>Explains what to expect at your specific type of proceeding</li>
            <li>Gives you a preparation checklist</li>
            <li>Lists what to bring</li>
            <li>Warns you about common mistakes</li>
            <li>Creates a printable packet you can take to court</li>
          </ul>
        </div>
      )}

      <StepIndicator steps={steps} current={step} />

      <div className="bg-white rounded-2xl border border-surface-200 shadow-sm p-6 sm:p-8">
        {/* Step 0: Proceeding Type */}
        {step === 0 && (
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-surface-800 mb-1.5">
                What type of proceeding do you have coming up?
              </label>
              <select
                value={form.proceedingType}
                onChange={set('proceedingType')}
                className="w-full border border-surface-300 rounded-xl px-4 py-3 text-surface-800 bg-white"
              >
                {PROCEEDINGS.map((p) => (
                  <option key={p.value} value={p.value}>{p.label}</option>
                ))}
              </select>
              {form.proceedingType === 'other' && (
                <input
                  type="text"
                  placeholder="Describe the type of proceeding..."
                  value={form.proceedingOther}
                  onChange={set('proceedingOther')}
                  className="w-full mt-2 border border-surface-300 rounded-xl px-4 py-3"
                />
              )}
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-surface-800 mb-1.5">
                  Date of proceeding <span className="text-surface-400 font-normal">(optional)</span>
                </label>
                <input
                  type="date"
                  value={form.date}
                  onChange={set('date')}
                  className="w-full border border-surface-300 rounded-xl px-4 py-3"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-surface-800 mb-1.5">
                  Court name <span className="text-surface-400 font-normal">(optional)</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g., Davidson County Circuit Court"
                  value={form.courtName}
                  onChange={set('courtName')}
                  className="w-full border border-surface-300 rounded-xl px-4 py-3"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-surface-800 mb-1.5">
                  Case number <span className="text-surface-400 font-normal">(optional)</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g., 25-CV-1234"
                  value={form.caseNumber}
                  onChange={set('caseNumber')}
                  className="w-full border border-surface-300 rounded-xl px-4 py-3"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-surface-800 mb-1.5">
                  Judge name <span className="text-surface-400 font-normal">(optional)</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g., Hon. Jane Smith"
                  value={form.judgeName}
                  onChange={set('judgeName')}
                  className="w-full border border-surface-300 rounded-xl px-4 py-3"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 1: Case History */}
        {step === 1 && (
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-surface-800 mb-1.5">
                What has happened in your case so far?
              </label>
              <textarea
                rows={6}
                placeholder="Example: I filed a complaint on January 10. The defendant filed an answer on February 1. We had a status hearing on March 5 where the judge set a discovery deadline of June 1. I served interrogatories on March 15. The defendant has not responded to my interrogatories yet."
                value={form.caseHistory}
                onChange={set('caseHistory')}
                className="w-full border border-surface-300 rounded-xl px-4 py-3 text-surface-800 leading-relaxed"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-surface-800 mb-1.5">
                What is your biggest concern about this proceeding?{' '}
                <span className="text-surface-400 font-normal">(optional)</span>
              </label>
              <textarea
                rows={3}
                placeholder="Example: I'm worried the judge will dismiss my case because the defendant filed a motion to dismiss and I'm not sure how to argue against it."
                value={form.mainConcern}
                onChange={set('mainConcern')}
                className="w-full border border-surface-300 rounded-xl px-4 py-3 text-surface-800 leading-relaxed"
              />
            </div>
          </div>
        )}

        {/* Step 2: Generated Packet */}
        {step === 2 && (
          <div>
            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
              <h3 className="text-lg font-bold text-surface-900">
                Your Court-Visit Packet
              </h3>
              <div className="flex gap-2">
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1.5 text-sm font-medium text-success-600 hover:text-success-500 bg-green-50 px-3 py-1.5 rounded-lg transition-colors"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copied ? 'Copied!' : 'Copy'}
                </button>
                <button
                  onClick={handlePrint}
                  className="flex items-center gap-1.5 text-sm font-medium text-brand-600 hover:text-brand-800 bg-brand-50 px-3 py-1.5 rounded-lg transition-colors"
                >
                  <Printer className="w-4 h-4" /> Print
                </button>
              </div>
            </div>

            <pre className="bg-surface-50 border border-surface-200 rounded-xl p-5 text-xs sm:text-sm text-surface-800 whitespace-pre-wrap leading-relaxed font-mono overflow-x-auto max-h-[600px] overflow-y-auto">
              {generatePacket()}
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

          {step < 2 ? (
            <button
              onClick={() => setStep(step + 1)}
              disabled={!canAdvance()}
              className="flex items-center gap-1.5 text-sm font-semibold text-white bg-success-600 hover:bg-success-500 disabled:bg-surface-300 disabled:cursor-not-allowed px-6 py-2.5 rounded-xl transition-colors"
            >
              Continue <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <div className="flex gap-2">
              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 text-sm font-semibold text-white bg-success-600 hover:bg-success-500 px-6 py-2.5 rounded-xl transition-colors"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied!' : 'Copy Packet'}
              </button>
              <button
                onClick={handlePrint}
                className="flex items-center gap-1.5 text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 px-6 py-2.5 rounded-xl transition-colors"
              >
                <Printer className="w-4 h-4" /> Print
              </button>
            </div>
          )}
        </div>
      </div>

      <InlineDisclaimer />
    </div>
  )
}
