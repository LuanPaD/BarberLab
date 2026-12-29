import { parseISO } from "date-fns"

export interface OpeningHourSlot {
  weekday: number
  opensAt: string
  closesAt: string
  isClosed: boolean
}

export const WEEKDAY_LABELS = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
] as const

const SLOT_STEP_MINUTES = 30

export const DEFAULT_OPENING_HOURS: OpeningHourSlot[] = [
  0, 1, 2, 3, 4, 5, 6,
].map((weekday) => ({
  weekday,
  opensAt: "09:00",
  closesAt: "19:00",
  isClosed: weekday === 0,
}))

export const withDefaults = (hours: OpeningHourSlot[]): OpeningHourSlot[] =>
  DEFAULT_OPENING_HOURS.map(
    (padrao) => hours.find((h) => h.weekday === padrao.weekday) ?? padrao,
  )

const toMinutes = (time: string) => {
  const [hours, minutes] = time.split(":").map(Number)
  return hours * 60 + minutes
}

const toTime = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(
    minutes % 60,
  ).padStart(2, "0")}`

export const buildDaySlots = (
  hours: OpeningHourSlot | undefined,
  durationMinutes: number,
) => {
  if (!hours || hours.isClosed) return []

  const opens = toMinutes(hours.opensAt)
  const closes = toMinutes(hours.closesAt)
  const slots: string[] = []

  for (
    let start = opens;
    start + durationMinutes <= closes;
    start += SLOT_STEP_MINUTES
  ) {
    slots.push(toTime(start))
  }

  return slots
}

export const findDayHours = (
  hours: OpeningHourSlot[],
  day: string,
): OpeningHourSlot | undefined => {
  const weekday = parseISO(day).getDay()
  return hours.find((hour) => hour.weekday === weekday)
}

export const isClosedOn = (hours: OpeningHourSlot[], day: string) => {
  const dayHours = findDayHours(hours, day)
  return !dayHours || dayHours.isClosed
}

export const BARBERSHOP_TIME_ZONE = "America/Sao_Paulo"

const WEEKDAY_BY_SHORT_NAME: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
}

const barbershopClockFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: BARBERSHOP_TIME_ZONE,
  weekday: "short",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
})

const getBarbershopClock = (now: Date) => {
  const parts = barbershopClockFormatter.formatToParts(now)
  const partValue = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? ""

  return {
    weekday: WEEKDAY_BY_SHORT_NAME[partValue("weekday")] ?? now.getDay(),
    minutes: Number(partValue("hour")) * 60 + Number(partValue("minute")),
  }
}

const buildOpenStatusLabel = (
  hours: OpeningHourSlot,
  currentMinutes: number,
  isOpen: boolean,
) => {
  if (isOpen) return `Aberto agora · fecha às ${hours.closesAt}`
  if (currentMinutes < toMinutes(hours.opensAt)) {
    return `Abre hoje às ${hours.opensAt}`
  }
  return "Fechado agora"
}

export const getOpenStatus = (hours: OpeningHourSlot[], now = new Date()) => {
  const { weekday, minutes } = getBarbershopClock(now)
  const todayHours = hours.find((hour) => hour.weekday === weekday)

  if (!todayHours || todayHours.isClosed) {
    return {
      isOpen: false,
      label: "Fechado hoje",
      weekday,
      todayHours,
    }
  }

  const isOpen =
    minutes >= toMinutes(todayHours.opensAt) &&
    minutes < toMinutes(todayHours.closesAt)

  return {
    isOpen,
    label: buildOpenStatusLabel(todayHours, minutes, isOpen),
    weekday,
    todayHours,
  }
}
