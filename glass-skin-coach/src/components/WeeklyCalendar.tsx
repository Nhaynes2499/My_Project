import { WeeklySchedule, DayOfWeek, DAYS_OF_WEEK } from '@/types'
import RoutineBadge from './RoutineBadge'

interface Props {
  schedule: WeeklySchedule | null
  todayKey: DayOfWeek | null
}

const DAY_LABELS: Record<DayOfWeek, string> = {
  monday:    'Mon',
  tuesday:   'Tue',
  wednesday: 'Wed',
  thursday:  'Thu',
  friday:    'Fri',
  saturday:  'Sat',
  sunday:    'Sun',
}

export default function WeeklyCalendar({ schedule, todayKey }: Props) {
  return (
    <div className="glass-card p-5">
      <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-4">
        This Week
      </h2>

      {!schedule ? (
        <div className="text-center py-8 text-slate-500 text-sm">
          No schedule yet — generating on next Sunday 00:00 UTC
        </div>
      ) : (
        <div className="grid grid-cols-7 gap-2">
          {DAYS_OF_WEEK.map((day) => {
            const isToday = day === todayKey
            const routineKey = `${day}_routine` as keyof WeeklySchedule
            const routine = schedule[routineKey] as string

            return (
              <div
                key={day}
                className={`
                  flex flex-col items-center gap-2 rounded-xl p-2 transition-all duration-200
                  ${isToday
                    ? 'bg-white/[0.08] ring-1 ring-sky-400/40'
                    : 'bg-white/[0.02]'}
                `}
              >
                <span
                  className={`text-xs font-medium ${isToday ? 'text-sky-400' : 'text-slate-500'}`}
                >
                  {DAY_LABELS[day]}
                </span>

                {/* Routine indicator dot */}
                <span
                  className={`w-2 h-2 rounded-full ${
                    routine === 'Retinol'
                      ? 'bg-purple-400'
                      : routine === 'Salicylic Acid'
                      ? 'bg-orange-400'
                      : 'bg-emerald-400'
                  }`}
                />

                <span
                  className={`text-[10px] text-center leading-tight ${
                    isToday ? 'text-slate-200' : 'text-slate-500'
                  }`}
                >
                  {routine === 'Salicylic Acid' ? 'Exfol.' : routine}
                </span>
              </div>
            )
          })}
        </div>
      )}

      {/* Legend */}
      <div className="flex gap-3 mt-4 pt-4 border-t border-white/[0.05]">
        {[
          { color: 'bg-purple-400', label: 'Retinol' },
          { color: 'bg-orange-400', label: 'Exfoliant' },
          { color: 'bg-emerald-400', label: 'Recovery' },
        ].map(({ color, label }) => (
          <div key={label} className="flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${color}`} />
            <span className="text-[10px] text-slate-500">{label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
