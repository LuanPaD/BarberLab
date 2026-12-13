import {
  WEEKDAY_LABELS,
  getOpenStatus,
  type OpeningHourSlot,
} from "@/app/_lib/opening-hours"
import PhoneItem from "@/app/_components/phone-item"
import ServiceItem from "@/app/_components/service-item"
import SidebarSheet from "@/app/_components/sidebar-sheet"
import { Button } from "@/app/_components/ui/button"
import { Sheet, SheetTrigger } from "@/app/_components/ui/sheet"
import {
  AwardIcon,
  CalendarIcon,
  CheckCircleIcon,
  ChevronLeftIcon,
  ClockIcon,
  InfoIcon,
  MapPinIcon,
  MenuIcon,
  PhoneIcon,
  ScissorsIcon,
  StarIcon,
  UsersIcon,
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { Badge } from "@/app/_components/ui/badge"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/app/_components/ui/card"
import type { Barbershop, BarbershopService } from "@prisma/client"

const MOCK_METRICS = {
  rating: "4.9",
  reviewCount: 70,
  yearsExperience: "5+",
}

const AMENITIES = [
  "Wi-Fi Gratuito",
  "Estacionamento",
  "Cartão de Crédito",
  "Produtos Premium",
  "Ambiente Climatizado",
  "Profissionais Qualificados",
] as const

interface BarbershopDetailProps {
  barbershop: Barbershop & { services: BarbershopService[] }
  openingHours: OpeningHourSlot[]
  showHeroNav?: boolean
  singleTenant?: boolean
  sidebarSlot?: React.ReactNode
}

const BarbershopDetail = ({
  barbershop,
  openingHours,
  showHeroNav = true,
  singleTenant = false,
  sidebarSlot,
}: BarbershopDetailProps) => {
  const openStatus = getOpenStatus(openingHours)
  const barbershopSummary = {
    name: barbershop.name,
    phones: barbershop.phones,
  }

  return (
    <div className="from-background via-background to-muted/20 min-h-svh bg-linear-to-br">
      <div className="relative h-80 w-full lg:h-130">
        <Image
          alt={barbershop.name}
          src={barbershop.imageUrl}
          fill
          sizes="100vw"
          quality={75}
          loading="eager"
          className="object-cover"
          priority={true}
        />

        <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/35 to-black/25" />

        {showHeroNav && (
          <>
            <div className="absolute top-4 left-4 lg:top-8 lg:left-8">
              <Button size="icon" variant="secondary" asChild>
                <Link href="/">
                  <ChevronLeftIcon className="h-5 w-5" />
                </Link>
              </Button>
            </div>

            <div className="absolute top-4 right-4 flex gap-2 lg:top-8 lg:right-8">
              <Sheet>
                <SheetTrigger asChild>
                  <Button size="icon" variant="secondary">
                    <MenuIcon className="h-5 w-5" />
                  </Button>
                </SheetTrigger>
                <SidebarSheet singleTenant={singleTenant} />
              </Sheet>
            </div>
          </>
        )}

        <div className="absolute right-0 bottom-0 left-0 p-5 lg:p-8">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div className="text-white">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <Badge
                    className={
                      openStatus.isOpen
                        ? "bg-emerald-600/90 text-white backdrop-blur-sm"
                        : "border-white/30 bg-black/50 text-white backdrop-blur-sm"
                    }
                  >
                    <span
                      className={`mr-1.5 inline-block h-2 w-2 rounded-full ${
                        openStatus.isOpen ? "bg-emerald-200" : "bg-zinc-400"
                      }`}
                    />
                    {openStatus.label}
                  </Badge>
                  <Badge className="bg-primary/90 backdrop-blur-sm">
                    <StarIcon
                      size={12}
                      className="mr-1 fill-white text-white"
                    />
                    {MOCK_METRICS.rating}
                  </Badge>
                  <Badge
                    variant="secondary"
                    className="border-white/30 bg-white/20 text-white backdrop-blur-sm"
                  >
                    {MOCK_METRICS.reviewCount} avaliações
                  </Badge>
                </div>
                <h1 className="mb-2 text-2xl font-bold lg:mb-3 lg:text-4xl">
                  {barbershop.name}
                </h1>
                <div className="flex items-center gap-2 text-white/90">
                  <MapPinIcon size={16} className="shrink-0 lg:h-5 lg:w-5" />
                  <p className="text-sm lg:text-base">{barbershop.address}</p>
                </div>
              </div>

              {barbershop.services.length > 0 && (
                <Button size="lg" className="w-fit shadow-lg" asChild>
                  <Link href="#servicos">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    Agendar horário
                  </Link>
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl">
        <div className="p-4 sm:p-5 lg:px-8 lg:py-12">
          <div className="lg:grid lg:grid-cols-12 lg:gap-12">
            <div className="min-w-0 space-y-8 lg:col-span-8">
              <div className="grid grid-cols-3 gap-3 lg:hidden">
                <Card className="bg-card/50 border-0 backdrop-blur-sm">
                  <CardContent className="p-4 text-center">
                    <div className="flex flex-col items-center gap-1">
                      <StarIcon className="h-5 w-5 text-yellow-500" />
                      <p className="text-lg font-bold">{MOCK_METRICS.rating}</p>
                      <p className="text-muted-foreground text-xs">Avaliação</p>
                    </div>
                  </CardContent>
                </Card>
                <Card className="bg-card/50 border-0 backdrop-blur-sm">
                  <CardContent className="p-4 text-center">
                    <div className="flex flex-col items-center gap-1">
                      <UsersIcon className="h-5 w-5 text-blue-500" />
                      <p className="text-lg font-bold">
                        {MOCK_METRICS.reviewCount}
                      </p>
                      <p className="text-muted-foreground text-xs">Clientes</p>
                    </div>
                  </CardContent>
                </Card>
                <Card className="bg-card/50 border-0 backdrop-blur-sm">
                  <CardContent className="p-4 text-center">
                    <div className="flex flex-col items-center gap-1">
                      <AwardIcon className="h-5 w-5 text-green-500" />
                      <p className="text-lg font-bold">
                        {MOCK_METRICS.yearsExperience}
                      </p>
                      <p className="text-muted-foreground text-xs">Anos</p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2.5">
                    <span className="bg-primary/10 text-primary rounded-lg p-1.5">
                      <InfoIcon className="h-4 w-4" />
                    </span>
                    Sobre a Barbearia
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground leading-relaxed lg:text-lg">
                    {barbershop.description}
                  </p>

                  <div className="mt-6 flex flex-wrap gap-2.5">
                    {AMENITIES.map((amenity) => (
                      <div
                        key={amenity}
                        className="bg-muted/40 border-border/40 inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm"
                      >
                        <CheckCircleIcon className="h-4 w-4 shrink-0 text-emerald-500" />
                        <span className="leading-tight">{amenity}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card
                id="servicos"
                className="border-border/50 bg-card/50 scroll-mt-24 backdrop-blur-sm"
              >
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2.5">
                      <span className="bg-primary/10 text-primary rounded-lg p-1.5">
                        <ScissorsIcon className="h-4 w-4" />
                      </span>
                      Nossos Serviços
                    </CardTitle>
                    <Badge variant="secondary" className="px-3 py-1">
                      {barbershop.services.length}{" "}
                      {barbershop.services.length === 1
                        ? "serviço"
                        : "serviços"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="px-4 sm:px-6">
                  {barbershop.services.length > 0 ? (
                    <div className="grid min-w-0 gap-3 sm:gap-4 lg:gap-6">
                      {barbershop.services.map((service) => (
                        <ServiceItem
                          key={service.id}
                          barbershop={barbershopSummary}
                          service={JSON.parse(JSON.stringify(service))}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="text-muted-foreground flex flex-col items-center gap-2 py-8 text-center">
                      <ScissorsIcon className="h-8 w-8 opacity-50" />
                      <p className="text-sm">
                        Nenhum serviço disponível para agendamento no momento.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            <div className="mt-8 min-w-0 space-y-6 lg:col-span-4 lg:mt-0">
              {sidebarSlot}

              <div className="hidden lg:grid lg:grid-cols-2 lg:gap-4">
                <Card className="border-yellow-500/20 bg-linear-to-br from-yellow-500/10 to-yellow-500/5 backdrop-blur-sm">
                  <CardContent className="p-6 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <div className="rounded-xl bg-yellow-500/20 p-3">
                        <StarIcon className="h-6 w-6 text-yellow-500" />
                      </div>
                      <p className="text-2xl font-bold text-yellow-500">
                        {MOCK_METRICS.rating}
                      </p>
                      <p className="text-muted-foreground text-sm">
                        Avaliação Média
                      </p>
                    </div>
                  </CardContent>
                </Card>
                <Card className="border-blue-500/20 bg-linear-to-br from-blue-500/10 to-blue-500/5 backdrop-blur-sm">
                  <CardContent className="p-6 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <div className="rounded-xl bg-blue-500/20 p-3">
                        <UsersIcon className="h-6 w-6 text-blue-500" />
                      </div>
                      <p className="text-2xl font-bold text-blue-500">
                        +{MOCK_METRICS.reviewCount}
                      </p>
                      <p className="text-muted-foreground text-sm">
                        Clientes Atendidos
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2.5">
                    <span className="bg-primary/10 text-primary rounded-lg p-1.5">
                      <ClockIcon className="h-4 w-4" />
                    </span>
                    Horário de Funcionamento
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-1.5">
                    {openingHours.map((hour) => {
                      const isToday = hour.weekday === openStatus.weekday
                      return (
                        <div
                          key={hour.weekday}
                          className={`flex items-center justify-between rounded-lg px-3 py-2 ${
                            isToday
                              ? "bg-primary/10 border-primary/20 border font-semibold"
                              : "border-border/40 border-b last:border-0"
                          }`}
                        >
                          <span className="flex items-center gap-2 text-sm">
                            {WEEKDAY_LABELS[hour.weekday]}
                            {isToday && (
                              <Badge
                                variant="secondary"
                                className="px-1.5 py-0 text-[10px]"
                              >
                                Hoje
                              </Badge>
                            )}
                          </span>
                          <span
                            className={`text-sm ${
                              hour.isClosed
                                ? "text-red-500"
                                : isToday
                                  ? "text-foreground"
                                  : "text-muted-foreground"
                            }`}
                          >
                            {hour.isClosed
                              ? "Fechado"
                              : `${hour.opensAt} - ${hour.closesAt}`}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>

              <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2.5">
                    <span className="bg-primary/10 text-primary rounded-lg p-1.5">
                      <PhoneIcon className="h-4 w-4" />
                    </span>
                    Contato
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {barbershop.phones.map((phone) => (
                      <PhoneItem key={phone} phone={phone} />
                    ))}
                  </div>
                </CardContent>
              </Card>

              {barbershop.services.length > 0 && (
                <Card className="from-primary/10 to-primary/5 border-primary/20 bg-linear-to-br backdrop-blur-sm">
                  <CardContent className="p-6 text-center">
                    <h3 className="mb-2 flex items-center justify-center gap-2 text-lg font-semibold">
                      <CalendarIcon aria-hidden="true" className="h-5 w-5" />
                      Pronto para agendar?
                    </h3>
                    <p className="text-muted-foreground mb-4 text-sm">
                      Escolha um dos nossos serviços e agende seu horário
                    </p>
                    <Button className="w-full" asChild>
                      <Link href="#servicos">Escolher serviço</Link>
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default BarbershopDetail
