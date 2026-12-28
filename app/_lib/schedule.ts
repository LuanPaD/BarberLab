import { BookingStatus, Prisma } from "@prisma/client"
import { addMinutes, subDays } from "date-fns"
import { db } from "./prisma"

interface Interval {
  startsAt: Date
  endsAt: Date
}

interface FindConflictingBookingsParams extends Interval {
  barbershopId: string
  ignoredBookingId?: string
}

export const overlaps = (a: Interval, b: Interval) =>
  a.startsAt < b.endsAt && a.endsAt > b.startsAt

export const withScheduleLock = <T>(
  barbershopId: string,
  // eslint-disable-next-line no-unused-vars
  run: (tx: Prisma.TransactionClient) => Promise<T>,
) =>
  db.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT 1 FROM "Barbershop" WHERE id = ${barbershopId} FOR UPDATE`
    return run(tx)
  })

export const findConflictingBookings = async (
  tx: Prisma.TransactionClient,
  {
    barbershopId,
    startsAt,
    endsAt,
    ignoredBookingId,
  }: FindConflictingBookingsParams,
) => {
  const bookings = await tx.booking.findMany({
    where: {
      id: { not: ignoredBookingId },
      date: { gte: subDays(startsAt, 1), lt: endsAt },
      status: { not: BookingStatus.CANCELED },
      service: { barbershopId },
    },
    select: { date: true, service: { select: { durationMinutes: true } } },
  })

  return bookings.filter((booking) =>
    overlaps(
      { startsAt, endsAt },
      {
        startsAt: booking.date,
        endsAt: addMinutes(booking.date, booking.service.durationMinutes),
      },
    ),
  )
}
