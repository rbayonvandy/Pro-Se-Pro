import { Check } from 'lucide-react'

export default function StepIndicator({ steps, current }) {
  return (
    <div className="flex items-center justify-center gap-0 mb-8">
      {steps.map((label, i) => {
        const isCompleted = i < current
        const isActive = i === current
        return (
          <div key={i} className="flex items-center">
            <div className="flex flex-col items-center">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold transition-all ${
                  isCompleted
                    ? 'step-completed'
                    : isActive
                      ? 'step-active'
                      : 'bg-surface-200 text-surface-500'
                }`}
              >
                {isCompleted ? <Check className="w-4 h-4" /> : i + 1}
              </div>
              <span
                className={`text-xs mt-1.5 max-w-[80px] text-center leading-tight ${
                  isActive ? 'text-brand-700 font-semibold' : 'text-surface-500'
                }`}
              >
                {label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div
                className={`w-12 h-0.5 mx-1 mt-[-18px] ${
                  i < current ? 'bg-success-500' : 'bg-surface-200'
                }`}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
