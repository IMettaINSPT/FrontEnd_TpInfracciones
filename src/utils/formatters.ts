export function formatearMoneda(monto: number): string {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    minimumFractionDigits: 2,
  }).format(monto);
}

export function formatearFechaHora(fechaIso: string | Date): string {
  if (!fechaIso) return '-';
  const fecha = typeof fechaIso === 'string' ? new Date(fechaIso) : fechaIso;

  return new Intl.DateTimeFormat('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour12: false,
  }).format(fecha);
}