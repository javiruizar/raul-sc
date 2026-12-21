"use client";

import { useState } from "react";
import { ArrowRight, GraduationCap, HardHat } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { JobProfile } from "@/lib/validations";
import { JobApplicationForm } from "./JobApplicationForm";

const profiles: {
  id: JobProfile;
  icon: typeof HardHat;
  button: string;
  text: string;
  dialogTitle: string;
  dialogDescription: string;
}[] = [
  {
    id: "con-experiencia",
    icon: HardHat,
    button: "Tengo experiencia",
    text: "Oficiales y peones que ya conocen la obra: reformas, fachadas, tejados o trabajos en piedra.",
    dialogTitle: "Candidatura con experiencia",
    dialogDescription: "Cuéntanos qué puesto ocupas y en qué tipo de obras has trabajado.",
  },
  {
    id: "sin-experiencia",
    icon: GraduationCap,
    button: "Quiero aprender el oficio",
    text: "Si no tienes experiencia pero quieres trabajar en la construcción, también queremos conocerte.",
    dialogTitle: "Candidatura sin experiencia",
    dialogDescription: "No hace falta experiencia: cuéntanos un poco sobre ti y tu disponibilidad.",
  },
];

// Dos botones, uno por perfil, que abren su formulario en una ventana
export function JobProfileChooser() {
  const [openProfile, setOpenProfile] = useState<JobProfile | null>(null);
  const active = profiles.find((profile) => profile.id === openProfile);

  return (
    <>
      <div className="grid gap-6 md:grid-cols-2 max-w-4xl mx-auto">
        {profiles.map(({ id, icon: Icon, button, text }) => (
          <button
            key={id}
            type="button"
            onClick={() => setOpenProfile(id)}
            className="group flex flex-col items-start text-left rounded-xl border-2 border-neutral-200 bg-white p-8 shadow-sm transition-all hover:border-primary hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-lg bg-primary/10 text-primary mb-5">
              <Icon className="h-7 w-7" aria-hidden="true" />
            </span>
            <span className="font-heading text-2xl font-bold text-secondary mb-2">{button}</span>
            <span className="text-neutral-800/70 mb-6">{text}</span>
            <span className="mt-auto inline-flex items-center font-semibold text-primary">
              Rellenar formulario
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </span>
          </button>
        ))}
      </div>

      <Dialog open={openProfile !== null} onOpenChange={(open) => !open && setOpenProfile(null)}>
        <DialogContent className="bg-white max-w-xl max-h-[90vh] overflow-y-auto w-[95vw] sm:w-full rounded-xl">
          {active && (
            <>
              <DialogHeader>
                <DialogTitle className="font-heading text-2xl text-secondary">{active.dialogTitle}</DialogTitle>
                <DialogDescription>{active.dialogDescription}</DialogDescription>
              </DialogHeader>
              {/* key: al cambiar de perfil el formulario empieza vacío */}
              <JobApplicationForm key={active.id} profile={active.id} />
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
