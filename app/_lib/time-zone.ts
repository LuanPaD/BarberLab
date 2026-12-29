import { TZDate, tz } from "@date-fns/tz"
import { addDays, format, isValid, parseISO } from "date-fns"
import { ptBR } from "date-fns/locale"
import { BARBERSHOP_TIME_ZONE } from "./opening-hours"

const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/

const inBarbershop = tz(BARBERSHOP_TIME_ZONE)

export const formatInBarbershop = (date: Date, pattern: string) =>
  format(date, pattern, { in: inBarbershop, locale: ptBR })

export const isDay = (value: string | undefined): value is string =>
  !!value && DAY_PATTERN.test(value) && isValid(parseISO(value))

export const getBarbershopDay = (date = new Date()) =>
  formatInBarbershop(date, "yyyy-MM-dd")

export const toBarbershopDate = (day: string, time: string) => {
  const [year, month, dayOfMonth] = day.split("-").map(Number)
  const [hours, minutes] = time.split(":").map(Number)
  const zoned = new TZDate(
    year,
    month - 1,
    dayOfMonth,
    hours,
    minutes,
    0,
    0,
    BARBERSHOP_TIME_ZONE,
  )

  return new Date(zoned.getTime())
}

export const calendarDateToDay = (date: Date) => format(date, "yyyy-MM-dd")

export const shiftDay = (day: string, amount: number) =>
  calendarDateToDay(addDays(parseISO(day), amount))

export const formatDay = (day: string, pattern: string) =>
  format(parseISO(day), pattern, { locale: ptBR })

export const getDayRange = (day: string) => ({
  from: toBarbershopDate(day, "00:00"),
  to: toBarbershopDate(shiftDay(day, 1), "00:00"),
})
