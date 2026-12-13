import { CardContent } from "./ui/card"
import {
  MapPinIcon,
  MessageCircleIcon,
  MailIcon,
  PhoneIcon,
} from "lucide-react"
import Link from "next/link"
import { isSingleTenant } from "@/app/_lib/deployment"

interface FooterBarbershop {
  name: string
  address: string
  description: string
  phones: string[]
  services: { id: string; name: string }[]
}

interface FooterProps {
  barbershop?: FooterBarbershop | null
}

const DEFAULT_SERVICES = [
  { label: "Corte de Cabelo", query: "Cabelo" },
  { label: "Barba", query: "Barba" },
  { label: "Acabamento", query: "Acabamento" },
  { label: "Massagem", query: "Massagem" },
]

const Footer = ({ barbershop }: FooterProps) => {
  const singleShop = isSingleTenant && barbershop ? barbershop : null
  const brandName = singleShop?.name ?? "Barber Lab"
  const year = new Date().getFullYear()

  return (
    <footer className="bg-card/30 border-t backdrop-blur-sm">
      <CardContent className="px-5 py-6 lg:px-8 lg:py-12">
        <div className="mx-auto max-w-7xl">
          <div className="space-y-1 text-center lg:hidden">
            <p className="text-muted-foreground text-sm">
              © {year} <span className="font-bold">{brandName}</span>
            </p>
            <p className="text-muted-foreground/80 text-xs">
              Desenvolvido por <span className="font-semibold">Luan</span>
            </p>
          </div>

          <div className="hidden lg:block">
            <div className="mb-8 grid grid-cols-4 gap-8">
              <div className="space-y-4">
                <h3 className="text-xl font-bold">{brandName}</h3>
                <p className="text-muted-foreground line-clamp-3 text-sm leading-relaxed">
                  {singleShop
                    ? singleShop.description
                    : "A melhor plataforma para agendar seu horário com os melhores barbeiros da cidade."}
                </p>
                <div className="text-muted-foreground flex items-start gap-2 text-sm">
                  <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    {singleShop ? singleShop.address : "São Paulo, SP"}
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-semibold">Serviços</h4>
                <ul className="text-muted-foreground space-y-2 text-sm">
                  {singleShop
                    ? singleShop.services.slice(0, 4).map((service) => (
                        <li key={service.id}>
                          <Link
                            href="/#servicos"
                            className="hover:text-primary transition-colors"
                          >
                            {service.name}
                          </Link>
                        </li>
                      ))
                    : DEFAULT_SERVICES.map((item) => (
                        <li key={item.query}>
                          <Link
                            href={`/barbershops?service=${item.query}`}
                            className="hover:text-primary transition-colors"
                          >
                            {item.label}
                          </Link>
                        </li>
                      ))}
                  {singleShop && singleShop.services.length === 0 && (
                    <li>
                      <Link
                        href="/#servicos"
                        className="hover:text-primary transition-colors"
                      >
                        Ver serviços
                      </Link>
                    </li>
                  )}
                </ul>
              </div>

              <div className="space-y-4">
                <h4 className="font-semibold">
                  {singleShop ? "Navegação" : "Empresa"}
                </h4>
                <ul className="text-muted-foreground space-y-2 text-sm">
                  {singleShop ? (
                    <>
                      <li>
                        <Link
                          href="/"
                          className="hover:text-primary transition-colors"
                        >
                          Início
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/#servicos"
                          className="hover:text-primary transition-colors"
                        >
                          Agendar horário
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/bookings"
                          className="hover:text-primary transition-colors"
                        >
                          Meus agendamentos
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/perfil"
                          className="hover:text-primary transition-colors"
                        >
                          Meus dados
                        </Link>
                      </li>
                    </>
                  ) : (
                    <>
                      <li>
                        <Link
                          href="/sobre"
                          className="hover:text-primary transition-colors"
                        >
                          Sobre nós
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/carreiras"
                          className="hover:text-primary transition-colors"
                        >
                          Carreiras
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/parceiros"
                          className="hover:text-primary transition-colors"
                        >
                          Parceiros
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/contato"
                          className="hover:text-primary transition-colors"
                        >
                          Contato
                        </Link>
                      </li>
                    </>
                  )}
                </ul>
              </div>

              <div className="space-y-4">
                <h4 className="font-semibold">Contato</h4>
                <div className="text-muted-foreground space-y-3 text-sm">
                  {singleShop ? (
                    <>
                      {singleShop.phones.slice(0, 2).map((phone) => (
                        <div key={phone} className="flex items-center gap-2">
                          <PhoneIcon className="h-4 w-4 shrink-0" />
                          <span>{phone}</span>
                        </div>
                      ))}
                      <div className="flex items-center gap-2">
                        <MessageCircleIcon className="h-4 w-4 shrink-0" />
                        <Link
                          href="/#servicos"
                          className="hover:text-primary transition-colors"
                        >
                          Agendar online
                        </Link>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center gap-2">
                        <MailIcon className="h-4 w-4" />
                        <a
                          href="mailto:lptech.contato.labs@gmail.com"
                          className="hover:text-primary transition-colors"
                        >
                          lptech.contato.labs@gmail.com
                        </a>
                      </div>
                      <div className="flex items-center gap-2">
                        <MessageCircleIcon className="h-4 w-4" />
                        <Link
                          href="/contato"
                          className="hover:text-primary transition-colors"
                        >
                          Fale com a gente
                        </Link>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t pt-8">
              <p className="text-muted-foreground text-sm">
                © {year} <span className="font-bold">{brandName}</span>. Todos
                os direitos reservados.
              </p>

              <p className="flex items-center gap-1 text-sm">
                Desenvolvido por{" "}
                <Link
                  className="hover:text-primary flex items-center text-[#0077B5] transition-colors"
                  href="https://www.linkedin.com/in/luan-padilha-b73054239/"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={16}
                    height={16}
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-10h3v10zm-1.5-11.268c-.966 0-1.75-.784-1.75-1.75s.784-1.75 1.75-1.75 1.75.784 1.75 1.75-.784 1.75-1.75 1.75zm15.5 11.268h-3v-5.604c0-1.337-.025-3.063-1.868-3.063-1.868 0-2.154 1.459-2.154 2.968v5.699h-3v-10h2.881v1.367h.041c.401-.761 1.379-1.563 2.841-1.563 3.039 0 3.6 2.001 3.6 4.599v5.597z" />
                  </svg>
                  <span className="ml-2 font-bold">Luan</span>
                </Link>
              </p>
              <div className="text-muted-foreground flex items-center gap-6 text-sm">
                <Link
                  href="/privacidade"
                  className="hover:text-primary transition-colors"
                >
                  Privacidade
                </Link>
                <Link
                  href="/termos"
                  className="hover:text-primary transition-colors"
                >
                  Termos
                </Link>
                <Link
                  href="/cookies"
                  className="hover:text-primary transition-colors"
                >
                  Cookies
                </Link>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </footer>
  )
}

export default Footer
