import { NextResponse } from "next/server";
import { z } from "zod";
import {
  CV_MAX_FILE_SIZE,
  JOB_PROFILE_LABELS,
  getFileExtension,
  getPositionLabel,
  isAcceptedCvFile,
  jobApplicationSchema,
} from "@/lib/validations";
import { appendToSheet } from "@/lib/google-sheets";
import { uploadImageToCloudinary } from "@/lib/cloudinary";
import { sendJobApplicationConfirmation, sendJobApplicationNotification } from "@/lib/email";

// Pestaña de la hoja de cálculo (la misma que la de presupuestos) donde se guardan las candidaturas
const SHEET_NAME = "Candidaturas";
// Carpeta de Cloudinary, separada de la de presupuestos
const CLOUDINARY_FOLDER = "candidaturas";
// Formatos que Cloudinary guarda como "raw" (no son imagen ni PDF)
const RAW_EXTENSIONS = ["doc", "docx"];

// POST del formulario de "Trabaja con nosotros" (multipart/form-data)
export async function POST(request: Request) {
  try {
    const formData = await request.formData();

    // Los campos que no existen en un perfil llegan como null: se pasan como undefined
    const field = (name: string) => formData.get(name) ?? undefined;

    const validatedData = jobApplicationSchema.parse({
      profile: field("profile"),
      name: field("name"),
      email: field("email"),
      phone: field("phone"),
      municipality: field("municipality"),
      drivingLicense: field("drivingLicense"),
      availability: field("availability"),
      about: field("about"),
      position: field("position"),
      otherPosition: field("otherPosition"),
      experienceYears: field("experienceYears"),
    });

    const applicationId = crypto.randomUUID();

    // CV (opcional): se comprueba aquí también, no basta con la validación del navegador
    const cv = formData.get("cv");
    let cvUrl = "";
    let uploadWarning: string | null = null;

    if (cv instanceof File && cv.size > 0) {
      if (cv.size > CV_MAX_FILE_SIZE) {
        return NextResponse.json({ error: "El CV supera el límite de 10 MB" }, { status: 400 });
      }
      if (!isAcceptedCvFile(cv)) {
        return NextResponse.json(
          { error: "El CV debe ser un PDF, un documento de Word o una imagen (JPG, PNG o WEBP)" },
          { status: 400 }
        );
      }

      if (!process.env.CLOUDINARY_CLOUD_NAME && !process.env.CLOUDINARY_URL) {
        console.error("Cloudinary no está configurado.");
        uploadWarning = "No hemos podido guardar tu CV por un error de configuración. Puedes enviárnoslo por email.";
      } else {
        try {
          const extension = getFileExtension(cv.name);
          // Los Word se guardan como "raw" y necesitan la extensión en el nombre
          const publicId = RAW_EXTENSIONS.includes(extension) ? `cv.${extension}` : "cv";
          cvUrl = await uploadImageToCloudinary(cv, `${CLOUDINARY_FOLDER}/${applicationId}`, { publicId });
        } catch (err) {
          console.error(`Error subiendo el CV ${cv.name} a Cloudinary:`, err);
          uploadWarning = "Hubo un problema guardando tu CV. Puedes enviárnoslo por email.";
        }
      }
    }

    // Fecha en hora de Madrid "AAAA-MM-DD HH:mm:ss" (con RAW se guarda como texto)
    const applicationDate = new Intl.DateTimeFormat("sv-SE", {
      timeZone: "Europe/Madrid",
      dateStyle: "short",
      timeStyle: "medium",
    }).format(new Date());

    const profileLabel = JOB_PROFILE_LABELS[validatedData.profile];
    const position =
      validatedData.profile === "con-experiencia" ? getPositionLabel(validatedData) : undefined;
    const experienceYears =
      validatedData.profile === "con-experiencia" ? validatedData.experienceYears : undefined;

    // Columnas de la pestaña "Candidaturas" (13):
    // A id | B perfil | C nombre | D email | E teléfono | F municipio | G puesto ("Otro: <texto>" si eligió Otro) |
    // H años de experiencia | I carné de conducir | J disponibilidad |
    // K experiencia / sobre ti | L CV | M fecha
    const sheetData = [
      applicationId,
      profileLabel,
      validatedData.name,
      validatedData.email,
      validatedData.phone,
      validatedData.municipality,
      position || "N/A",
      experienceYears || "Sin experiencia",
      validatedData.drivingLicense,
      validatedData.availability,
      validatedData.about,
      cvUrl,
      applicationDate,
    ];

    await appendToSheet(sheetData, SHEET_NAME);

    // Emails en paralelo: si fallan, la candidatura ya está guardada, así que solo se registra
    const emailData = {
      applicationId,
      profileLabel,
      name: validatedData.name,
      email: validatedData.email,
      phone: validatedData.phone,
      municipality: validatedData.municipality,
      position,
      experienceYears,
      drivingLicense: validatedData.drivingLicense,
      availability: validatedData.availability,
      about: validatedData.about,
      cvUrl: cvUrl || undefined,
      applicationDate,
    };

    const [notificationResult, confirmationResult] = await Promise.allSettled([
      sendJobApplicationNotification(emailData),
      sendJobApplicationConfirmation(emailData),
    ]);

    if (notificationResult.status === "rejected") {
      console.error("Error enviando el email de aviso de candidatura:", notificationResult.reason);
    }
    if (confirmationResult.status === "rejected") {
      console.error("Error enviando el email de confirmación al candidato:", confirmationResult.reason);
    }

    return NextResponse.json(
      { message: "Candidatura recibida", id: applicationId, warning: uploadWarning },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error en el endpoint POST /api/candidatura:", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Datos de entrada inválidos", details: error.issues }, { status: 400 });
    }
    return NextResponse.json({ error: "Error interno del servidor al procesar la candidatura" }, { status: 500 });
  }
}
