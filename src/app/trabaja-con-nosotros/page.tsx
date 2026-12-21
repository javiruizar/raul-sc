import type { Metadata } from "next";
import Link from "next/link";
import { Hammer, MapPin, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { FaqAccordion, type Faq } from "@/components/shared/FaqAccordion";
import { JsonLd } from "@/components/seo/JsonLd";
import { JobProfileChooser } from "@/components/careers/JobProfileChooser";
import { siteConfig } from "@/config/site";
import { services } from "@/data/services";
import { pageMetadata } from "@/lib/seo";

const PATH = "/trabaja-con-nosotros";

export const metadata: Metadata = pageMetadata({
  title: "Trabajo de albañil en Pozoblanco",
  description:
    "¿Buscas trabajo en Pozoblanco o Los Pedroches? Buscamos albañiles con experiencia y personas que quieran aprender el oficio. Envía tu candidatura.",
  path: PATH,
});

// Preguntas propias de esta página (no repetir en otras: ver CLAUDE.md)
const faqs: Faq[] = [
  {
    question: "¿Necesito experiencia para trabajar de albañil con vosotros?",
    answer:
      "No. Además de oficiales y peones con experiencia, valoramos a personas sin experiencia que quieran aprender el oficio. El aprendizaje se hace en la obra, trabajando junto a compañeros con años de oficio.",
  },
  {
    question: "¿Dónde están las obras?",
    answer:
      "Trabajamos sobre todo en Pozoblanco y en los pueblos de Los Pedroches, como Villanueva de Córdoba, Pedroche, Torrecampo, Hinojosa del Duque o Dos Torres. En el formulario te preguntamos dónde vives y si tienes carné de conducir.",
  },
  {
    question: "¿Tenéis ahora mismo ofertas de empleo abiertas?",
    answer:
      "Recogemos candidaturas durante todo el año. Cuando necesitamos incorporar a alguien en una obra, revisamos las candidaturas recibidas y llamamos a las personas que encajan.",
  },
  {
    question: "¿Qué necesito para presentar mi candidatura?",
    answer:
      "Solo tus datos de contacto, tu disponibilidad y unas líneas sobre tu experiencia o sobre ti. El currículum es opcional: puedes subirlo en PDF, Word o como foto, hasta 10 MB.",
  },
  {
    question: "¿Qué pasa después de enviar el formulario?",
    answer:
      "Recibirás un correo confirmando que nos ha llegado tu candidatura. La revisamos personalmente y, si encaja con lo que buscamos, te llamamos por teléfono para conocerte.",
  },
];

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Inicio", item: `${siteConfig.url}/` },
    { "@type": "ListItem", position: 2, name: "Trabaja con nosotros", item: `${siteConfig.url}${PATH}` },
  ],
};

const highlights = [
  {
    icon: MapPin,
    title: "Trabajo cerca de casa",
    text: "Obras en Pozoblanco y en los pueblos de Los Pedroches, sin largos desplazamientos fuera de la comarca.",
  },
  {
    icon: Users,
    title: "Un equipo pequeño",
    text: "Somos un equipo de 6 personas y a cada obra vamos entre 2 y 6. Aquí se conoce a todo el mundo y se aprende de todos.",
  },
  {
    icon: Hammer,
    title: "Oficio de verdad",
    text: "Más de 20 años de experiencia y más de 50 proyectos: reformas, restauración de casas antiguas, fachadas, tejados y piedra.",
  },
];

export default function TrabajaConNosotrosPage() {
  return (
    <>
      <JsonLd data={breadcrumbSchema} />

      {/* Hero */}
      <section className="relative bg-gradient-to-br from-secondary via-secondary-light to-secondary py-20 md:py-28">
        <div className="container-custom">
          <div className="max-w-3xl mx-auto flex flex-col items-center text-center">
            <Badge className="mb-6 bg-primary hover:bg-primary-dark">Empleo en Los Pedroches</Badge>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-heading font-bold text-white mb-6">
              Trabaja de albañil en Pozoblanco
            </h1>
            <p className="text-xl text-white/90 mb-8">
              ¿Buscas trabajo en Pozoblanco o en la comarca de Los Pedroches? En {siteConfig.shortName}{" "}
              buscamos albañiles con experiencia y personas que quieran aprender el oficio de la
              construcción. Elige tu perfil y envíanos tu candidatura en dos minutos.
            </p>
            <Button asChild size="lg" className="bg-primary hover:bg-primary-dark">
              <a href="#candidatura">Enviar mi candidatura</a>
            </Button>
          </div>
        </div>
      </section>

      {/* Elección de perfil y formularios */}
      <section id="candidatura" className="section-padding bg-white scroll-mt-16">
        <div className="container-custom">
          <SectionHeading
            subtitle="Envía tu candidatura"
            title="¿Con qué perfil te identificas?"
            description="Elige una opción y rellena un formulario breve. Puedes adjuntar tu currículum en PDF, Word o foto."
            centered
            className="mb-12"
          />
          <JobProfileChooser />
        </div>
      </section>

      {/* Por qué trabajar con nosotros */}
      <section className="section-padding bg-neutral-50">
        <div className="container-custom">
          <SectionHeading
            subtitle="Dónde trabajar en Pozoblanco"
            title="Cómo es trabajar con nosotros"
            description="Una empresa de albañilería y reformas de Pozoblanco que trabaja en toda la comarca de Los Pedroches."
            centered
            className="mb-12"
          />
          <div className="grid gap-6 md:grid-cols-3 max-w-5xl mx-auto">
            {highlights.map(({ icon: Icon, title, text }) => (
              <Card key={title}>
                <CardContent className="p-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary mb-4">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="font-semibold text-secondary mb-2">{title}</h3>
                  <p className="text-sm text-neutral-800/70">{text}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Qué buscamos */}
      <section className="section-padding bg-white">
        <div className="container-custom">
          <div className="max-w-4xl mx-auto grid gap-10 md:grid-cols-2">
            <div>
              <h2 className="font-heading text-2xl font-bold text-secondary mb-4">
                Albañiles con experiencia
              </h2>
              <p className="text-neutral-800/80 mb-4">
                Si ya trabajas como oficial de primera, oficial de segunda o peón de albañil y buscas
                trabajo de albañil en Pozoblanco o en los pueblos de alrededor, cuéntanos qué tipo de
                obras has hecho. Estos son los trabajos que hacemos a diario:
              </p>
              <ul className="space-y-2">
                {services.map((service) => (
                  <li key={service.id}>
                    <Link href={`/servicios/${service.id}`} className="text-primary hover:underline">
                      {service.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="font-heading text-2xl font-bold text-secondary mb-4">
                Sin experiencia: aprende el oficio
              </h2>
              <p className="text-neutral-800/80 mb-4">
                La albañilería se aprende en la obra. Si quieres trabajar en la construcción en Los
                Pedroches y no tienes experiencia, también puedes enviarnos tu candidatura: lo que más
                valoramos son las ganas de trabajar y de aprender.
              </p>
              <p className="text-neutral-800/80">
                Puedes ver algunos de nuestros{" "}
                <Link href="/proyectos" className="text-primary hover:underline">
                  trabajos en Pozoblanco
                </Link>{" "}
                o conocer mejor{" "}
                <Link href="/sobre-nosotros" className="text-primary hover:underline">
                  quiénes somos
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section-padding bg-neutral-50">
        <div className="container-custom">
          <div className="max-w-3xl mx-auto">
            <SectionHeading
              subtitle="Dudas habituales"
              title="Preguntas sobre trabajar con nosotros"
              centered
              className="mb-12"
            />
            <FaqAccordion faqs={faqs} name="faq-empleo" />
          </div>
        </div>
      </section>

      {/* CTA final */}
      <section className="section-padding bg-primary">
        <div className="container-custom text-center">
          <h2 className="font-heading text-3xl font-bold text-white mb-4">
            ¿Quieres trabajar con nosotros?
          </h2>
          <p className="text-white/90 mb-8 max-w-2xl mx-auto">
            Envíanos tu candidatura o llámanos al {siteConfig.contact.phoneDisplay} de lunes a viernes.
          </p>
          <Button asChild size="lg" variant="secondary">
            <a href="#candidatura">Enviar mi candidatura</a>
          </Button>
        </div>
      </section>
    </>
  );
}
