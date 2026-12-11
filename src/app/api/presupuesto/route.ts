import { NextResponse } from "next/server";
import { budgetFormSchema } from "@/lib/validations";
// import prisma from "@/lib/prisma";
import { appendToSheet } from "@/lib/google-sheets";
import { z } from "zod";
import { uploadImageToCloudinary } from "@/lib/cloudinary";
import { sendBudgetConfirmation, sendBudgetNotification } from "@/lib/email";
export async function POST(request: Request) {
  try {
    const formData = await request.formData();

    // Extraer y validar campos de texto
    const rawData = {
      serviceType: formData.get("serviceType"),
      description: formData.get("description"),
      name: formData.get("name"),
      email: formData.get("email"),
      phone: formData.get("phone"),
      municipality: formData.get("municipality"),
      // Añadir || undefined a los campos opcionales
      preferredDate: formData.get("preferredDate") || undefined,
    };

    const validatedData = budgetFormSchema.parse(rawData);

    // 2. Generar un ID único para la solicitud
    const requestId = crypto.randomUUID();

    /* 
    // Mantenemos el código de Prisma comentado por si se retoma el servicio en el futuro
    const newRequest = await prisma.budgetRequest.create({
      data: {
        serviceType: validatedData.serviceType,
        description: validatedData.description,
        name: validatedData.name,
        email: validatedData.email,
        phone: validatedData.phone,
        address: validatedData.address || null,
        preferredDate: validatedData.preferredDate || null,
        fileUrls: [], // Se actualizará luego
        status: "PENDIENTE",
      },
    });
    */

    // 3. Procesar archivos y subirlos a Cloudinary en subcarpeta
    const files = formData.getAll("files") as File[];
    const uploadedFilePaths: string[] = [];
    const MAX_FILE_SIZE = 60 * 1024 * 1024; // Límite individual de 60MB
    const MAX_REQUEST_STORAGE = 300 * 1024 * 1024; // Límite de 300MB por petición
    let uploadWarning: string | null = null;

    if (files.length > 0 && files[0].name !== "undefined") {
      if (!process.env.CLOUDINARY_CLOUD_NAME && !process.env.CLOUDINARY_URL) {
        console.error("Cloudinary no está configurado.");
        uploadWarning = "No hemos podido guardar los archivos adjuntos debido a un error de configuración. Por favor, envíelos por email.";
      } else {
        const incomingSize = files.reduce((acc, file) => acc + file.size, 0);

        if (incomingSize > MAX_REQUEST_STORAGE) {
          uploadWarning = "El tamaño total de los archivos supera los 300MB permitidos. Por favor, envíelos por email o use archivos más pequeños.";
        } else {
          for (const file of files) {
            if (file.size === 0) continue;
            
            if (file.size > MAX_FILE_SIZE) {
              return NextResponse.json(
                { error: `El archivo ${file.name} supera el límite individual de 60MB` },
                { status: 400 }
              );
            }

            try {
              // Subir a carpeta especifica con el ID del presupuesto
              const folderName = `presupuestos/${requestId}`;
              const cloudinaryUrl = await uploadImageToCloudinary(file, folderName);
              uploadedFilePaths.push(cloudinaryUrl);
            } catch (err) {
              console.error(`Error subiendo ${file.name} a Cloudinary:`, err);
              uploadWarning = "Hubo un problema guardando uno o más archivos. Puede que algunos no se hayan adjuntado correctamente.";
            }
          }
        }
      }
    }

    /*
    // Actualizar registro con las URLs si se subieron archivos
    if (uploadedFilePaths.length > 0) {
      await prisma.budgetRequest.update({
        where: { id: requestId }, // Antes era newRequest.id
        data: { fileUrls: uploadedFilePaths }
      });
    }
    */

    // 4. Guardar en Google Sheets
    // Fecha en hora de Madrid con formato "AAAA-MM-DD HH:mm:ss": con RAW se guarda como texto,
    // y este formato es legible y se ordena correctamente
    const requestDate = new Intl.DateTimeFormat("sv-SE", {
      timeZone: "Europe/Madrid",
      dateStyle: "short",
      timeStyle: "medium",
    }).format(new Date());

    const sheetData = [
      requestId,
      validatedData.serviceType,
      validatedData.name,
      validatedData.email,
      validatedData.phone,
      validatedData.municipality,
      validatedData.description,
      uploadedFilePaths.join(", "),
      validatedData.preferredDate || "N/A",
      requestDate, // Fecha de la solicitud
    ];

    await appendToSheet(sheetData);

    // 5. Emails: aviso al negocio y confirmación al cliente, en paralelo.
    // Si alguno falla, la solicitud ya está guardada en Sheets, así que no se
    // devuelve error al cliente: solo se registra en el log
    const emailData = {
      requestId,
      serviceType: validatedData.serviceType,
      name: validatedData.name,
      email: validatedData.email,
      phone: validatedData.phone,
      municipality: validatedData.municipality,
      description: validatedData.description,
      preferredDate: validatedData.preferredDate,
      fileUrls: uploadedFilePaths,
      requestDate,
    };

    const [notificationResult, confirmationResult] = await Promise.allSettled([
      sendBudgetNotification(emailData),
      sendBudgetConfirmation(emailData),
    ]);

    if (notificationResult.status === "rejected") {
      console.error("Error enviando el email de aviso:", notificationResult.reason);
    }
    if (confirmationResult.status === "rejected") {
      console.error("Error enviando el email de confirmación al cliente:", confirmationResult.reason);
    }

    return NextResponse.json(
      { 
        message: "Presupuesto recibido y procesado correctamente", 
        id: requestId,
        warning: uploadWarning // Se envía al frontend
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Error en el endpoint POST /api/presupuesto:", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Datos de entrada inválidos", details: error.issues }, { status: 400 });
    }
    return NextResponse.json({ error: "Error interno del servidor al procesar la solicitud" }, { status: 500 });
  }
}
