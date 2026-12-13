import Footer from "@/app/_components/footer"
import { getSingleTenantBarbershop } from "@/app/_data/get-barbershop-by-id"

const CustomerLayout = async ({ children }: { children: React.ReactNode }) => {
  const barbershop = await getSingleTenantBarbershop()

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1">{children}</div>
      <Footer
        barbershop={
          barbershop
            ? {
                name: barbershop.name,
                address: barbershop.address,
                description: barbershop.description,
                phones: barbershop.phones,
                services: barbershop.services.map((s) => ({
                  id: s.id,
                  name: s.name,
                })),
              }
            : null
        }
      />
    </div>
  )
}

export default CustomerLayout
