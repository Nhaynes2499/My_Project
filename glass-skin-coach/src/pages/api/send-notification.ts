import type { NextApiRequest, NextApiResponse } from 'next'
import { AM_MESSAGE, getPMMessage, sendPushNotification } from '@/lib/notifications'
import { getMondayOfCurrentWeek, toISODate } from '@/lib/scheduleGenerator'
import { getServiceClient } from '@/lib/supabase'
import { DayRoutine, DayOfWeek } from '@/types'

function authorised(req: NextApiRequest): boolean {
  const secret = process.env.CRON_SECRET
  if (!secret) return false
  return req.headers['x-cron-secret'] === secret
}

function getDayKey(date: Date): DayOfWeek {
  const day = date.getUTCDay()
  const map: Record<number, DayOfWeek> = {
    1: 'monday', 2: 'tuesday', 3: 'wednesday', 4: 'thursday',
    5: 'friday', 6: 'saturday', 0: 'sunday',
  }
  return map[day]
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  if (!authorised(req)) return res.status(401).json({ error: 'Unauthorised' })

  const { type } = req.query   // ?type=AM or ?type=PM

  if (type !== 'AM' && type !== 'PM') {
    return res.status(400).json({ error: 'query param type must be AM or PM' })
  }

  try {
    const now = new Date()
    const dateStr = toISODate(now)
    const supabase = getServiceClient()

    let title: string
    let message: string
    let routineType: string

    if (type === 'AM') {
      title = '☀️ Good Morning — Glass Skin AM Routine'
      message = AM_MESSAGE
      routineType = 'AM'
    } else {
      // Fetch tonight's PM routine from the schedule
      const monday = getMondayOfCurrentWeek(now)
      const weekStartDate = toISODate(monday)

      const { data: schedule, error: fetchError } = await supabase
        .from('weekly_schedule')
        .select('*')
        .eq('week_start_date', weekStartDate)
        .single()

      if (fetchError || !schedule) {
        return res.status(404).json({ error: 'No schedule found for this week. Run /api/generate-schedule first.' })
      }

      const dayKey = getDayKey(now)
      const columnKey = `${dayKey}_routine` as keyof typeof schedule
      const pmRoutine = schedule[columnKey] as DayRoutine

      title = '🌙 Tonight\'s Glass Skin PM Routine'
      message = getPMMessage(pmRoutine)
      routineType = pmRoutine
    }

    const result = await sendPushNotification(title, message)

    // Log the notification
    await supabase.from('notifications_log').insert({
      date:         dateStr,
      time:         type,
      routine_type: routineType,
      message_sent: message,
      onesignal_id: result.id,
      success:      true,
    })

    return res.status(200).json({
      success: true,
      type,
      routineType,
      recipients: result.recipients,
      onesignalId: result.id,
    })
  } catch (err) {
    console.error('[send-notification]', err)

    // Log failure
    try {
      const supabase = getServiceClient()
      await supabase.from('notifications_log').insert({
        date:         toISODate(new Date()),
        time:         type,
        routine_type: type === 'AM' ? 'AM' : 'unknown',
        message_sent: String(err),
        success:      false,
      })
    } catch { /* best-effort logging */ }

    return res.status(500).json({ error: String(err) })
  }
}
