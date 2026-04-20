import { WeeklySchedule, DayOfWeek } from '@/types'
import { AM_MESSAGE, getPMMessage } from '@/lib/notifications'
import RoutineBadge from './RoutineBadge'

interface Props {
  schedule: WeeklySchedule | null
  todayKey: DayOfWeek | null
}

const STEP_COLORS = [
  'from-sky-500/20 to-sky-500/5 border-sky-500/20',
  'from-violet-500/20 to-violet-500/5 border-violet-500/20',
  'from-blue-500/20 to-blue-500/5 border-blue-500/20',
  'from-amber-500/20 to-amber-500/5 border-amber-500/20',
]

function StepList({ steps }: { steps: string[] }) {
  return (
    <ol className="flex flex-col gap-2 mt-3">
      {steps.map((step, i) => (
        <li
          key={i}
          className={`flex items-start gap-3 rounded-xl px-3 py-2.5 bg-gradient-to-r border text-sm ${STEP_COLORS[i % STEP_COLORS.length]}`}
        >
          <span className="flex-shrink-0 w-5 h-5 rounded-full bg-white/10 flex items-center justify-center text-[11px] font-bold text-slate-300 mt-0.5">
            {i + 1}
          </span>
          <span className="text-slate-200 leading-snug">{step}</span>
        </li>
      ))}
    </ol>
  )
}

const AM_STEPS = [
  'CeraVe Foaming Facial Cleanser',
  'The Ordinary Niacinamide 10% + Zinc 1%',
  'Neutrogena Hydro Boost Water Gel',
  'La Roche-Posay Anthelios SPF 50',
]

function getPMSteps(routine: string): string[] {
  switch (routine) {
    case 'Retinol':
      return [
        'CeraVe Foaming Facial Cleanser',
        'The Ordinary Retinol 0.2% in Squalane — avoid lash line & inner eye fold',
        'Neutrogena Hydro Boost Water Gel — apply under-eye & upper-cheek junction',
      ]
    case 'Salicylic Acid':
      return [
        'CeraVe Foaming Facial Cleanser',
        'The Ordinary Salicylic Acid 2% Solution — avoid under-eye area',
        'Neutrogena Hydro Boost Water Gel — apply under-eye & upper-cheek junction',
      ]
    case 'Recovery':
      return [
        'CeraVe Foaming Facial Cleanser',
        'Neutrogena Hydro Boost Water Gel — apply generously including under-eye area',
      ]
    default:
      return []
  }
}

export default function TodayCard({ schedule, todayKey }: Props) {
  const pmRoutine =
    schedule && todayKey
      ? (schedule[`${todayKey}_routine` as keyof WeeklySchedule] as string)
      : null

  return (
    <div className="space-y-4">
      {/* AM */}
      <div className="glass-card p-5">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <span className="text-lg" aria-hidden>☀️</span>
            <h3 className="font-semibold text-slate-100">Morning Routine</h3>
          </div>
          <span className="text-xs text-slate-500">6:00 AM</span>
        </div>
        <p className="text-xs text-slate-500 mb-1">Daily — fixed every morning</p>
        <StepList steps={AM_STEPS} />
      </div>

      {/* PM */}
      <div
        className="glass-card p-5"
        style={{
          boxShadow: pmRoutine === 'Retinol'
            ? '0 0 30px rgba(168,85,247,0.12)'
            : pmRoutine === 'Salicylic Acid'
            ? '0 0 30px rgba(249,115,22,0.12)'
            : '0 0 30px rgba(34,197,94,0.08)',
        }}
      >
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <span className="text-lg" aria-hidden>🌙</span>
            <h3 className="font-semibold text-slate-100">Evening Routine</h3>
          </div>
          <span className="text-xs text-slate-500">8:30 PM</span>
        </div>

        {pmRoutine ? (
          <>
            <div className="flex items-center gap-2 mb-1">
              <RoutineBadge routine={pmRoutine as any} />
              <span className="text-xs text-slate-500">tonight's active</span>
            </div>
            <StepList steps={getPMSteps(pmRoutine)} />

            {/* Tear trough safety reminder */}
            {(pmRoutine === 'Retinol' || pmRoutine === 'Salicylic Acid') && (
              <div className="mt-3 flex items-start gap-2 rounded-lg px-3 py-2 bg-amber-500/10 border border-amber-500/20">
                <span className="text-amber-400 text-sm mt-0.5" aria-hidden>⚠</span>
                <p className="text-xs text-amber-300/80 leading-snug">
                  {pmRoutine === 'Retinol'
                    ? 'Keep Retinol away from lash line and inner eye fold to protect the nasojugal area.'
                    : 'Do not apply Salicylic Acid directly under eyes — nasojugal area is sensitive.'}
                </p>
              </div>
            )}
          </>
        ) : (
          <p className="text-sm text-slate-500 mt-2">
            Schedule not generated yet. Check back after Sunday midnight.
          </p>
        )}
      </div>
    </div>
  )
}
