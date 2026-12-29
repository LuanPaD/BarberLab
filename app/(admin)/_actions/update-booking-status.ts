"use server"

import { requireBarbershopAdmin } from "@/app/_lib/auth"
import { findConflictingBookings, withScheduleLock } from "@/app/_lib/schedule"
import { BookingStatus } from "@prisma/client"
import { addMinutes } from "date-fns"
import { revalidatePath } from "next/cache"
import { z } from "zod"
import { consumeRateLimit, rateLimitError } from "@/app/_lib/rate-limit"

const schema = z.object({
  bookingId: z.string().uuid(),
  status: z.enum(BookingStatus),
})

export const updateBookingStatus = async (input: unknown) => {
  const admin = await requireBarbershopAdmin()
  if (!admin) {
    return { ok: false as const, error: "Acesso negado." }
  }

  const limit = await consumeRateLimit("adminWrite", admin.barbershopId)
  if (!limit.allowed) {
    return rateLimitError(limit.retryAfterSeconds)
  }

  const parsed = schema.safeParse(input)
  if (!parsed.success) {
    return { ok: false as const, error: "Dados inválidos." }
  }

  const { bookingId, status } = parsed.data
  const { barbershopId } = admin

  const result = await withScheduleLock(barbershopId, async (tx) => {
    const booking = await tx.booking.findFirst({
      where: { id: bookingId, service: { barbershopId } },
      select: {
        date: true,
        status: true,
        service: { select: { durationMinutes: true } },
      },
    })

    if (!booking) {
      return { ok: false as const, error: "Agendamento não encontrado." }
    }

    const isReopening =
      booking.status === BookingStatus.CANCELED &&
      status !== BookingStatus.CANCELED

    if (isReopening) {
      const conflicts = await findConflictingBookings(tx, {
        barbershopId,
        startsAt: booking.date,
        endsAt: addMinutes(booking.date, booking.service.durationMinutes),
        ignoredBookingId: bookingId,
      })

      if (conflicts.length > 0) {
        return {
          ok: false as const,
          error: "Esse horário já foi ocupado por outro agendamento.",
        }
      }
    }

    await tx.booking.update({ where: { id: bookingId }, data: { status } })

    return { ok: true as const }
  })

  if (!result.ok) return result

  revalidatePath("/dashboard")
  revalidatePath("/schedule")
  revalidatePath("/bookings")

  return { ok: true as const }
}
