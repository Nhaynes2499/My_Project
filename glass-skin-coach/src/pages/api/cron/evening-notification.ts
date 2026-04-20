import type { NextApiRequest, NextApiResponse } from 'next'
import { getPMMessage, sendPushNotification } from '@/lib/notifications'
import { getMondayOfCurrentWeek, toISODate } from '@/lib/scheduleGenerator'
import { getServiceClient } from '@/lib/supabase'
import { DayRoutine, DayOfWeek } from '@/types'

// Vercel Cron: runs daily at 20:30 UTC
// Cron expression: 30 20 * * *
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const cronSecret = process.env.CRON_SECRET
  const authHeader = req.headers.authorization
  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return res.status(401).json({ error: 'Unauthorised' })
  }

  const now = new Date()
  const dateStr = toISODate(now)
  const supabase = getServiceClient()

  try {
    const monday = getMondayOfCurrentWeek(now)
    const weekStartDate = toISODate(monday)

    const { data: schedule, error: fetchError } = await supabase
      .from('weekly_schedule')
      .select('*')
      .eq('week_start_date', weekStartDate)
      .single()

    if (fetchError || !schedule) {
      console.error('[cron/evening] No schedule found for', weekStartDate)
      return res.status(404).json({ error: 'No schedule found. Trigger /api/cron/weekly-schedule first.' })
    }

    const dayKeyMap: Record<number, DayOfWeek> = {
      1: 'monday', 2: 'tuesday', 3: 'wednesday', 4: 'thursday',
      5: 'friday', 6: 'saturday', 0: 'sunday',
    }
    const dayKey = dayKeyMap[now.getUTCDay()]
    const columnKey = `${dayKey}_routine` as keyof typeof schedule
    const pmRoutine = schedule[columnKey] as DayRoutine

    const title = '🌙 Tonight\'s Glass Skin PM Routine'
    const message = getPMMessage(pmRoutine)
    const result = await sendPushNotification(title, message)

    await supabase.from('notifications_log').insert({
      date:         dateStr,
      time:         'PM',
      routine_type: pmRoutine,
      message_sent: message,
      onesignal_id: result.id,
      success:      true,
    })

    console.log(`[cron/evening] Sent PM (${pmRoutine}) notification — ${result.recipients} recipients`)
    return res.status(200).json({ success: true, pmRoutine, recipients: result.recipients })
  } catch (err) {
    console.error('[cron/evening]', err)
    await supabase.from('notifications_log').insert({
      date:         dateStr,
      time:         'PM',
      routine_type: 'unknown',
      message_sent: String(err),
      success:      false,
    }).catch(() => {})
    return res.status(500).json({ error: String(err) })
  }
}
