import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import { CampoDetalle } from '../src/components/common/CampoDetalle';
import { FilaResumenMonto } from '../src/components/common/FilaResumenMonto';
import { KpiCard } from '../src/components/common/KpiCard';
import { EncabezadoPagina } from '../src/components/common/EncabezadoPagina';
import { EstadoCarga } from '../src/components/common/EstadoCarga';
import { formatearFechaHora, formatearNombreTitular, formatearTitularConDoc } from '../src/utils/formatters';

describe('Componentes Comunes y Formatters', () => {
  it('formatearNombreTitular y formatearTitularConDoc distinguen persona física y jurídica', () => {
    const fisica = { esPersonaJuridica: false, nombre: 'Juan', apellido: 'Pérez', dni: '30111222' };
    const juridica = { esPersonaJuridica: true, nombre: 'Logística Sur SA', cuit: '30-71234567-9' };

    expect(formatearNombreTitular(fisica)).toBe('Pérez, Juan');
    expect(formatearTitularConDoc(fisica)).toBe('Pérez, Juan (DNI 30111222)');
    expect(formatearNombreTitular(juridica)).toBe('Logística Sur SA');
    expect(formatearTitularConDoc(juridica)).toBe('Logística Sur SA (CUIT 30-71234567-9)');
    expect(formatearFechaHora('')).toBe('-');
  });

  it('CampoDetalle, FilaResumenMonto y KpiCard renderizan etiqueta, valor y formato moneda', () => {
    render(
      <>
        <CampoDetalle etiqueta="Dominio" valor="AA123BB" />
        <FilaResumenMonto etiqueta="Total Cobrado" monto={45000} esTotal />
        <KpiCard titulo="Actas Labradas" valor={12} subtitulo="En el mes" icono={<DirectionsCarIcon />} />
      </>
    );

    expect(screen.getByText('Dominio')).toBeInTheDocument();
    expect(screen.getByText('AA123BB')).toBeInTheDocument();
    expect(screen.getByText('Total Cobrado')).toBeInTheDocument();
    expect(screen.getByText(/45\.000/)).toBeInTheDocument();
    expect(screen.getByText('Actas Labradas')).toBeInTheDocument();
    expect(screen.getByText('12')).toBeInTheDocument();
  });

  it('EncabezadoPagina y EstadoCarga manejan título, alerta de error y spinner', () => {
    const onLimpiar = vi.fn();
    const { rerender } = render(
      <>
        <EncabezadoPagina titulo="Padrón" subtitulo="Gestión municipal" />
        <EstadoCarga loading={true} error="Fallo de red" onLimpiarError={onLimpiar}>
          <span>Contenido cargado</span>
        </EstadoCarga>
      </>
    );

    expect(screen.getByText('Padrón')).toBeInTheDocument();
    expect(screen.getByText('Fallo de red')).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
    expect(screen.queryByText('Contenido cargado')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /close/i }));
    expect(onLimpiar).toHaveBeenCalledOnce();

    rerender(
      <EstadoCarga loading={false}>
        <span>Contenido cargado</span>
      </EstadoCarga>
    );
    expect(screen.getByText('Contenido cargado')).toBeInTheDocument();
  });
});
