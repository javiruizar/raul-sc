import { z } from "zod";

const MAX_FILE_SIZE = 60 * 1024 * 1024; // 60MB
const ACCEPTED_FILE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf"
];
const MUNICIPALITY_ERROR = "Selecciona el municipio o escribe uno de al menos 4 letras";

// Esquema de validación para formulario de contacto
export const contactFormSchema = z.object({
  name: z
    .string()
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(100, "El nombre no puede exceder 100 caracteres"),
  email: z
    .string()
    .email("Por favor, introduce un email válido")
    .min(1, "El email es obligatorio"),
  phone: z
    .string()
    .min(9, "El teléfono debe tener al menos 9 dígitos")
    .max(15, "El teléfono no puede exceder 15 dígitos")
    .regex(/^[0-9+\s()-]+$/, "El teléfono solo puede contener números y símbolos válidos"),
  message: z
    .string()
    .min(10, "El mensaje debe tener al menos 10 caracteres")
    .max(1000, "El mensaje no puede exceder 1000 caracteres"),
});

// Esquema de validación para formulario de presupuesto
export const budgetFormSchema = z.object({
  serviceType: z.string().min(1, "Selecciona un tipo de servicio"),
  description: z.string().min(10, "Describe brevemente lo que necesitas"),
  name: z.string().min(2, "Introduce tu nombre completo"),
  email: z.string().email("Email inválido"),
  phone: z.string().min(9, "Teléfono inválido"),
  // Obligatorio: uno de la lista o, con "Otro", uno escrito de al menos 4 letras
  municipality: z
    .string({ error: MUNICIPALITY_ERROR })
    .trim()
    .refine((value) => (value.match(/\p{L}/gu) || []).length >= 4, MUNICIPALITY_ERROR),
  preferredDate: z.string().optional(),
  files: z.any()
    .refine((files: FileList | File[]) => {
      if (!files || files.length === 0) return true;
      return Array.from(files).every((file: File) => file.size <= MAX_FILE_SIZE);
    }, "Uno o más archivos superan el límite de 60MB.")
    .refine((files: FileList | File[]) => {
      if (!files || files.length === 0) return true;
      return Array.from(files).every((file: File) => ACCEPTED_FILE_TYPES.includes(file.type));
    }, "Solo se admiten formatos JPG, PNG, WEBP o PDF.")
    .optional(),
});

export type ContactFormData = z.infer<typeof contactFormSchema>;
export type BudgetFormData = z.infer<typeof budgetFormSchema>;

// ---------------------------------------------------------------------------
// Formulario de "Trabaja con nosotros"
// ---------------------------------------------------------------------------

export const CV_MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
// Extensiones admitidas para el CV: PDF, Word o imagen.
// Se comprueba la extensión además del tipo MIME porque algunos navegadores
// envían los .doc/.docx sin tipo o como "application/octet-stream".
export const CV_ACCEPTED_EXTENSIONS = ["pdf", "doc", "docx", "jpg", "jpeg", "png", "webp"];
export const CV_ACCEPTED_MIME_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/jpeg",
  "image/png",
  "image/webp",
];
export const CV_ACCEPT_ATTRIBUTE = CV_ACCEPTED_EXTENSIONS.map((ext) => `.${ext}`).join(",");

export function getFileExtension(fileName: string): string {
  const dot = fileName.lastIndexOf(".");
  return dot === -1 ? "" : fileName.slice(dot + 1).toLowerCase();
}

export function isAcceptedCvFile(file: { name: string; type: string }): boolean {
  const validExtension = CV_ACCEPTED_EXTENSIONS.includes(getFileExtension(file.name));
  const validType =
    !file.type || file.type === "application/octet-stream" || CV_ACCEPTED_MIME_TYPES.includes(file.type);
  return validExtension && validType;
}

// Opciones de los desplegables. El `value` es lo que se guarda en Sheets y en el email.
export const OTHER_JOB_POSITION = "Otro";
export const JOB_POSITIONS = ["Oficial de 1ª", "Oficial de 2ª", "Peón", OTHER_JOB_POSITION] as const;
export const JOB_EXPERIENCE_YEARS = ["Menos de 2 años", "De 2 a 5 años", "De 5 a 10 años", "Más de 10 años"] as const;
export const JOB_AVAILABILITY = ["Inmediata", "En menos de un mes", "Más adelante"] as const;
export const DRIVING_LICENSE_OPTIONS = ["Sí, con coche propio", "Sí, sin coche propio", "No"] as const;

// Límites de longitud de los campos de texto (también se usan como `maxLength` en el formulario)
export const JOB_FIELD_MAX = {
  name: 100,
  email: 254,
  phone: 20,
  municipality: 80,
  otherPosition: 60,
  about: 2000,
} as const;
export const JOB_ABOUT_MIN = 20;
const JOB_MUNICIPALITY_ERROR = "Escribe tu municipio (al menos 4 letras)";
const countLetters = (value: string) => (value.match(/\p{L}/gu) || []).length;

// Los campos que también tiene el presupuesto (nombre, email, teléfono y municipio)
// llevan sus mismas reglas y mensajes (ver `budgetFormSchema`), más un tope de longitud.
const jobApplicationBase = {
  name: z
    .string()
    .trim()
    .min(2, "Introduce tu nombre completo")
    .max(JOB_FIELD_MAX.name, `El nombre no puede superar ${JOB_FIELD_MAX.name} caracteres`),
  email: z
    .string()
    .trim()
    .email("Email inválido")
    .max(JOB_FIELD_MAX.email, "Email inválido"),
  phone: z
    .string()
    .trim()
    .min(9, "Teléfono inválido")
    .max(JOB_FIELD_MAX.phone, "Teléfono inválido"),
  // Igual que el municipio del presupuesto: al menos 4 letras
  municipality: z
    .string({ error: JOB_MUNICIPALITY_ERROR })
    .trim()
    .refine((value) => countLetters(value) >= 4, JOB_MUNICIPALITY_ERROR)
    .refine(
      (value) => value.length <= JOB_FIELD_MAX.municipality,
      `El municipio no puede superar ${JOB_FIELD_MAX.municipality} caracteres`
    ),
  drivingLicense: z.enum(DRIVING_LICENSE_OPTIONS, { error: "Selecciona una opción" }),
  availability: z.enum(JOB_AVAILABILITY, { error: "Selecciona tu disponibilidad" }),
  // Texto libre: mínimo 20 caracteres y que no sea solo puntos, números o símbolos
  about: z
    .string({ error: `Cuéntanos un poco más (al menos ${JOB_ABOUT_MIN} caracteres)` })
    .trim()
    .min(JOB_ABOUT_MIN, `Cuéntanos un poco más (al menos ${JOB_ABOUT_MIN} caracteres)`)
    .max(JOB_FIELD_MAX.about, `El texto no puede superar ${JOB_FIELD_MAX.about} caracteres`)
    .refine((value) => countLetters(value) >= 10, "Escribe unas palabras sobre ti o tu experiencia"),
};

// Con experiencia: puesto y años de experiencia
export const experiencedApplicationSchema = z.object({
  profile: z.literal("con-experiencia"),
  ...jobApplicationBase,
  position: z.enum(JOB_POSITIONS, { error: "Selecciona tu puesto" }),
  // Solo cuando el puesto es "Otro": el puesto escrito por el candidato
  otherPosition: z
    .string()
    .trim()
    .max(JOB_FIELD_MAX.otherPosition, `El puesto no puede superar ${JOB_FIELD_MAX.otherPosition} caracteres`)
    .optional(),
  experienceYears: z.enum(JOB_EXPERIENCE_YEARS, { error: "Selecciona tus años de experiencia" }),
}).refine(
  (data) => data?.position !== OTHER_JOB_POSITION || countLetters(data?.otherPosition || "") >= 3,
  {
    path: ["otherPosition"],
    message: "Escribe tu puesto (al menos 3 letras)",
    // Se comprueba aunque otros campos tengan errores, para mostrarlo a la vez que los demás
    // (por defecto Zod se salta esta comprobación mientras el resto no sea válido)
    when: () => true,
  }
);

// Puesto tal como se guarda en Sheets y se muestra en el email: con "Otro", el texto escrito
export function getPositionLabel(data: { position: string; otherPosition?: string }): string {
  return data.position === OTHER_JOB_POSITION && data.otherPosition
    ? `Otro: ${data.otherPosition}`
    : data.position;
}

// Sin experiencia: solo los datos comunes
export const beginnerApplicationSchema = z.object({
  profile: z.literal("sin-experiencia"),
  ...jobApplicationBase,
});

// Esquema que usa la API: decide por el campo `profile`
export const jobApplicationSchema = z.discriminatedUnion("profile", [
  experiencedApplicationSchema,
  beginnerApplicationSchema,
]);

export type ExperiencedApplicationData = z.infer<typeof experiencedApplicationSchema>;
export type BeginnerApplicationData = z.infer<typeof beginnerApplicationSchema>;
export type JobApplicationData = z.infer<typeof jobApplicationSchema>;
export type JobProfile = JobApplicationData["profile"];

export const JOB_PROFILE_LABELS: Record<JobProfile, string> = {
  "con-experiencia": "Con experiencia",
  "sin-experiencia": "Sin experiencia",
};
