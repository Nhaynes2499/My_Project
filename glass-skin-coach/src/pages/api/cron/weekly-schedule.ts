import type { NextApiRequest, NextApiResponse } from 'next'
import { generateWeeklySchedule, getMondayOfCurrentWeek, toISODate, validateSchedule } from '@/lib/scheduleGenerator'
import { getServiceClient } from '@/lib/supabase'

// Vercel Cron calls this every Sunday at 00:00 UTC
// Cron expression in vercel.json: 0 0 * * 0
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Vercel Cron sends Authorization: Bearer <CRON_SECRET>
  const cronSecret = process.env.CRON_SECRET
  const authHeader = req.headers.authorization
  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return res.status(401).json({ error: 'Unauthorised' })
  }

  try {
    const plan = generateWeeklySchedule()

    if (!validateSchedule(plan)) {
      return res.status(500).json({ error: 'Schedule failed validation' })
    }

    const monday = getMondayOfCurrentWeek()
    const weekStartDate = toISODate(monday)
    const supabase = getServiceClient()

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

    console.log(`[cron/weekly-schedule] Generated schedule for week of ${weekStartDate}`)
    return res.status(200).json({ success: true, weekStartDate, schedule: data })
  } catch (err) {
    console.error('[cron/weekly-schedule]', err)
    return res.status(500).json({ error: String(err) })
  }
}
