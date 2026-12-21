"use client";

import { useState } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, FileText, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import {
  CV_ACCEPT_ATTRIBUTE,
  CV_MAX_FILE_SIZE,
  DRIVING_LICENSE_OPTIONS,
  JOB_AVAILABILITY,
  JOB_EXPERIENCE_YEARS,
  JOB_FIELD_MAX,
  JOB_POSITIONS,
  OTHER_JOB_POSITION,
  beginnerApplicationSchema,
  experiencedApplicationSchema,
  isAcceptedCvFile,
  type JobProfile,
} from "@/lib/validations";

// Valores del formulario: los dos perfiles comparten campos y el de experiencia añade dos
interface FormValues {
  profile: JobProfile;
  name: string;
  email: string;
  phone: string;
  municipality: string;
  drivingLicense: string;
  availability: string;
  about: string;
  position?: string;
  otherPosition?: string;
  experienceYears?: string;
}

const inputError = "border-red-500 bg-red-50 focus-visible:ring-red-500";
const selectBase =
  "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-sm font-medium text-red-500">{message}</p>;
}

export function JobApplicationForm({ profile }: { profile: JobProfile }) {
  const experienced = profile === "con-experiencia";
  const idPrefix = experienced ? "exp" : "new";

  const [cv, setCv] = useState<File | null>(null);
  const [cvError, setCvError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [result, setResult] = useState<{ id: string; warning: string | null } | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    // Como en el formulario de presupuesto: los errores se actualizan mientras se escribe
    mode: "onChange",
    resolver: zodResolver(
      experienced ? experiencedApplicationSchema : beginnerApplicationSchema
    ) as unknown as Resolver<FormValues>,
    defaultValues: { profile },
  });

  const handleCvChange = (file: File | undefined) => {
    setCvError(null);
    if (!file) return;
    if (file.size > CV_MAX_FILE_SIZE) {
      setCvError("El archivo supera el límite de 10 MB.");
      return;
    }
    if (!isAcceptedCvFile(file)) {
      setCvError("Solo se admiten PDF, Word (DOC, DOCX) o imágenes (JPG, PNG, WEBP).");
      return;
    }
    setCv(file);
  };

  const onSubmit = async (data: FormValues) => {
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const payload = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== "") {
          payload.append(key, String(value));
        }
      });
      if (cv) payload.append("cv", cv);

      const response = await fetch("/api/candidatura", { method: "POST", body: payload });
      // Si el servidor devuelve algo que no es JSON (p. ej. un 413 por tamaño), no rompemos aquí
      const body = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          body.error ||
            (response.status === 413
              ? "El archivo es demasiado grande. Prueba con uno más pequeño o envíanoslo por email."
              : "Error en el servidor")
        );
      }

      setResult({ id: body.id, warning: body.warning ?? null });
    } catch (error: unknown) {
      console.error("Error al enviar la candidatura:", error);
      setSubmitError(
        error instanceof Error ? error.message : "Error de conexión. Revisa tu red y vuelve a intentarlo."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (result) {
    return (
      <div className="py-6 text-center space-y-4">
        <CheckCircle2 className="h-14 w-14 text-green-600 mx-auto" />
        <h3 className="font-heading text-2xl font-bold text-secondary">¡Candidatura enviada!</h3>
        <p className="text-neutral-800/80">
          Gracias por tu interés. La revisaremos y, si encaja con lo que buscamos, te llamaremos.
        </p>
        {result.warning && (
          <p className="text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-md p-3">
            {result.warning}
          </p>
        )}
        <p className="text-xs text-neutral-500">Ref: {result.id}</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <input type="hidden" {...register("profile")} />

      <div className="space-y-2">
        <Label htmlFor={`${idPrefix}-name`} className={errors.name ? "text-red-600" : ""}>
          Nombre completo <span className="text-red-500">*</span>
        </Label>
        <Input
          id={`${idPrefix}-name`}
          autoComplete="name"
          maxLength={JOB_FIELD_MAX.name}
          placeholder="Juan Pérez García"
          {...register("name")}
          className={errors.name ? inputError : ""}
        />
        <FieldError message={errors.name?.message} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor={`${idPrefix}-phone`} className={errors.phone ? "text-red-600" : ""}>
            Teléfono <span className="text-red-500">*</span>
          </Label>
          <Input
            id={`${idPrefix}-phone`}
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            maxLength={JOB_FIELD_MAX.phone}
            placeholder="600 000 000"
            {...register("phone")}
            className={errors.phone ? inputError : ""}
          />
          <FieldError message={errors.phone?.message} />
        </div>
        <div className="space-y-2">
          <Label htmlFor={`${idPrefix}-email`} className={errors.email ? "text-red-600" : ""}>
            Email <span className="text-red-500">*</span>
          </Label>
          <Input
            id={`${idPrefix}-email`}
            type="email"
            autoComplete="email"
            maxLength={JOB_FIELD_MAX.email}
            placeholder="ejemplo@gmail.com"
            {...register("email")}
            className={errors.email ? inputError : ""}
          />
          <FieldError message={errors.email?.message} />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor={`${idPrefix}-municipality`} className={errors.municipality ? "text-red-600" : ""}>
          ¿Dónde vives? <span className="text-red-500">*</span>
        </Label>
        <Input
          id={`${idPrefix}-municipality`}
          placeholder="Pozoblanco"
          autoComplete="address-level2"
          maxLength={JOB_FIELD_MAX.municipality}
          {...register("municipality")}
          className={errors.municipality ? inputError : ""}
        />
        <FieldError message={errors.municipality?.message} />
      </div>

      {experienced && (
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor={`${idPrefix}-position`} className={errors.position ? "text-red-600" : ""}>
              Puesto <span className="text-red-500">*</span>
            </Label>
            <select
              id={`${idPrefix}-position`}
              defaultValue=""
              {...register("position")}
              className={`${selectBase} ${errors.position ? inputError : ""}`}
            >
              <option value="" disabled>
                Selecciona…
              </option>
              {JOB_POSITIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            <FieldError message={errors.position?.message} />
            {watch("position") === OTHER_JOB_POSITION && (
              <>
                <Input
                  id={`${idPrefix}-otherPosition`}
                  aria-label="Escribe tu puesto"
                  placeholder="Escribe tu puesto (p. ej. encofrador)"
                  maxLength={JOB_FIELD_MAX.otherPosition}
                  // Al cambiar a otro puesto se borra lo escrito y no se envía
                  {...register("otherPosition", { shouldUnregister: true })}
                  className={errors.otherPosition ? inputError : ""}
                />
                <FieldError message={errors.otherPosition?.message} />
              </>
            )}
          </div>
          <div className="space-y-2">
            <Label
              htmlFor={`${idPrefix}-experienceYears`}
              className={errors.experienceYears ? "text-red-600" : ""}
            >
              Años de experiencia <span className="text-red-500">*</span>
            </Label>
            <select
              id={`${idPrefix}-experienceYears`}
              defaultValue=""
              {...register("experienceYears")}
              className={`${selectBase} ${errors.experienceYears ? inputError : ""}`}
            >
              <option value="" disabled>
                Selecciona…
              </option>
              {JOB_EXPERIENCE_YEARS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            <FieldError message={errors.experienceYears?.message} />
          </div>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label
            htmlFor={`${idPrefix}-drivingLicense`}
            className={errors.drivingLicense ? "text-red-600" : ""}
          >
            Carné de conducir <span className="text-red-500">*</span>
          </Label>
          <select
            id={`${idPrefix}-drivingLicense`}
            defaultValue=""
            {...register("drivingLicense")}
            className={`${selectBase} ${errors.drivingLicense ? inputError : ""}`}
          >
            <option value="" disabled>
              Selecciona…
            </option>
            {DRIVING_LICENSE_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <FieldError message={errors.drivingLicense?.message} />
        </div>
        <div className="space-y-2">
          <Label htmlFor={`${idPrefix}-availability`} className={errors.availability ? "text-red-600" : ""}>
            Disponibilidad <span className="text-red-500">*</span>
          </Label>
          <select
            id={`${idPrefix}-availability`}
            defaultValue=""
            {...register("availability")}
            className={`${selectBase} ${errors.availability ? inputError : ""}`}
          >
            <option value="" disabled>
              Selecciona…
            </option>
            {JOB_AVAILABILITY.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <FieldError message={errors.availability?.message} />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor={`${idPrefix}-about`} className={errors.about ? "text-red-600" : ""}>
          {experienced ? "Cuéntanos tu experiencia" : "Cuéntanos sobre ti"}{" "}
          <span className="text-red-500">*</span>
        </Label>
        <Textarea
          id={`${idPrefix}-about`}
          rows={4}
          placeholder={
            experienced
              ? "Dónde has trabajado, qué tipo de obras has hecho (reformas, fachadas, piedra, tejados…)"
              : "Por qué te interesa el oficio, si has hecho algún curso o trabajado en algo parecido…"
          }
          maxLength={JOB_FIELD_MAX.about}
          {...register("about")}
          className={errors.about ? inputError : ""}
        />
        <div className="flex justify-between gap-4">
          <FieldError message={errors.about?.message} />
          <p className="ml-auto text-xs text-neutral-500 shrink-0">
            {(watch("about") || "").length}/{JOB_FIELD_MAX.about}
          </p>
        </div>
      </div>

      {/* CV opcional: PDF, Word o imagen hasta 10 MB */}
      <div className="space-y-2">
        <Label htmlFor={`${idPrefix}-cv`}>Currículum (opcional)</Label>
        {cv ? (
          <div className="flex items-center justify-between p-3 bg-white border border-neutral-200 rounded-md">
            <div className="flex items-center space-x-3 overflow-hidden">
              <FileText className="w-5 h-5 text-primary shrink-0" />
              <div className="truncate">
                <p className="text-sm font-medium text-neutral-700 truncate">{cv.name}</p>
                <p className="text-xs text-neutral-500">{formatFileSize(cv.size)}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setCv(null)}
              className="p-1 text-neutral-500 hover:text-red-600"
              aria-label="Quitar el currículum"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <label
            htmlFor={`${idPrefix}-cv`}
            className={`flex flex-col items-center justify-center w-full py-5 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${
              cvError ? "border-red-500 bg-red-50" : "bg-neutral-50 hover:bg-neutral-100 border-neutral-300"
            }`}
          >
            <Upload className={`w-7 h-7 mb-2 ${cvError ? "text-red-500" : "text-neutral-500"}`} />
            <span className="text-sm text-neutral-600">
              <span className="font-semibold">Haz clic para subir tu CV</span>
            </span>
            <span className="text-xs text-neutral-400">PDF, Word o foto (máx. 10 MB)</span>
            <input
              id={`${idPrefix}-cv`}
              type="file"
              accept={CV_ACCEPT_ATTRIBUTE}
              className="sr-only"
              onChange={(e) => {
                handleCvChange(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </label>
        )}
        <FieldError message={cvError ?? undefined} />
      </div>

      {submitError && (
        <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-md p-3">{submitError}</p>
      )}

      <p className="text-xs text-neutral-800/60">
        Al enviar tu candidatura aceptas nuestra{" "}
        <a href="/privacidad" className="text-primary hover:underline">
          política de privacidad
        </a>
        . Solo usaremos tus datos para valorar tu candidatura.
      </p>

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? (
          <span className="flex items-center gap-2">
            <LoadingSpinner size="sm" className="text-white" /> Enviando…
          </span>
        ) : (
          "Enviar candidatura"
        )}
      </Button>
    </form>
  );
}
