import type { NextApiRequest, NextApiResponse } from 'next'
import { getServiceClient } from '@/lib/supabase'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const { playerId } = req.body as { playerId?: string }

  if (!playerId || typeof playerId !== 'string') {
    return res.status(400).json({ error: 'playerId is required' })
  }

  try {
    const supabase = getServiceClient()

    const { error } = await supabase
      .from('device_registrations')
      .upsert({ player_id: playerId, user_agent: req.headers['user-agent'] ?? null }, {
        onConflict: 'player_id',
      })

    if (error) throw error

    return res.status(200).json({ success: true })
  } catch (err) {
    console.error('[register-device]', err)
    return res.status(500).json({ error: String(err) })
  }
}
