"use server"

import { BookingStatus } from "@prisma/client"
import { addMinutes } from "date-fns"
import { revalidatePath } from "next/cache"
import { auth } from "../_lib/auth"
import { db } from "../_lib/prisma"
import {
  buildDaySlots,
  findDayHours,
  withDefaults,
} from "../_lib/opening-hours"
import { findConflictingBookings, withScheduleLock } from "../_lib/schedule"
import { getBarbershopDay, toBarbershopDate } from "../_lib/time-zone"
import { consumeRateLimit, rateLimitError } from "../_lib/rate-limit"

interface CreateBookingParams {
  serviceId: string
  date: Date
}

const MAXIMO_DE_RESERVAS_EM_ABERTO = 3

export const createBooking = async ({
  serviceId,
  date,
}: CreateBookingParams) => {
  const session = await auth()

  if (!session?.user) {
    return { ok: false as const, error: "Você precisa estar logado." }
  }

  const limit = await consumeRateLimit("createBooking", session.user.id)

  if (!limit.allowed) {
    return rateLimitError(limit.retryAfterSeconds)
  }

  const bookingDate = new Date(date)

  if (Number.isNaN(bookingDate.getTime())) {
    return { ok: false as const, error: "Data inválida." }
  }

  if (bookingDate.getTime() <= Date.now()) {
    return { ok: false as const, error: "Escolha um horário no futuro." }
  }

  const emAberto = await db.booking.count({
    where: {
      userId: session.user.id,
      status: BookingStatus.CONFIRMED,
      date: { gte: new Date() },
    },
  })

  if (emAberto >= MAXIMO_DE_RESERVAS_EM_ABERTO) {
    return {
      ok: false as const,
      error: `Você já tem ${MAXIMO_DE_RESERVAS_EM_ABERTO} horários marcados. Conclua ou cancele um para marcar outro.`,
    }
  }

  const service = await db.barbershopService.findUnique({
    where: { id: serviceId },
    select: {
      id: true,
      isActive: true,
      durationMinutes: true,
      barbershopId: true,
    },
  })

  if (!service || !service.isActive) {
    return { ok: false as const, error: "Serviço indisponível." }
  }

  const openingHours = withDefaults(
    await db.openingHour.findMany({
      where: { barbershopId: service.barbershopId },
      select: { weekday: true, opensAt: true, closesAt: true, isClosed: true },
    }),
  )

  const day = getBarbershopDay(bookingDate)
  const horarioValido = buildDaySlots(
    findDayHours(openingHours, day),
    service.durationMinutes,
  ).some(
    (time) => toBarbershopDate(day, time).getTime() === bookingDate.getTime(),
  )

  if (!horarioValido) {
    return {
      ok: false as const,
      error: "A barbearia não atende nesse horário.",
    }
  }

  const endsAt = addMinutes(bookingDate, service.durationMinutes)
  const { barbershopId } = service

  const result = await withScheduleLock(barbershopId, async (tx) => {
    const block = await tx.scheduleBlock.findFirst({
      where: {
        barbershopId,
        startsAt: { lt: endsAt },
        endsAt: { gt: bookingDate },
      },
      select: { id: true },
    })

    if (block) {
      return {
        ok: false as const,
        error: "Esse horário está bloqueado pela barbearia.",
      }
    }

    const conflicts = await findConflictingBookings(tx, {
      barbershopId,
      startsAt: bookingDate,
      endsAt,
    })

    if (conflicts.length > 0) {
      return {
        ok: false as const,
        error: "Esse horário acabou de ser ocupado. Escolha outro.",
      }
    }

    await tx.booking.create({
      data: { serviceId, date: bookingDate, userId: session.user.id },
    })

    return { ok: true as const }
  })

  if (!result.ok) return result

  revalidatePath("/barbershops", "page")
  revalidatePath("/bookings", "page")
  revalidatePath("/dashboard")
  revalidatePath("/schedule")

  return { ok: true as const }
}
