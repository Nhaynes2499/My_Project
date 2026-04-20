import { DayRoutine } from '@/types'

// ─── Message Templates ────────────────────────────────────────────────────────

export const AM_MESSAGE =
  'AM Routine:\nCleanser (CeraVe Foaming) → Niacinamide (The Ordinary 10% + Zinc 1%) → Neutrogena Hydro Boost → La Roche-Posay SPF 50 ☀️'

export function getPMMessage(routine: DayRoutine): string {
  switch (routine) {
    case 'Retinol':
      return (
        'PM Routine (Retinol Night):\n' +
        'Cleanse (CeraVe Foaming) → The Ordinary Retinol 0.2% in Squalane ' +
        '(avoid lash line & inner eye) → Moisturise (Neutrogena Hydro Boost Water Gel — ' +
        'apply under-eye & upper-cheek junction) 🌙'
      )
    case 'Salicylic Acid':
      return (
        'PM Routine (Exfoliation Night):\n' +
        'Cleanse (CeraVe Foaming) → The Ordinary Salicylic Acid 2% Solution ' +
        '(avoid under-eye area) → Moisturise (Neutrogena Hydro Boost Water Gel — ' +
        'apply under-eye & upper-cheek junction) 🌙'
      )
    case 'Recovery':
      return (
        'PM Routine (Recovery Night):\n' +
        'Cleanse (CeraVe Foaming) → Moisturise only (Neutrogena Hydro Boost Water Gel — ' +
        'apply generously under-eye & upper-cheek junction for tear trough hydration) 💧'
      )
  }
}

// ─── OneSignal Push ───────────────────────────────────────────────────────────

export interface OneSignalResponse {
  id: string
  recipients: number
  errors?: string[]
}

export async function sendPushNotification(
  title: string,
  message: string,
): Promise<OneSignalResponse> {
  const appId = process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID
  const restApiKey = process.env.ONESIGNAL_REST_API_KEY

  if (!appId || !restApiKey) {
    throw new Error('OneSignal credentials are not configured')
  }

  const response = await fetch('https://onesignal.com/api/v1/notifications', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Basic ${restApiKey}`,
    },
    body: JSON.stringify({
      app_id: appId,
      included_segments: ['All'],   // send to all subscribed devices
      headings: { en: title },
      contents: { en: message },
      // Deep-link back to the dashboard on tap
      url: process.env.NEXT_PUBLIC_APP_URL ?? '/',
    }),
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`OneSignal API error: ${response.status} — ${error}`)
  }

  return response.json() as Promise<OneSignalResponse>
}

export async function sendPushToPlayer(
  playerId: string,
  title: string,
  message: string,
): Promise<OneSignalResponse> {
  const appId = process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID
  const restApiKey = process.env.ONESIGNAL_REST_API_KEY

  if (!appId || !restApiKey) {
    throw new Error('OneSignal credentials are not configured')
  }

  const response = await fetch('https://onesignal.com/api/v1/notifications', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Basic ${restApiKey}`,
    },
    body: JSON.stringify({
      app_id: appId,
      include_player_ids: [playerId],
      headings: { en: title },
      contents: { en: message },
      url: process.env.NEXT_PUBLIC_APP_URL ?? '/',
    }),
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`OneSignal API error: ${response.status} — ${error}`)
  }

  return response.json() as Promise<OneSignalResponse>
}
