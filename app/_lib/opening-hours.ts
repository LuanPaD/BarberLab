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
  date: Date,
): OpeningHourSlot | undefined =>
  hours.find((hour) => hour.weekday === date.getDay())

export const isClosedOn = (hours: OpeningHourSlot[], date: Date) => {
  const day = findDayHours(hours, date)
  return !day || day.isClosed
}

const WEEKDAY_MAP: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
}

export const getCurrentWeekdayInSaoPaulo = (now = new Date()): number => {
  const shortDay = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Sao_Paulo",
    weekday: "short",
  }).format(now)
  return WEEKDAY_MAP[shortDay] ?? now.getDay()
}

export const getOpenStatus = (hours: OpeningHourSlot[], now = new Date()) => {
  const weekday = getCurrentWeekdayInSaoPaulo(now)
  const todayHours = hours.find((h) => h.weekday === weekday)

  if (!todayHours || todayHours.isClosed) {
    return {
      isOpen: false,
      label: "Fechado hoje",
      weekday,
      todayHours,
    }
  }

  const timeParts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "America/Sao_Paulo",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now)

  const currentHour = Number(
    timeParts.find((p) => p.type === "hour")?.value ?? 0,
  )
  const currentMinute = Number(
    timeParts.find((p) => p.type === "minute")?.value ?? 0,
  )
  const currentMinutes = currentHour * 60 + currentMinute

  const opens = toMinutes(todayHours.opensAt)
  const closes = toMinutes(todayHours.closesAt)
  const isOpen = currentMinutes >= opens && currentMinutes < closes

  return {
    isOpen,
    label: isOpen
      ? `Aberto agora · fecha às ${todayHours.closesAt}`
      : currentMinutes < opens
        ? `Abre hoje às ${todayHours.opensAt}`
        : "Fechado agora",
    weekday,
    todayHours,
  }
}
