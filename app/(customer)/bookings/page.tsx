import type { Metadata } from "next"
import Header from "@/app/_components/header"
import { auth } from "@/app/_lib/auth"
import BookingItem from "@/app/_components/booking-item"
import BookingHistory from "../_components/booking-history"
import { getConfirmedBookings } from "@/app/_data/get-confirmed-bookings"
import { getConcludedBookings } from "@/app/_data/get-concluded-bookings"
import { getSingleTenantBarbershop } from "@/app/_data/get-barbershop-by-id"
import { isSingleTenant } from "@/app/_lib/deployment"
import { Badge } from "@/app/_components/ui/badge"
import {
  CalendarIcon,
  CheckCircleIcon,
  ClockIcon,
  DollarSignIcon,
  MapPinIcon,
  ScissorsIcon,
  StarIcon,
  TrendingUpIcon,
} from "lucide-react"
import { Button } from "@/app/_components/ui/button"
import Link from "next/link"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/app/_components/ui/card"
import { BARBERSHOP_TIME_ZONE } from "@/app/_lib/opening-hours"

export async function generateMetadata(): Promise<Metadata> {
  const barbershop = await getSingleTenantBarbershop()
  const brand = barbershop?.name ?? "Barber Lab"

  return {
    title: `Meus agendamentos | ${brand}`,
    description:
      "Acompanhe seus horários confirmados, veja o histórico de atendimentos e cancele reservas.",
  }
}

const nextBookingFormatter = new Intl.DateTimeFormat("pt-BR", {
  timeZone: BARBERSHOP_TIME_ZONE,
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
})

const getMostFrequent = (items: (string | undefined | null)[]) => {
  const counts = items.reduce(
    (acc, item) => {
      if (item) {
        acc[item] = (acc[item] || 0) + 1
      }
      return acc
    },
    {} as Record<string, number>,
  )

  return Object.entries(counts).sort(([, a], [, b]) => b - a)[0]
}

const Bookings = async () => {
  const [session, singleBarbershop] = await Promise.all([
    auth(),
    getSingleTenantBarbershop(),
  ])

  const brandName = singleBarbershop?.name
  const bookingHref = isSingleTenant ? "/#servicos" : "/barbershops"

  if (!session?.user) {
    return (
      <div className="from-background via-background to-muted/20 min-h-svh bg-linear-to-br">
        <Header singleTenant={isSingleTenant} brandName={brandName} />
        <div className="mx-auto max-w-2xl space-y-4 p-5 py-12 text-center lg:py-20">
          <h1 className="text-2xl font-bold">Agendamentos</h1>
          <p className="text-muted-foreground">
            Você precisa estar logado para ver seus agendamentos.
          </p>
          <Button asChild>
            <Link href={bookingHref}>Ver serviços</Link>
          </Button>
        </div>
      </div>
    )
  }

  const [confirmedBookings, concludedBookings] = await Promise.all([
    getConfirmedBookings(),
    getConcludedBookings(),
  ])

  const totalReservasConfirmadas = confirmedBookings.length
  const totalReservasConcluidas = concludedBookings.length
  const totalBookings = totalReservasConfirmadas + totalReservasConcluidas
  const totalGasto = concludedBookings.reduce(
    (total, booking) => total + Number(booking.service.price),
    0,
  )

  const allBookings = [...confirmedBookings, ...concludedBookings]

  const uniqueBarbershops = new Set(
    allBookings.map((b) => b.service.barbershop?.name).filter(Boolean),
  )
  const mostVisited = getMostFrequent(
    allBookings.map((b) => b.service.barbershop?.name),
  )
  const favoriteService = getMostFrequent(
    allBookings.map((b) => b.service.name),
  )
  const nextBooking = confirmedBookings[0]

  return (
    <div className="from-background via-background to-muted/20 min-h-svh bg-linear-to-br">
      <Header singleTenant={isSingleTenant} brandName={brandName} />

      <div className="mx-auto max-w-7xl">
        <div className="p-5 lg:px-8 lg:py-12">
          <div className="mb-8 lg:mb-16">
            <div className="mb-8 flex flex-col gap-4 lg:mb-12 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
              <div className="space-y-2 lg:space-y-4">
                <div className="flex items-center gap-3">
                  <div className="bg-primary/10 rounded-xl p-2">
                    <CalendarIcon className="text-primary h-6 w-6 lg:h-8 lg:w-8" />
                  </div>
                  <div>
                    <h1 className="from-foreground to-foreground/70 bg-linear-to-r bg-clip-text text-2xl font-bold lg:text-3xl lg:font-extrabold">
                      Meus Agendamentos
                    </h1>
                    <p className="text-muted-foreground mt-1">
                      Gerencie seus horários e histórico
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {totalBookings > 0 && (
              <>
                <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-6 lg:gap-6">
                  {/* Primary stats */}

                  <Card className="from-primary/10 to-primary/5 border-primary/20 hover:from-primary/15 hover:to-primary/10 group bg-linear-to-br backdrop-blur-sm transition-all duration-300 lg:col-span-2">
                    <CardContent className="p-3 lg:p-6">
                      <div className="flex items-center gap-2 lg:gap-3">
                        <div className="bg-primary/20 group-hover:bg-primary/30 rounded-xl p-2 transition-colors lg:p-3">
                          <ClockIcon className="text-primary h-5 w-5 lg:h-6 lg:w-6" />
                        </div>
                        <div>
                          <p className="text-primary text-2xl font-bold lg:text-3xl">
                            {totalReservasConfirmadas}
                          </p>
                          <p className="text-muted-foreground text-xs font-medium lg:text-sm">
                            Agendamentos Confirmados
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="group border-green-500/20 bg-linear-to-br from-green-500/10 to-green-500/5 backdrop-blur-sm transition-all duration-300 hover:from-green-500/15 hover:to-green-500/10 lg:col-span-2">
                    <CardContent className="p-3 lg:p-6">
                      <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-green-500/20 p-2 transition-colors group-hover:bg-green-500/30 lg:p-3">
                          <CheckCircleIcon className="h-5 w-5 text-green-500 lg:h-6 lg:w-6" />
                        </div>
                        <div>
                          <p className="text-2xl font-bold text-green-500 lg:text-3xl">
                            {totalReservasConcluidas}
                          </p>
                          <p className="text-muted-foreground text-xs font-medium lg:text-sm">
                            Agendamentos Finalizados
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="group col-span-2 border-yellow-500/20 bg-linear-to-br from-yellow-500/10 to-yellow-500/5 backdrop-blur-sm transition-all duration-300 hover:from-yellow-500/15 hover:to-yellow-500/10 lg:col-span-2">
                    <CardContent className="p-3 lg:p-6">
                      <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-yellow-500/20 p-2 transition-colors group-hover:bg-yellow-500/30 lg:p-3">
                          <DollarSignIcon className="h-5 w-5 text-yellow-500 lg:h-6 lg:w-6" />
                        </div>
                        <div>
                          <p className="text-2xl font-bold text-yellow-500 lg:text-3xl">
                            {Intl.NumberFormat("pt-BR", {
                              style: "currency",
                              currency: "BRL",
                            }).format(totalGasto)}
                          </p>
                          <p className="text-muted-foreground text-xs font-medium lg:text-sm">
                            Total Investido
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <div className="mb-8 hidden lg:grid lg:grid-cols-3 lg:gap-6">
                  {isSingleTenant ? (
                    <>
                      <Card className="bg-card/30 hover:bg-card/50 border-0 backdrop-blur-sm transition-colors">
                        <CardHeader className="pb-3">
                          <CardTitle className="flex items-center gap-2 text-base">
                            <ScissorsIcon className="h-5 w-5 text-yellow-500" />
                            Serviço Mais Agendado
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-0">
                          <p className="text-lg font-semibold">
                            {favoriteService?.[0] || "Nenhum ainda"}
                          </p>
                          <p className="text-muted-foreground text-sm">
                            {favoriteService
                              ? `${favoriteService[1]} ${favoriteService[1] === 1 ? "vez" : "vezes"}`
                              : "Faça seu primeiro agendamento"}
                          </p>
                        </CardContent>
                      </Card>

                      <Card className="bg-card/30 hover:bg-card/50 border-0 backdrop-blur-sm transition-colors">
                        <CardHeader className="pb-3">
                          <CardTitle className="flex items-center gap-2 text-base">
                            <CalendarIcon className="h-5 w-5 text-blue-500" />
                            Próximo Horário
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-0">
                          <p className="text-lg font-semibold">
                            {nextBooking
                              ? nextBookingFormatter.format(nextBooking.date)
                              : "Nenhum marcado"}
                          </p>
                          <p className="text-muted-foreground text-sm">
                            {nextBooking
                              ? nextBooking.service.name
                              : "Escolha um serviço para agendar"}
                          </p>
                        </CardContent>
                      </Card>
                    </>
                  ) : (
                    <>
                      <Card className="bg-card/30 hover:bg-card/50 border-0 backdrop-blur-sm transition-colors">
                        <CardHeader className="pb-3">
                          <CardTitle className="flex items-center gap-2 text-base">
                            <StarIcon className="h-5 w-5 text-yellow-500" />
                            Barbearia Favorita
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-0">
                          <p className="text-lg font-semibold">
                            {mostVisited?.[0] || "Nenhuma ainda"}
                          </p>
                          <p className="text-muted-foreground text-sm">
                            {mostVisited
                              ? `${mostVisited[1]} visitas`
                              : "Faça seu primeiro agendamento"}
                          </p>
                        </CardContent>
                      </Card>

                      <Card className="bg-card/30 hover:bg-card/50 border-0 backdrop-blur-sm transition-colors">
                        <CardHeader className="pb-3">
                          <CardTitle className="flex items-center gap-2 text-base">
                            <MapPinIcon className="h-5 w-5 text-blue-500" />
                            Locais Visitados
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-0">
                          <p className="text-lg font-semibold">
                            {uniqueBarbershops.size}
                          </p>
                          <p className="text-muted-foreground text-sm">
                            {uniqueBarbershops.size === 1
                              ? "barbearia diferente"
                              : "barbearias diferentes"}
                          </p>
                        </CardContent>
                      </Card>
                    </>
                  )}

                  <Card className="bg-card/30 hover:bg-card/50 border-0 backdrop-blur-sm transition-colors">
                    <CardHeader className="pb-3">
                      <CardTitle className="flex items-center gap-2 text-base">
                        <TrendingUpIcon className="h-5 w-5 text-green-500" />
                        Status Geral
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-green-500"></div>
                        <p className="text-lg font-semibold">Ativo</p>
                      </div>
                      <p className="text-muted-foreground text-sm">
                        {totalBookings} agendamentos totais
                      </p>
                    </CardContent>
                  </Card>
                </div>
              </>
            )}
          </div>

          <div className="space-y-3 p-5">
            {totalBookings === 0 && (
              <Card className="from-card/50 to-card/30 overflow-hidden border-0 bg-linear-to-br backdrop-blur-sm">
                <CardContent className="relative p-8 text-center lg:p-16">
                  <div className="from-primary/5 absolute inset-0 bg-linear-to-br to-transparent"></div>
                  <div className="relative z-10">
                    <div className="from-primary/20 to-primary/10 mx-auto mb-8 flex h-32 w-32 items-center justify-center rounded-full bg-linear-to-br shadow-lg">
                      <CalendarIcon className="text-primary h-16 w-16" />
                    </div>
                    <h3 className="mb-4 text-2xl font-bold lg:text-3xl">
                      Nenhum agendamento encontrado
                    </h3>
                    <p className="text-muted-foreground mx-auto mb-8 max-w-md lg:text-lg">
                      {isSingleTenant
                        ? "Você ainda não possui agendamentos. Escolha um serviço e reserve seu horário agora mesmo."
                        : "Você ainda não possui agendamentos. Que tal agendar seu primeiro horário com os melhores barbeiros da cidade?"}
                    </p>
                    <div className="flex flex-col justify-center gap-4 sm:flex-row">
                      <Button
                        size="lg"
                        className="bg-primary hover:bg-primary/90 shadow-lg"
                        asChild
                      >
                        <Link href={bookingHref}>
                          <CalendarIcon className="mr-2 h-5 w-5" />
                          Agendar Agora
                        </Link>
                      </Button>
                      {!isSingleTenant && (
                        <Button variant="outline" size="lg" asChild>
                          <Link href="/">Explorar Barbearias</Link>
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {totalReservasConfirmadas > 0 && (
              <div className="mb-12 lg:mb-20">
                <div className="mb-6 flex items-center justify-between lg:mb-10">
                  <div className="flex items-center gap-4">
                    <div className="bg-primary/10 rounded-xl p-2">
                      <ClockIcon className="text-primary h-5 w-5 lg:h-6 lg:w-6" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold lg:text-2xl">
                        Próximos Agendamentos
                      </h2>
                      <p className="text-muted-foreground">
                        Seus horários confirmados
                      </p>
                    </div>
                  </div>
                  <Badge className="px-4 py-2 text-base font-semibold">
                    {totalReservasConfirmadas}
                  </Badge>
                </div>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-8 xl:grid-cols-3">
                  {confirmedBookings.map((booking) => (
                    <BookingItem key={booking.id} booking={booking} />
                  ))}
                </div>
              </div>
            )}

            {totalReservasConcluidas > 0 && (
              <div className="mb-8 lg:mb-16">
                <div className="mb-6 flex items-center justify-between lg:mb-10">
                  <div className="flex items-center gap-4">
                    <div className="rounded-xl bg-green-500/10 p-2">
                      <CheckCircleIcon className="h-5 w-5 text-green-500 lg:h-6 lg:w-6" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold lg:text-2xl">
                        Histórico de Agendamentos
                      </h3>
                      <p className="text-muted-foreground lg:text-lg">
                        Seus serviços finalizados
                      </p>
                    </div>
                  </div>
                  <Badge className="px-4 py-2 text-base font-semibold">
                    {totalReservasConcluidas}
                  </Badge>
                </div>

                <BookingHistory bookings={concludedBookings} />
              </div>
            )}
          </div>

          {totalBookings > 0 && (
            <div className="mt-16 lg:mt-24">
              <Card className="from-primary/10 to-primary/5 border-primary/20 overflow-hidden bg-linear-to-br backdrop-blur-sm">
                <CardContent className="relative p-8 text-center lg:p-12">
                  <div className="from-primary/5 absolute inset-0 bg-linear-to-br to-transparent"></div>
                  <div className="relative z-10">
                    <h3 className="mb-4 text-2xl font-bold lg:text-3xl">
                      Pronto para o próximo visual?
                    </h3>
                    <p className="text-muted-foreground mx-auto mb-8 max-w-2xl lg:text-lg">
                      Agende seu próximo horário e continue cuidando da sua
                      aparência com os melhores profissionais.
                    </p>
                    <Button
                      size="lg"
                      className="bg-primary hover:bg-primary/90 shadow-lg"
                      asChild
                    >
                      <Link href={bookingHref}>
                        <CalendarIcon className="mr-2 h-5 w-5" />
                        Agendar Novo Horário
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Bookings
