export default function Logo({ size = 'md', showText = true, dark = false }) {
  const sizes = {
    sm: { icon: 28, text: 'text-lg' },
    md: { icon: 36, text: 'text-xl' },
    lg: { icon: 48, text: 'text-3xl' },
    xl: { icon: 64, text: 'text-4xl' },
  }
  const s = sizes[size]

  return (
    <div className="flex items-center gap-2.5">
      <svg
        width={s.icon}
        height={s.icon}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width="48" height="48" rx="12" fill="#4263eb" />
        <path
          d="M14 34V14h6.5c2.2 0 3.9.6 5.1 1.7 1.2 1.1 1.8 2.7 1.8 4.6 0 1.9-.6 3.5-1.8 4.6-1.2 1.2-2.9 1.7-5.1 1.7H18.5V34H14z"
          fill="white"
        />
        <circle cx="34" cy="30" r="5" fill="#ff922b" />
        <circle cx="34" cy="30" r="2.5" fill="#4263eb" />
      </svg>
      {showText && (
        <span className={`${s.text} font-bold tracking-tight ${dark ? 'text-white' : 'text-surface-900'}`}>
          Pro-Se <span className={dark ? 'text-accent-400' : 'text-brand-600'}>Pro</span>
        </span>
      )}
    </div>
  )
}
