import html2pdf from 'html2pdf.js';
import { jsPDF } from 'jspdf';
import JsBarcode from 'jsbarcode';
import type { IInfraccionPopulada } from '../types';
import { formatearFechaHora, formatearMoneda } from './formatters';

// 1. Exportar capturando un elemento del DOM (usado en ActaDetalleCard y ActaConfirmacionCard)
export const descargarBoletaPdf = async (
  elemento: HTMLElement,
  nombreArchivo: string
) => {
  const opciones = {
    margin: 10,
    filename: `${nombreArchivo}.pdf`,
    image: { type: 'jpeg' as const, quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true },
    jsPDF: {
      unit: 'mm' as const,
      format: 'a4' as const,
      orientation: 'portrait' as const,
    },
  };

  await html2pdf().set(opciones).from(elemento).save();
};

// 2. Exportar directamente desde los datos del acta (usado en InfraccionesTabla)
export const descargarBoletaDesdeDatosPdf = (acta: IInfraccionPopulada) => {
  const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });

  doc.setDrawColor(180);
  doc.rect(14, 14, 182, 130);

  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text('MUNICIPALIDAD — DIRECCIÓN DE TRÁNSITO Y SEGURIDAD VIAL', 20, 24);

  doc.setFontSize(16);
  doc.setTextColor(20);
  doc.setFont('helvetica', 'bold');
  doc.text(`ACTA DE COMPROBACIÓN: ${acta.numeroActa}`, 20, 33);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Estado: ${acta.estado.toUpperCase()}`, 155, 33);

  doc.line(20, 38, 190, 38);

  const vehiculoTexto = acta.vehiculo
    ? `${acta.vehiculo.patente} — ${acta.vehiculo.marca} ${acta.vehiculo.modelo}`
    : 'No disponible';

  const inspectorTexto = acta.inspector
    ? `${acta.inspector.nombre} (${acta.inspector.email})`
    : 'No registrado';

  doc.setFontSize(11);
  doc.text(`Vehículo Infractor: ${vehiculoTexto}`, 20, 48);
  doc.text(`Fecha y Hora: ${formatearFechaHora(acta.fechaHora)}`, 20, 56);
  doc.text(`Falta Constatada: ${acta.tipoFalta}`, 20, 64);
  doc.text(`Lugar / Intersección: ${acta.lugar}`, 20, 72);
  doc.text(`Inspector Actuante: ${inspectorTexto}`, 20, 80);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text(`IMPORTE DETERMINADO: ${formatearMoneda(acta.monto)}`, 20, 92);

  // Generar código de barras óptico en un canvas temporal
  const canvas = document.createElement('canvas');
  JsBarcode(canvas, acta.codigoBarras, {
    format: 'CODE128',
    width: 2,
    height: 50,
    displayValue: true,
    fontSize: 14,
    margin: 4,
  });

  doc.addImage(canvas.toDataURL('image/png'), 'PNG', 20, 100, 110, 26);
  doc.save(`${acta.numeroActa}.pdf`);
};