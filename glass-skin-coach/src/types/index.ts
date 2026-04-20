export type DayRoutine = 'Retinol' | 'Salicylic Acid' | 'Recovery'

export type AMRoutine = 'AM'

export type RoutineType = DayRoutine | AMRoutine

export interface WeeklySchedule {
  id: string
  week_start_date: string   // ISO date string, always a Monday
  monday_routine: DayRoutine
  tuesday_routine: DayRoutine
  wednesday_routine: DayRoutine
  thursday_routine: DayRoutine
  friday_routine: DayRoutine
  saturday_routine: DayRoutine
  sunday_routine: DayRoutine
  created_at: string
}

export interface NotificationLog {
  id: string
  date: string
  time: string
  routine_type: RoutineType
  message_sent: string
  onesignal_id: string | null
  success: boolean
  created_at: string
}

export interface DeviceRegistration {
  id: string
  player_id: string
  user_agent: string | null
  registered_at: string
}

export type DayOfWeek = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday'

export const DAYS_OF_WEEK: DayOfWeek[] = [
  'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'
]
