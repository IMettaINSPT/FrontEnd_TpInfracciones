import { useEffect, useMemo, useState, type ChangeEvent } from 'react';

/**
 * Hook genérico para paginar arreglos en memoria junto con <TablePagination /> de Material UI.
 *
 * Uso dentro del componente de tabla:
 * const { itemsPaginados, paginacionProps } = usePaginacion(registros, 10);
 */
export function usePaginacion<T>(items: T[], filasIniciales = 10) {
  // Índice de la página actual (Material UI trabaja en base 0: 0 = primera página)
  const [page, setPage] = useState(0);

  // Cantidad de registros visibles por página (por defecto 10)
  const [rowsPerPage, setRowsPerPage] = useState(filasIniciales);

  // Si cambia la lista recibida (por ejemplo, al aplicar un filtro de búsqueda),
  // vuelve automáticamente a la página 0 para no quedar en una página vacía
  useEffect(() => {
    setPage(0);
  }, [items]);

  // Recorta únicamente el tramo de elementos que corresponde mostrar en la página actual
  const itemsPaginados = useMemo(() => {
    const inicio = page * rowsPerPage;
    return items.slice(inicio, inicio + rowsPerPage);
  }, [items, page, rowsPerPage]);

  // Manejador que dispara <TablePagination /> al presionar "siguiente" o "anterior"
  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  // Manejador que dispara <TablePagination /> al cambiar el selector de filas por página;
  // actualiza la cantidad y reinicia a la primera página
  const handleChangeRowsPerPage = (event: ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  return {
    page,
    rowsPerPage,
    itemsPaginados,
    handleChangePage,
    handleChangeRowsPerPage,

    // Objeto listo para propagar con {...paginacionProps} en <TablePagination />
    paginacionProps: {
      component: 'div' as const, // Renderiza un <div> en lugar de un <td> fuera de <table>
      count: items.length, // Total de registros disponibles antes de paginar
      page, // Página activa actual
      onPageChange: handleChangePage, // Callback de cambio de página
      rowsPerPage, // Cantidad de filas por página seleccionada
      onRowsPerPageChange: handleChangeRowsPerPage, // Callback al cambiar filas por página
      rowsPerPageOptions: [5, 10, 25, 50], // Opciones del desplegable de tamaño de página
      labelRowsPerPage: 'Filas por página:', // Etiqueta en español del selector
      // Formatea el indicador de rango visible (ej: "1–10 de 45")
      labelDisplayedRows: ({ from, to, count }: { from: number; to: number; count: number }) => `${from}–${to} de ${count !== -1 ? count : `más de ${to}`}`,
    },
  };
}
