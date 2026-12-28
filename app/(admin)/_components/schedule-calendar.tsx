"use client"

import { Calendar } from "@/app/_components/ui/calendar"
import { ptBR } from "date-fns/locale"
import { usePathname, useRouter } from "next/navigation"
import { parseISO } from "date-fns"
import { useEffect, useMemo, useState } from "react"
import { calendarDateToDay } from "@/app/_lib/time-zone"

interface ScheduleCalendarProps {
  day: string
}

const ScheduleCalendar = ({ day }: ScheduleCalendarProps) => {
  const router = useRouter()
  const pathname = usePathname()
  const date = useMemo(() => parseISO(day), [day])
  const [visibleMonth, setVisibleMonth] = useState(date)

  useEffect(() => setVisibleMonth(date), [date])

  return (
    <Calendar
      mode="single"
      locale={ptBR}
      selected={date}
      month={visibleMonth}
      onMonthChange={setVisibleMonth}
      onSelect={(selectedDay) => {
        if (!selectedDay) return
        router.push(`${pathname}?date=${calendarDateToDay(selectedDay)}`)
      }}
      className="w-full"
    />
  )
}

export default ScheduleCalendar
