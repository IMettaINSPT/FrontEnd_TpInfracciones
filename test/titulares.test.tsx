import '@testing-library/jest-dom/vitest';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { TitularModal } from '../src/components/titulares/TitularModal';

describe('Componente TitularModal (Alta y Edición)', () => {
  it('permite registrar una Persona Física y envía los datos limpios en onSubmit', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    render(
      <TitularModal
        open={true}
        loading={false}
        error={null}
        onClose={vi.fn()}
        onSubmit={onSubmit}
      />
    );

    const dialog = screen.getByRole('dialog');
    const textInputs = Array.from(dialog.querySelectorAll('input')).filter(
      (el) => el.type !== 'checkbox'
    );

    // Completar todos los campos requeridos visibles en el formulario
    fireEvent.change(screen.getByLabelText(/Nombre \*/i), { target: { value: 'Carlos' } });
    fireEvent.change(screen.getByLabelText(/Apellido \*/i), { target: { value: 'Ruiz' } });
    fireEvent.change(screen.getByLabelText(/DNI \*/i), { target: { value: '28111222' } });
    fireEvent.change(screen.getByLabelText(/Email \*/i), { target: { value: 'carlos@mail.com' } });

    const campoDireccion = textInputs.find((inp) => inp.required && !inp.value);
    if (campoDireccion) {
      fireEvent.change(campoDireccion, { target: { value: 'Av. Mayo 120' } });
    }

    const form = dialog.querySelector('form')!;
    fireEvent.submit(form);

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          esPersonaJuridica: false,
          nombre: 'Carlos',
          apellido: 'Ruiz',
          dni: '28111222',
          email: 'carlos@mail.com',
        })
      );
    });
  });

  it('permite editar una Persona Jurídica existente y guardar cambios', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    render(
      <TitularModal
        open={true}
        titularEditar={{
          _id: 't1',
          esPersonaJuridica: true,
          nombre: 'Transporte Sur S.A.',
          cuit: '30-71234567-8',
          domicilio: 'Ruta 2 Km 40',
          email: 'contacto@sur.com',
        }}
        loading={false}
        error={null}
        onClose={vi.fn()}
        onSubmit={onSubmit}
      />
    );

    expect(screen.getByDisplayValue('Transporte Sur S.A.')).toBeInTheDocument();
    expect(screen.getByDisplayValue('30-71234567-8')).toBeInTheDocument();

    const campoDomicilio = screen.getByDisplayValue('Ruta 2 Km 40');
    fireEvent.change(campoDomicilio, { target: { value: 'Ruta 2 Km 45' } });

    const form = screen.getByRole('dialog').querySelector('form')!;
    fireEvent.submit(form);

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          esPersonaJuridica: true,
          nombre: 'Transporte Sur S.A.',
          cuit: '30-71234567-8',
          domicilio: 'Ruta 2 Km 45',
        })
      );
    });
  });
});