import { google } from 'googleapis';

async function getSheetsClient() {
  const auth = new google.auth.GoogleAuth({
    credentials: {
      client_email: process.env.GOOGLE_CLIENT_EMAIL,
      // Reemplazamos los saltos de línea escapados para que el formato PEM sea válido
      private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    },
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
  
  return google.sheets({ version: 'v4', auth });
}

// `sheetName`: pestaña de la hoja donde se añade la fila ("Presupuestos" o "Candidaturas")
export async function appendToSheet(data: string[], sheetName: string = 'Presupuestos') {
  try {
    const sheets = await getSheetsClient();
    const spreadsheetId = process.env.GOOGLE_SHEET_ID;

    await sheets.spreadsheets.values.append({
      spreadsheetId,
      // Solo la columna A: Sheets busca la "tabla" dentro de este rango para saber dónde
      // añadir. Con A:J, si las últimas filas tenían una celda vacía (p. ej. sin ficheros),
      // podía tomar como tabla las columnas de después del hueco y escribir la fila desplazada.
      range: `${sheetName}!A:A`,
      // Inserta una fila nueva en lugar de escribir sobre celdas vacías que pueda haber debajo
      insertDataOption: 'INSERT_ROWS',
      // RAW: los valores se guardan como texto literal, sin interpretarlos.
      // Evita la inyección de fórmulas (p. ej. una descripción que empiece por "=")
      // y que Sheets convierta el teléfono "+34..." en número.
      valueInputOption: 'RAW',
      requestBody: {
        values: [data],
      },
    });
  } catch (error) {
    console.error('Error en la integración con Google Sheets:', error);
    throw new Error('No se pudo guardar en Google Sheets');
  }
}