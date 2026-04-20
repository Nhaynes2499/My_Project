import { DayRoutine } from '@/types'

interface Props {
  routine: DayRoutine
  size?: 'sm' | 'md'
}

const config: Record<DayRoutine, { label: string; icon: string; className: string }> = {
  Retinol: {
    label: 'Retinol',
    icon: '✦',
    className: 'routine-badge-retinol',
  },
  'Salicylic Acid': {
    label: 'Exfoliant',
    icon: '◈',
    className: 'routine-badge-salicylic',
  },
  Recovery: {
    label: 'Recovery',
    icon: '◎',
    className: 'routine-badge-recovery',
  },
}

export default function RoutineBadge({ routine }: Props) {
  const { label, icon, className } = config[routine]
  return (
    <span className={className}>
      <span aria-hidden="true">{icon}</span>
      {label}
    </span>
  )
}
