import type { NextApiRequest, NextApiResponse } from 'next'
import { supabase } from '@/lib/supabase'
import { getMondayOfCurrentWeek, toISODate } from '@/lib/scheduleGenerator'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' })

  try {
    const monday = getMondayOfCurrentWeek()
    const weekStartDate = toISODate(monday)

    const { data, error } = await supabase
      .from('weekly_schedule')
      .select('*')
      .eq('week_start_date', weekStartDate)
      .single()

    if (error && error.code !== 'PGRST116') throw error  // PGRST116 = no rows

    return res.status(200).json({ schedule: data ?? null, weekStartDate })
  } catch (err) {
    console.error('[schedule]', err)
    return res.status(500).json({ error: String(err) })
  }
}
