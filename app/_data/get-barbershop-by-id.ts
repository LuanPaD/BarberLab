import { cache } from "react"
import { SINGLE_BARBERSHOP_ID, isSingleTenant } from "../_lib/deployment"
import { db } from "../_lib/prisma"

export const getBarbershopsById = cache(async (barbershopId: string) => {
  if (!barbershopId) {
    return null
  }

  return db.barbershop.findUnique({
    where: {
      id: barbershopId,
    },
    include: {
      services: {
        orderBy: { name: "asc" },
      },
    },
  })
})

export const getSingleTenantBarbershop = cache(async () => {
  if (!isSingleTenant || !SINGLE_BARBERSHOP_ID) {
    return null
  }

  return getBarbershopsById(SINGLE_BARBERSHOP_ID)
})
