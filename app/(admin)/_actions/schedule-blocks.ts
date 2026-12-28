"use server"

import { requireBarbershopAdmin } from "@/app/_lib/auth"
import { db } from "@/app/_lib/prisma"
import { revalidatePath } from "next/cache"
import { z } from "zod"
import { findConflictingBookings, withScheduleLock } from "@/app/_lib/schedule"
import { isDay, toBarbershopDate } from "@/app/_lib/time-zone"
import { consumeRateLimit, rateLimitError } from "@/app/_lib/rate-limit"

const timeSchema = z.string().regex(/^\d{2}:\d{2}$/, "Horário inválido.")

const createSchema = z
  .object({
    date: z.string().refine(isDay, "Data inválida."),
    startTime: timeSchema,
    endTime: timeSchema,
    reason: z.string().trim().max(120).optional(),
  })
  .refine((data) => data.endTime > data.startTime, {
    message: "O fim do bloqueio precisa ser depois do início.",
    path: ["endTime"],
  })

export const createScheduleBlock = async (input: unknown) => {
  const admin = await requireBarbershopAdmin()
  if (!admin) {
    return { ok: false as const, error: "Acesso negado." }
  }

  const limit = await consumeRateLimit("adminWrite", admin.barbershopId)
  if (!limit.allowed) {
    return rateLimitError(limit.retryAfterSeconds)
  }

  const parsed = createSchema.safeParse(input)
  if (!parsed.success) {
    return {
      ok: false as const,
      error: parsed.error.issues[0]?.message ?? "Dados inválidos.",
    }
  }

  const { date, startTime, endTime, reason } = parsed.data
  const startsAt = toBarbershopDate(date, startTime)
  const endsAt = toBarbershopDate(date, endTime)

  const { barbershopId } = admin

  const result = await withScheduleLock(barbershopId, async (tx) => {
    const conflicts = await findConflictingBookings(tx, {
      barbershopId,
      startsAt,
      endsAt,
    })

    if (conflicts.length > 0) {
      return {
        ok: false as const,
        error: `Existe ${conflicts.length} agendamento(s) nesse intervalo. Cancele ou reagende antes de bloquear.`,
      }
    }

    await tx.scheduleBlock.create({
      data: { barbershopId, startsAt, endsAt, reason: reason || null },
    })

    return { ok: true as const }
  })

  if (!result.ok) return result

  revalidatePath("/schedule")
  revalidatePath("/dashboard")

  return { ok: true as const }
}

export const deleteScheduleBlock = async (blockId: string) => {
  const admin = await requireBarbershopAdmin()
  if (!admin) {
    return { ok: false as const, error: "Acesso negado." }
  }

  const limit = await consumeRateLimit("adminWrite", admin.barbershopId)
  if (!limit.allowed) {
    return rateLimitError(limit.retryAfterSeconds)
  }

  const result = await db.scheduleBlock.deleteMany({
    where: { id: blockId, barbershopId: admin.barbershopId },
  })

  if (result.count === 0) {
    return { ok: false as const, error: "Bloqueio não encontrado." }
  }

  revalidatePath("/schedule")
  revalidatePath("/dashboard")

  return { ok: true as const }
}
