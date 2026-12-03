import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useCompanies } from '@/hooks/usePipeline';

export interface ContactFields {
  name: string;
  title: string;
  email: string;
  phone: string;
  company_id: string | null;
}

export const EMPTY_CONTACT: ContactFields = { name: '', title: '', email: '', phone: '', company_id: null };

/** Lege velden worden null; naam getrimd. */
export function cleanContact(f: ContactFields) {
  const opt = (v: string) => (v.trim() === '' ? null : v.trim());
  return { name: f.name.trim(), title: opt(f.title), email: opt(f.email), phone: opt(f.phone), company_id: f.company_id };
}

const NONE = '__geen__';

/**
 * Eén formulier voor een nieuw en een bestaand contact (MND-1056): ook achteraf een
 * contact bij een bedrijf aanmaken, en een ingevoerd contact nog wijzigen.
 */
export function ContactFormDialog({
  open,
  onOpenChange,
  title,
  initial,
  submitLabel,
  pending,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  initial: ContactFields;
  submitLabel: string;
  pending: boolean;
  onSubmit: (fields: ContactFields) => void;
}) {
  const [form, setForm] = useState<ContactFields>(initial);
  const { data: companies = [] } = useCompanies();

  // Elke keer dat het venster opent: beginnen bij de beginwaarden.
  useEffect(() => {
    if (open) setForm(initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const set = (k: keyof ContactFields, v: string | null) => setForm((p) => ({ ...p, [k]: v }));
  const valid = form.name.trim() !== '';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <form
          className="flex flex-col gap-3 py-1"
          onSubmit={(e) => {
            e.preventDefault();
            if (valid && !pending) onSubmit(form);
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="contact-name">Naam</Label>
            <Input id="contact-name" value={form.name} onChange={(e) => set('name', e.target.value)} autoFocus required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="contact-title">Functie</Label>
            <Input id="contact-title" value={form.title} onChange={(e) => set('title', e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="contact-email">E-mail</Label>
            <Input id="contact-email" type="email" value={form.email} onChange={(e) => set('email', e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="contact-phone">Telefoon</Label>
            <Input id="contact-phone" type="tel" value={form.phone} onChange={(e) => set('phone', e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="contact-company">Bedrijf</Label>
            <select
              id="contact-company"
              value={form.company_id ?? NONE}
              onChange={(e) => set('company_id', e.target.value === NONE ? null : e.target.value)}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value={NONE}>Geen bedrijf</option>
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <DialogFooter className="pt-1">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Annuleren
            </Button>
            <Button type="submit" disabled={!valid || pending}>
              {pending ? 'Bezig…' : submitLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
