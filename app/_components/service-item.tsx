"use client"

import { Barbershop, BarbershopService } from "@prisma/client"
import { ClockIcon } from "lucide-react"
import { useSession } from "next-auth/react"
import dynamic from "next/dynamic"
import Image from "next/image"
import { useState } from "react"
import { Button } from "./ui/button"
import { Card, CardContent } from "./ui/card"
import { Dialog, DialogContent } from "./ui/dialog"

const BookingSheet = dynamic(() => import("./booking-sheet"), { ssr: false })
const SignInDialog = dynamic(() => import("./sign-in-dialog"), { ssr: false })

interface ServiceItemProps {
  service: BarbershopService
  barbershop: Pick<Barbershop, "name" | "phones">
}

const ServiceItem = ({ service, barbershop }: ServiceItemProps) => {
  const { data } = useSession()
  const [signInDialogIsOpen, setSignInDialogIsOpen] = useState(false)
  const [bookingSheetIsOpen, setBookingSheetIsOpen] = useState(false)

  const handleBookingClick = () => {
    if (data?.user) {
      setBookingSheetIsOpen(true)
      return
    }
    setSignInDialogIsOpen(true)
  }

  return (
    <>
      <Card className="group border-border/60 bg-card/60 hover:border-primary/40 hover:bg-card/90 min-w-0 overflow-hidden transition-all duration-200 hover:shadow-md">
        <CardContent className="flex items-center gap-3 p-3 sm:gap-4 sm:p-4">
          <div className="bg-muted relative h-20 w-20 shrink-0 overflow-hidden rounded-xl sm:h-28 sm:w-28">
            <Image
              alt={service.name || "Serviço"}
              src={service.imageUrl}
              fill
              sizes="(max-width: 768px) 80px, 112px"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
              <h3 className="text-sm leading-snug font-semibold tracking-tight sm:text-base">
                {service.name}
              </h3>
              <span className="bg-muted/80 text-muted-foreground inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium">
                <ClockIcon className="h-3 w-3" />
                {service.durationMinutes} min
              </span>
            </div>
            <p className="text-muted-foreground line-clamp-2 text-xs leading-snug sm:text-sm">
              {service.description}
            </p>
            <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
              <p className="text-primary text-sm font-bold sm:text-base">
                {Intl.NumberFormat("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                }).format(Number(service.price))}
              </p>
              <Button
                variant="secondary"
                size="sm"
                onClick={handleBookingClick}
                className="hover:bg-primary hover:text-primary-foreground shrink-0 px-3.5 font-medium transition-colors sm:px-4"
              >
                Reservar
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {bookingSheetIsOpen && (
        <BookingSheet
          open={bookingSheetIsOpen}
          onClose={() => setBookingSheetIsOpen(false)}
          barbershop={barbershop}
          service={service}
        />
      )}

      {signInDialogIsOpen && (
        <Dialog open={signInDialogIsOpen} onOpenChange={setSignInDialogIsOpen}>
          <DialogContent className="w-[90%]">
            <SignInDialog />
          </DialogContent>
        </Dialog>
      )}
    </>
  )
}

export default ServiceItem
