# Sistema de Gestión de Infracciones de Tránsito Municipal — Frontend

Aplicación web SPA para la operación integral del Sistema de Infracciones de Tránsito Municipal (**Programación III — INSPT UTN 2026**).

## Lenguajes y Tecnologías Utilizadas

* **Lenguajes:** TypeScript, HTML5 y CSS3
* **Librería UI y Enrutamiento:** React 19, Vite, React Router DOM v7 y Material UI (MUI v7)
* **Cliente HTTP y Utilidades:** Axios, `jsPDF`, `JsBarcode`, `html2pdf.js`, `qrcode.react` y `xlsx` (SheetJS)
* **Testing:** Vitest, React Testing Library y `jsdom`

## Requisitos Previos

* **Node.js** v18.0 o superior (incluye `npm`).
* Tener el servidor **Backend (`infracciones-backend`)** ejecutándose en `http://localhost:4000`.

## Instalación y Puesta en Marcha

1. Ingresar a la carpeta del frontend e instalar las dependencias:

   ```bash
   cd FrontEnd_TpInfracciones
   npm install
   ```

2. **Variables de entorno:** El repositorio incluye el archivo `.env` ya configurado (`VITE_API_URL=http://localhost:4000`), por lo que no es necesario crearlo manualmente.

3. Iniciar la aplicación web en modo desarrollo:

   ```bash
   npm run dev
   ```

   La interfaz quedará disponible en `http://localhost:5173`.

## Comandos Disponibles

* `npm run dev` — Inicia la aplicación web en modo desarrollo (`http://localhost:5173`).
* `npm test` — Ejecuta la suite de tests de componentes con Vitest y React Testing Library.
* `npm run test:coverage` — Ejecuta los tests y genera el reporte de cobertura.
* `npm run build` — Compila y valida los tipos de TypeScript para producción.

## Credenciales Iniciales de Acceso

Iniciar sesión en la pantalla de login con cualquiera de los perfiles generados automáticamente por el seeder del backend:

| Perfil / Rol | Email | Contraseña |
| :--- | :--- | :--- |
| **Admin del Sistema** | `admin@infracciones.gob.ar` | `Admin123!` |
| **Administrativo** | `operador@infracciones.gob.ar` | `Admin123!` |
| **Inspector** | `inspector@infracciones.gob.ar` | `Admin123!` |

### Datos de Prueba Precargados

* **Patentes disponibles:** `AA123BB`, `AF456CD` y `AE789FG`.
* **Titulares registrados:** DNI `30111222` (Carlos Pérez), DNI `27333444` (María Gómez) y CUIT `30-71234567-9` (Logística Sur S.A.).