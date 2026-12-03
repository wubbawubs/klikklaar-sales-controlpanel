import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { DealContacts } from './DealContacts';

const add = vi.fn();
const createMutate = vi.fn();
const updateMutate = vi.fn();
let rows: unknown[] = [];

vi.mock('@/hooks/useFunnels', () => ({ useDealContacts: () => ({ data: rows, isLoading: false }) }));
vi.mock('@/hooks/useDealContacts', () => ({
  useOrgContactOptions: () => ({ data: [{ id: 'k1', name: 'Bestaand Contact', email: null, title: null, company_id: 'c1' }] }),
  useDealContactMutations: () => ({
    add: { mutate: add, isPending: false }, setPrimary: { mutate: vi.fn() }, setRole: { mutate: vi.fn() }, remove: { mutate: vi.fn() },
  }),
}));
vi.mock('@/hooks/useCompanyHub', () => ({
  useCreateContact: () => ({ mutate: createMutate, isPending: false }),
  useUpdateContact: () => ({ mutate: updateMutate, isPending: false }),
}));
vi.mock('@/hooks/usePipeline', () => ({ useCompanies: () => ({ data: [{ id: 'c1', name: 'Acme' }] }) }));

const deal = { id: 'd1', company_id: 'c1' } as never;

// cmdk en Radix verwachten browser-API's die jsdom niet heeft.
globalThis.ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} } as never;
Element.prototype.scrollIntoView ??= () => {};
Element.prototype.hasPointerCapture ??= () => false;

describe('DealContacts (MND-1056)', () => {
  beforeEach(() => { rows = []; add.mockReset(); createMutate.mockReset(); updateMutate.mockReset(); });

  it('maakt vanuit de zoekterm een nieuw contact bij het bedrijf van de deal en koppelt het', async () => {
    createMutate.mockImplementation((_f, o) => o.onSuccess('nieuw-id'));
    render(<DealContacts deal={deal} />);
    fireEvent.click(screen.getByRole('button', { name: /Toevoegen/ }));
    fireEvent.change(screen.getByPlaceholderText('Zoek een contactpersoon…'), { target: { value: 'Jan Nieuw' } });
    fireEvent.click(await screen.findByText('Nieuw contact: Jan Nieuw'));
    expect(await screen.findByLabelText('Naam')).toHaveValue('Jan Nieuw');
    expect(screen.getByLabelText('Bedrijf')).toHaveValue('c1');
    fireEvent.change(screen.getByLabelText('Functie'), { target: { value: 'Inkoper' } });
    fireEvent.click(screen.getByRole('button', { name: 'Aanmaken en koppelen' }));
    expect(createMutate).toHaveBeenCalledWith(
      { name: 'Jan Nieuw', title: 'Inkoper', email: null, phone: null, company_id: 'c1' }, expect.anything());
    expect(add).toHaveBeenCalledWith({ contactId: 'nieuw-id', role: 'Inkoper', isPrimary: true });
  });

  it('laat een gekoppeld contact wijzigen', async () => {
    rows = [{ contact_id: 'k1', role: null, is_primary: true,
      contact: { name: 'Piet', email: 'p@x.nl', phone: null, title: null, company_id: 'c1' } }];
    render(<DealContacts deal={deal} />);
    fireEvent.keyDown(screen.getByRole('button', { name: 'Acties voor Piet' }), { key: 'Enter' });
    fireEvent.click(await screen.findByText('Bewerken'));
    const naam = await screen.findByLabelText('Naam');
    expect(naam).toHaveValue('Piet');
    fireEvent.change(screen.getByLabelText('Telefoon'), { target: { value: '0612345678' } });
    fireEvent.click(screen.getByRole('button', { name: 'Opslaan' }));
    await waitFor(() => expect(updateMutate).toHaveBeenCalledWith(
      { id: 'k1', name: 'Piet', title: null, email: 'p@x.nl', phone: '0612345678', company_id: 'c1' }, expect.anything()));
  });
});
