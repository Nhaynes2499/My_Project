import type { NextApiRequest, NextApiResponse } from 'next'
import { generateWeeklySchedule, getMondayOfCurrentWeek, toISODate, validateSchedule } from '@/lib/scheduleGenerator'
import { getServiceClient } from '@/lib/supabase'

function authorised(req: NextApiRequest): boolean {
  const secret = process.env.CRON_SECRET
  if (!secret) return false
  return req.headers['x-cron-secret'] === secret
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  if (!authorised(req)) return res.status(401).json({ error: 'Unauthorised' })

  try {
    const plan = generateWeeklySchedule()

    if (!validateSchedule(plan)) {
      return res.status(500).json({ error: 'Generated schedule failed validation' })
    }

    const monday = getMondayOfCurrentWeek()
    const weekStartDate = toISODate(monday)

    const supabase = getServiceClient()

    // Upsert — idempotent; safe to re-run
    const { data, error } = await supabase
      .from('weekly_schedule')
      .upsert(
        {
          week_start_date:   weekStartDate,
          monday_routine:    plan.monday,
          tuesday_routine:   plan.tuesday,
          wednesday_routine: plan.wednesday,
          thursday_routine:  plan.thursday,
          friday_routine:    plan.friday,
          saturday_routine:  plan.saturday,
          sunday_routine:    plan.sunday,
        },
        { onConflict: 'week_start_date' },
      )
      .select()
      .single()

    if (error) throw error

    return res.status(200).json({ success: true, schedule: data })
  } catch (err) {
    console.error('[generate-schedule]', err)
    return res.status(500).json({ error: String(err) })
  }
}
