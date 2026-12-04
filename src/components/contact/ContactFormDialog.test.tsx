import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { cleanContact, ContactFormDialog, EMPTY_CONTACT } from './ContactFormDialog';

vi.mock('@/hooks/usePipeline', () => ({
  useCompanies: () => ({ data: [{ id: 'c1', name: 'Acme' }, { id: 'c2', name: 'Beta' }] }),
}));

describe('ContactFormDialog', () => {
  it('maakt lege velden null en trimt de naam', () => {
    expect(cleanContact({ name: '  Piet ', title: ' ', email: 'p@x.nl ', phone: '', company_id: 'c1' }))
      .toEqual({ name: 'Piet', title: null, email: 'p@x.nl', phone: null, company_id: 'c1' });
  });

  it('vult de beginwaarden in, laat bedrijf kiezen en geeft de velden terug', () => {
    const onSubmit = vi.fn();
    render(<ContactFormDialog open onOpenChange={() => {}} title="Contact bewerken" submitLabel="Opslaan" pending={false}
      initial={{ ...EMPTY_CONTACT, name: 'Piet', company_id: 'c1' }} onSubmit={onSubmit} />);
    expect(screen.getByLabelText('Naam')).toHaveValue('Piet');
    expect(screen.getByLabelText('Bedrijf')).toHaveValue('c1');
    fireEvent.change(screen.getByLabelText('Functie'), { target: { value: 'Directeur' } });
    fireEvent.change(screen.getByLabelText('Bedrijf'), { target: { value: 'c2' } });
    fireEvent.click(screen.getByRole('button', { name: 'Opslaan' }));
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ name: 'Piet', title: 'Directeur', company_id: 'c2' }));
  });

  it('weigert zonder naam', () => {
    const onSubmit = vi.fn();
    render(<ContactFormDialog open onOpenChange={() => {}} title="Nieuw contact" submitLabel="Aanmaken" pending={false}
      initial={EMPTY_CONTACT} onSubmit={onSubmit} />);
    expect(screen.getByRole('button', { name: 'Aanmaken' })).toBeDisabled();
    fireEvent.change(screen.getByLabelText('Bedrijf'), { target: { value: '__geen__' } });
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
