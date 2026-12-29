"use server"

import { BookingStatus } from "@prisma/client"
import { addMinutes } from "date-fns"
import { auth } from "../_lib/auth"
import { db } from "../_lib/prisma"
import { withDefaults } from "../_lib/opening-hours"
import { getDayRange, isDay } from "../_lib/time-zone"
import { consumeRateLimit, getClientIp } from "../_lib/rate-limit"

interface GetUnavailableIntervalsProps {
  serviceId: string
  day: string
}

export interface UnavailableInterval {
  startsAt: Date
  endsAt: Date
}

export const getUnavailableIntervals = async ({
  serviceId,
  day,
}: GetUnavailableIntervalsProps): Promise<UnavailableInterval[]> => {
  const session = await auth()
  if (!session?.user || !isDay(day)) return []

  const limit = await consumeRateLimit("readSchedule", session.user.id)
  if (!limit.allowed) return []

  const service = await db.barbershopService.findUnique({
    where: { id: serviceId },
    select: { barbershopId: true },
  })
  if (!service) return []

  const { from, to } = getDayRange(day)

  const [bookings, blocks] = await Promise.all([
    db.booking.findMany({
      where: {
        date: { gte: from, lt: to },
        status: { not: BookingStatus.CANCELED },
        service: { barbershopId: service.barbershopId },
      },
      select: {
        date: true,
        service: { select: { durationMinutes: true } },
      },
    }),
    db.scheduleBlock.findMany({
      where: {
        barbershopId: service.barbershopId,
        startsAt: { lt: to },
        endsAt: { gt: from },
      },
      select: { startsAt: true, endsAt: true },
    }),
  ])

  return [
    ...bookings.map((booking) => ({
      startsAt: booking.date,
      endsAt: addMinutes(booking.date, booking.service.durationMinutes),
    })),
    ...blocks.map((block) => ({
      startsAt: block.startsAt,
      endsAt: block.endsAt,
    })),
  ]
}

export const getServiceOpeningHours = async (serviceId: string) => {
  const limit = await consumeRateLimit("readSchedule", await getClientIp())
  if (!limit.allowed) return []

  const service = await db.barbershopService.findUnique({
    where: { id: serviceId },
    select: { barbershopId: true },
  })
  if (!service) return []

  const hours = await db.openingHour.findMany({
    where: { barbershopId: service.barbershopId },
    orderBy: { weekday: "asc" },
    select: { weekday: true, opensAt: true, closesAt: true, isClosed: true },
  })

  return withDefaults(hours)
}
