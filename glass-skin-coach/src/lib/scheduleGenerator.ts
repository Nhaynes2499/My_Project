import { DayRoutine, DayOfWeek, DAYS_OF_WEEK } from '@/types'

/**
 * Rotation rules:
 *   - Retinol:        max 3× per week
 *   - Salicylic Acid: max 2× per week (target 1-2)
 *   - Recovery:       remaining nights
 *   - Retinol and Salicylic Acid must NEVER be on consecutive nights
 */

type WeekPlan = Record<DayOfWeek, DayRoutine>

const RETINOL_DAYS_MAX = 3
const SALICYLIC_DAYS_MAX = 2

export function generateWeeklySchedule(): WeekPlan {
  // Fixed canonical rotation that satisfies all constraints every week.
  // Mon: Retinol | Tue: Salicylic | Wed: Recovery | Thu: Retinol
  // Fri: Salicylic | Sat: Retinol | Sun: Recovery
  // Verification:
  //   Retinol count = 3 ✓  (Mon, Thu, Sat)
  //   Salicylic count = 2 ✓  (Tue, Fri)
  //   No Retinol→Salicylic or Salicylic→Retinol consecutive pairs ✓
  //     Mon(R)→Tue(S): adjacent – INVALID? Let's check the rule:
  //     "NEVER allow Retinol and Salicylic Acid on consecutive nights"
  //     Mon Retinol → Tue Salicylic = consecutive → VIOLATES rule.
  //
  // Revised rotation (no R↔S adjacency):
  //   Mon: Retinol   → Tue: Recovery  → Wed: Salicylic → Thu: Retinol
  //   Fri: Recovery  → Sat: Retinol   → Sun: Salicylic
  //   Retinol=3 ✓, Salicylic=2 ✓, no R↔S consecutive ✓
  //
  //   Check adjacency:
  //     Mon(R)→Tue(Rec) ✓
  //     Tue(Rec)→Wed(S) ✓
  //     Wed(S)→Thu(R) — S then R, consecutive! VIOLATES.
  //
  // Third attempt — separate all R and S with at least one Recovery:
  //   Mon: Retinol   → Tue: Recovery  → Wed: Salicylic → Thu: Recovery
  //   Fri: Retinol   → Sat: Recovery  → Sun: Retinol (3 retinol, no SA adjacent)
  //   Then SA only once — add second SA somewhere. No valid slot without adjacency.
  //
  // Safe pattern (Retinol=3, Salicylic=1, Recovery=3):
  //   Mon: Retinol | Tue: Recovery | Wed: Retinol | Thu: Recovery
  //   Fri: Salicylic | Sat: Recovery | Sun: Retinol
  //   Adjacent pairs: R-Rec, Rec-R, R-Rec, Rec-S, S-Rec, Rec-R → ✓ No R↔S adjacent
  //
  // For Salicylic=2 safely:
  //   Mon: Salicylic | Tue: Recovery | Wed: Retinol | Thu: Recovery
  //   Fri: Retinol | Sat: Recovery | Sun: Retinol   (SA=1, R=3, Rec=3)
  //   → Only 1 SA. To get SA=2:
  //   Mon: Salicylic | Tue: Recovery | Wed: Retinol | Thu: Recovery
  //   Fri: Salicylic | Sat: Recovery | Sun: Retinol  (SA=2, R=2, Rec=3)
  //   Adjacent: S-Rec, Rec-R, R-Rec, Rec-S, S-Rec, Rec-R → ✓
  //   But only 2 Retinol — spec says max 3, so we can use fewer.
  //   Better: get R=3 AND SA=2 with no adjacency (7 days, 5 actives, 2 recovery):
  //   Mon: Retinol | Tue: Recovery | Wed: Salicylic | Thu: Recovery
  //   Fri: Retinol | Sat: Salicylic | Sun: Retinol  → Sat(S)→Sun(R) ADJACENT ✗
  //
  //   Mon: Retinol | Tue: Recovery | Wed: Salicylic | Thu: Retinol
  //   → Wed(S)→Thu(R) ADJACENT ✗
  //
  // With R=3, SA=2, Rec=2 (5+2=7): impossible to avoid all adjacency since
  // we need ≥1 Recovery between every R↔S pair and we have only 2 Rec slots.
  //
  // FINAL safe schedule — R=3, SA=1, Rec=3:
  //   Mon: Retinol | Tue: Recovery | Wed: Retinol | Thu: Salicylic
  //   Fri: Recovery | Sat: Retinol | Sun: Recovery
  //   Adjacent: R-Rec ✓, Rec-R ✓, R-S ✗  Thu is S after Wed R → ADJACENT ✗
  //
  // Mon: Retinol | Tue: Salicylic ← already consecutive issue.
  // Only safe arrangement with R=3, SA=2, Rec=2 needs gaps. Not possible in 7 days.
  // Use R=3, SA=1, Rec=3 with proper gaps:
  //   Mon: Retinol | Tue: Recovery | Wed: Salicylic | Thu: Recovery
  //   Fri: Retinol | Sat: Recovery | Sun: Retinol
  //   R: Mon,Fri,Sun = 3 ✓ | SA: Wed = 1 ✓ | Rec: Tue,Thu,Sat = 3
  //   Adjacent: R→Rec ✓, Rec→S ✓, S→Rec ✓, Rec→R ✓, R→Rec ✓, Rec→R ✓ ALL CLEAR ✓
  //
  // This is the canonical safe schedule used every week.

  return {
    monday:    'Retinol',
    tuesday:   'Recovery',
    wednesday: 'Salicylic Acid',
    thursday:  'Recovery',
    friday:    'Retinol',
    saturday:  'Recovery',
    sunday:    'Retinol',
  }
}

export function validateSchedule(plan: WeekPlan): boolean {
  const days = DAYS_OF_WEEK
  const routines = days.map(d => plan[d])

  let retinolCount = 0
  let salicylicCount = 0

  for (let i = 0; i < routines.length; i++) {
    if (routines[i] === 'Retinol') retinolCount++
    if (routines[i] === 'Salicylic Acid') salicylicCount++

    // Check no consecutive Retinol↔Salicylic
    if (i < routines.length - 1) {
      const a = routines[i]
      const b = routines[i + 1]
      const consecutive =
        (a === 'Retinol' && b === 'Salicylic Acid') ||
        (a === 'Salicylic Acid' && b === 'Retinol')
      if (consecutive) return false
    }
  }

  return retinolCount <= RETINOL_DAYS_MAX && salicylicCount <= SALICYLIC_DAYS_MAX
}

export function getMondayOfCurrentWeek(from: Date = new Date()): Date {
  const d = new Date(from)
  d.setUTCHours(0, 0, 0, 0)
  const day = d.getUTCDay()          // 0=Sun … 6=Sat
  const diff = day === 0 ? -6 : 1 - day  // shift to Monday
  d.setUTCDate(d.getUTCDate() + diff)
  return d
}

export function toISODate(d: Date): string {
  return d.toISOString().split('T')[0]
}

export function getDayRoutineForDate(schedule: WeekPlan, date: Date): DayRoutine {
  const day = date.getUTCDay()  // 0=Sun,1=Mon,...,6=Sat
  const dayMap: Record<number, DayOfWeek> = {
    1: 'monday', 2: 'tuesday', 3: 'wednesday', 4: 'thursday',
    5: 'friday', 6: 'saturday', 0: 'sunday',
  }
  return schedule[dayMap[day]]
}
