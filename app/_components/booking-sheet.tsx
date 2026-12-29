"use client"

import { Barbershop, BarbershopService } from "@prisma/client"
import { Button } from "./ui/button"
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "./ui/sheet"
import { Calendar } from "./ui/calendar"
import { ptBR } from "date-fns/locale"
import { useEffect, useMemo, useState, useTransition } from "react"
import { addMinutes, isPast } from "date-fns"
import { createBooking } from "../_actions/create-booking"
import { useSession } from "next-auth/react"
import { toast } from "sonner"
import {
  getServiceOpeningHours,
  getUnavailableIntervals,
  type UnavailableInterval,
} from "../_actions/get-bookings"
import {
  buildDaySlots,
  findDayHours,
  isClosedOn,
  type OpeningHourSlot,
} from "../_lib/opening-hours"
import {
  calendarDateToDay,
  getBarbershopDay,
  toBarbershopDate,
} from "../_lib/time-zone"
import BookingSummary from "./booking-summary"
import {
  buildCustomerConfirmationMessage,
  buildWhatsAppUrl,
} from "../_lib/whatsapp"

interface BookingSheetProps {
  open: boolean
  onClose: () => void
  service: BarbershopService
  barbershop: Pick<Barbershop, "name" | "phones">
}

interface GetTimeListProps {
  intervals: UnavailableInterval[]
  day: string
  durationMinutes: number
  openingHours: OpeningHourSlot[]
}

const getTimeList = ({
  intervals,
  day,
  durationMinutes,
  openingHours,
}: GetTimeListProps) => {
  const doDia = findDayHours(openingHours, day)

  return buildDaySlots(doDia, durationMinutes).filter((time) => {
    const startsAt = toBarbershopDate(day, time)

    if (isPast(startsAt)) return false

    const endsAt = addMinutes(startsAt, durationMinutes)

    return !intervals.some(
      (interval) =>
        startsAt < new Date(interval.endsAt) &&
        endsAt > new Date(interval.startsAt),
    )
  })
}

const BookingSheet = ({
  open,
  onClose,
  service,
  barbershop,
}: BookingSheetProps) => {
  const { data } = useSession()
  const [selectedDay, setSelectedDay] = useState<Date | undefined>(undefined)
  const day = selectedDay && calendarDateToDay(selectedDay)
  const [selectedTime, setSelectedTime] = useState<string | undefined>(
    undefined,
  )
  const [unavailable, setUnavailable] = useState<UnavailableInterval[]>([])
  const [openingHours, setOpeningHours] = useState<OpeningHourSlot[]>([])
  const [isLoadingSlots, setIsLoadingSlots] = useState(false)
  const [isCreating, startCreating] = useTransition()

  useEffect(() => {
    if (!day) return

    let current = true
    setIsLoadingSlots(true)

    const load = async () => {
      try {
        const [intervals, hours] = await Promise.all([
          getUnavailableIntervals({ day, serviceId: service.id }),
          getServiceOpeningHours(service.id),
        ])
        if (!current) return
        setUnavailable(intervals)
        setOpeningHours(hours)
      } catch (error) {
        console.error(error)
        if (!current) return
        toast.error("Não foi possível carregar os horários. Tente novamente.")
      } finally {
        if (current) setIsLoadingSlots(false)
      }
    }

    load()
    return () => {
      current = false
    }
  }, [day, service.id])

  const selectedDate = useMemo(() => {
    if (!day || !selectedTime) return
    return toBarbershopDate(day, selectedTime)
  }, [day, selectedTime])

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      setSelectedDay(undefined)
      setSelectedTime(undefined)
      setUnavailable([])
      setOpeningHours([])
      setIsLoadingSlots(false)
      onClose()
    }
  }

  const handleDateSelect = (date: Date | undefined) => {
    setSelectedDay(date)
    setSelectedTime(undefined)
  }

  const handleCreateBooking = () =>
    startCreating(async () => {
      try {
        if (!selectedDate) return
        const result = await createBooking({
          serviceId: service.id,
          date: selectedDate,
        })

        if (!result.ok) {
          toast.error(result.error)
          return
        }

        handleOpenChange(false)

        const whatsappUrl = buildWhatsAppUrl({
          phone: barbershop.phones?.[0],
          message: buildCustomerConfirmationMessage({
            serviceName: service.name,
            date: selectedDate,
            barbershopName: barbershop.name,
            customerName: data?.user?.name,
            price: Number(service.price),
          }),
        })

        toast.success("Reserva criada com sucesso!", {
          description: "Confirme com a barbearia pelo WhatsApp.",
          duration: 10000,
          action: {
            label: "Confirmar",
            onClick: () => window.open(whatsappUrl, "_blank"),
          },
        })
      } catch (error) {
        console.error(error)
        toast.error("Erro ao criar reserva!")
      }
    })

  const timeList = useMemo(() => {
    if (!day) return []
    return getTimeList({
      intervals: unavailable,
      day,
      durationMinutes: service.durationMinutes,
      openingHours,
    })
  }, [unavailable, day, service.durationMinutes, openingHours])

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent
        className="w-[92%] gap-0 p-0 sm:max-w-md"
        aria-describedby={undefined}
      >
        <SheetHeader className="items-center border-b border-solid px-5 py-4">
          <SheetTitle>Fazer Reserva</SheetTitle>
        </SheetHeader>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <div className="border-b border-solid px-5 py-5">
            <Calendar
              mode="single"
              locale={ptBR}
              selected={selectedDay}
              onSelect={handleDateSelect}
              disabled={(date: Date) =>
                calendarDateToDay(date) < getBarbershopDay()
              }
              className="w-full"
              styles={{
                root: { width: "100%" },
                table: { width: "100%" },
                head_cell: { width: "100%", textTransform: "capitalize" },
                cell: { width: "100%" },
                button: { width: "100%" },
                nav_button_previous: { width: "32px", height: "32px" },
                nav_button_next: { width: "32px", height: "32px" },
                caption: { textTransform: "capitalize" },
              }}
            />
          </div>

          {day && (
            <div className="border-b border-solid p-5">
              {isLoadingSlots ? (
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {Array.from({ length: 12 }).map((_, i) => (
                    <div
                      key={i}
                      className="bg-muted/60 h-8 animate-pulse rounded-md"
                    />
                  ))}
                </div>
              ) : timeList.length > 0 ? (
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {timeList.map((time) => (
                    <Button
                      key={time}
                      size="sm"
                      variant={selectedTime === time ? "default" : "outline"}
                      onClick={() => setSelectedTime(time)}
                    >
                      {time}
                    </Button>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-sm">
                  {isClosedOn(openingHours, day)
                    ? "A barbearia não atende nesse dia."
                    : "Os horários desse dia já foram preenchidos."}
                </p>
              )}
            </div>
          )}

          {selectedDate && (
            <div className="p-5">
              <BookingSummary
                barbershop={barbershop}
                service={service}
                selectedDate={selectedDate}
              />
            </div>
          )}
        </div>

        <SheetFooter className="border-t border-solid px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <Button
            className="w-full"
            onClick={handleCreateBooking}
            disabled={!selectedDay || !selectedTime || isCreating}
          >
            {isCreating ? "Confirmando..." : "Confirmar"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

export default BookingSheet
