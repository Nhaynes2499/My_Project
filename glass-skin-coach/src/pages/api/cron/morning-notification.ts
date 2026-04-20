import type { NextApiRequest, NextApiResponse } from 'next'
import { AM_MESSAGE, sendPushNotification } from '@/lib/notifications'
import { getServiceClient } from '@/lib/supabase'
import { toISODate } from '@/lib/scheduleGenerator'

// Vercel Cron: runs daily at 06:00 UTC
// Cron expression: 0 6 * * *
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
    const title = '☀️ Good Morning — Glass Skin AM Routine'
    const result = await sendPushNotification(title, AM_MESSAGE)

    await supabase.from('notifications_log').insert({
      date:         dateStr,
      time:         'AM',
      routine_type: 'AM',
      message_sent: AM_MESSAGE,
      onesignal_id: result.id,
      success:      true,
    })

    console.log(`[cron/morning] Sent AM notification — ${result.recipients} recipients`)
    return res.status(200).json({ success: true, recipients: result.recipients })
  } catch (err) {
    console.error('[cron/morning]', err)
    await supabase.from('notifications_log').insert({
      date:         dateStr,
      time:         'AM',
      routine_type: 'AM',
      message_sent: String(err),
      success:      false,
    }).catch(() => {})
    return res.status(500).json({ error: String(err) })
  }
}
