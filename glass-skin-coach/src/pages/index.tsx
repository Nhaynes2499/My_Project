import type { GetServerSideProps, NextPage } from 'next'
import Head from 'next/head'
import { supabase } from '@/lib/supabase'
import { getMondayOfCurrentWeek, toISODate } from '@/lib/scheduleGenerator'
import { WeeklySchedule, DayOfWeek } from '@/types'
import WeeklyCalendar from '@/components/WeeklyCalendar'
import TodayCard from '@/components/TodayCard'
import ProductList from '@/components/ProductList'
import NotificationBanner from '@/components/NotificationBanner'

interface Props {
  schedule: WeeklySchedule | null
  todayKey: DayOfWeek | null
  todayLabel: string
  weekStartDate: string
}

export const getServerSideProps: GetServerSideProps<Props> = async () => {
  const now = new Date()
  const monday = getMondayOfCurrentWeek(now)
  const weekStartDate = toISODate(monday)

  // Day key
  const dayMap: Record<number, DayOfWeek> = {
    1: 'monday', 2: 'tuesday', 3: 'wednesday', 4: 'thursday',
    5: 'friday', 6: 'saturday', 0: 'sunday',
  }
  const todayKey = dayMap[now.getUTCDay()] ?? null

  const DAY_LABELS: Record<DayOfWeek, string> = {
    monday: 'Monday', tuesday: 'Tuesday', wednesday: 'Wednesday',
    thursday: 'Thursday', friday: 'Friday', saturday: 'Saturday', sunday: 'Sunday',
  }
  const todayLabel = todayKey ? DAY_LABELS[todayKey] : ''

  const { data } = await supabase
    .from('weekly_schedule')
    .select('*')
    .eq('week_start_date', weekStartDate)
    .single()

  return {
    props: {
      schedule: data ?? null,
      todayKey,
      todayLabel,
      weekStartDate,
    },
  }
}

const Home: NextPage<Props> = ({ schedule, todayKey, todayLabel, weekStartDate }) => {
  const pmRoutine =
    schedule && todayKey
      ? (schedule[`${todayKey}_routine` as keyof WeeklySchedule] as string)
      : null

  return (
    <>
      <Head>
        <title>Glass Skin Coach</title>
      </Head>

      {/* Background blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none" aria-hidden>
        <div className="absolute -top-48 -left-48 w-96 h-96 rounded-full opacity-20 blur-3xl bg-sky-500" />
        <div className="absolute top-1/3 -right-32 w-80 h-80 rounded-full opacity-10 blur-3xl bg-violet-500" />
        <div className="absolute bottom-0 left-1/3 w-72 h-72 rounded-full opacity-10 blur-3xl bg-blue-500" />
      </div>

      <div className="relative min-h-screen px-4 py-8 max-w-lg mx-auto">
        {/* Header */}
        <header className="mb-8">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-2 h-2 rounded-full bg-sky-400 animate-pulse" />
            <span className="text-xs text-slate-500 uppercase tracking-widest">Glass Skin Coach</span>
          </div>
          <h1 className="text-3xl font-bold text-white glow-text leading-tight">
            {todayLabel || 'Your Skin'}<br />
            <span className="text-sky-400">Routine</span>
          </h1>
          <p className="text-sm text-slate-500 mt-2">
            Week of {weekStartDate} · {pmRoutine ? `Tonight: ${pmRoutine}` : 'No schedule yet'}
          </p>
        </header>

        {/* Notification prompt */}
        <div className="mb-4">
          <NotificationBanner />
        </div>

        {/* Today's routines */}
        <section className="mb-6">
          <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">
            Today
          </h2>
          <TodayCard schedule={schedule} todayKey={todayKey} />
        </section>

        {/* Weekly calendar */}
        <section className="mb-6">
          <WeeklyCalendar schedule={schedule} todayKey={todayKey} />
        </section>

        {/* Product list */}
        <section className="mb-6">
          <ProductList />
        </section>

        {/* Tear trough note */}
        <div className="glass-card p-4 mb-8 border-violet-500/20 bg-violet-500/[0.04]">
          <div className="flex items-start gap-3">
            <span className="text-violet-400 text-lg mt-0.5" aria-hidden>◉</span>
            <div>
              <p className="text-xs font-semibold text-violet-300 mb-1">
                Nasojugal (Tear Trough) Protocol
              </p>
              <ul className="text-xs text-slate-400 space-y-1 list-disc list-inside">
                <li>Apply moisturiser at under-eye &amp; upper-cheek junction nightly</li>
                <li>Keep Retinol away from lash line and inner eye fold</li>
                <li>Never apply Salicylic Acid under the eye</li>
                <li>Goal: reduce shadow depth, improve mid-face light reflection</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="text-center text-xs text-slate-600 pb-4">
          Prescription auto-updates every Sunday · No logging required
        </footer>
      </div>
    </>
  )
}

export default Home
