'use client'

import { useEffect, useState } from 'react'

declare global {
  interface Window {
    OneSignalDeferred?: ((onesignal: any) => void)[]
    OneSignal?: any
  }
}

export default function NotificationBanner() {
  const [status, setStatus] = useState<'idle' | 'asking' | 'granted' | 'denied' | 'unsupported'>('idle')
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (!('Notification' in window)) {
      setStatus('unsupported')
      return
    }
    if (Notification.permission === 'granted') setStatus('granted')
    if (Notification.permission === 'denied') setStatus('denied')
  }, [])

  async function requestPermission() {
    setStatus('asking')
    try {
      const appId = process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID
      if (!appId) throw new Error('OneSignal App ID not configured')

      window.OneSignalDeferred = window.OneSignalDeferred ?? []
      window.OneSignalDeferred.push(async (OneSignal: any) => {
        await OneSignal.init({ appId, allowLocalhostAsSecureOrigin: true })
        await OneSignal.Slidedown.promptPush()

        OneSignal.User.PushSubscription.addEventListener('change', async (event: any) => {
          const playerId = event.current?.id
          if (playerId) {
            await fetch('/api/register-device', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ playerId }),
            })
          }
        })

        const permission = await OneSignal.Notifications.permission
        setStatus(permission ? 'granted' : 'denied')
      })
    } catch {
      setStatus('denied')
    }
  }

  if (dismissed || status === 'granted' || status === 'unsupported') return null

  return (
    <div className="glass-card border-sky-500/20 bg-sky-500/[0.04] p-4 flex items-start justify-between gap-3">
      <div className="flex items-start gap-3">
        <span className="text-2xl" aria-hidden>🔔</span>
        <div>
          <p className="text-sm font-medium text-slate-100">Enable push notifications</p>
          <p className="text-xs text-slate-400 mt-0.5">
            Receive your AM routine at 6:00 AM and PM routine at 8:30 PM every day.
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        {status === 'denied' ? (
          <span className="text-xs text-slate-500">Blocked in browser</span>
        ) : (
          <button
            onClick={requestPermission}
            disabled={status === 'asking'}
            className="px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-white text-xs font-semibold transition-colors"
          >
            {status === 'asking' ? 'Enabling…' : 'Enable'}
          </button>
        )}
        <button
          onClick={() => setDismissed(true)}
          className="text-slate-500 hover:text-slate-300 text-lg leading-none transition-colors"
          aria-label="Dismiss"
        >
          ×
        </button>
      </div>
    </div>
  )
}
