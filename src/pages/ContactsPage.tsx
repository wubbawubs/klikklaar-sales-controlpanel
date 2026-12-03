import { useState } from 'react';
import { Plus, Building2, Mail, Pencil, Phone, Search } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useOrgId } from '@/hooks/useOrgId';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cleanContact, ContactFormDialog, EMPTY_CONTACT, type ContactFields } from '@/components/contact/ContactFormDialog';
import { useCreateContact, useUpdateContact } from '@/hooks/useCompanyHub';
import { toast } from 'sonner';

interface Contact { id: string; name: string; email: string | null; phone: string | null; title: string | null; company_id: string | null; company?: { name: string } | null; created_at: string }

function useContacts() {
  const orgId = useOrgId();
  return useQuery({
    queryKey: ['contacts', orgId],
    enabled: !!orgId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('contacts').select('*, company:companies(name)').eq('org_id', orgId!).order('name');
      if (error) throw error;
      return (data ?? []) as Contact[];
    },
  });
}

export default function ContactsPage() {
  const { data: contacts = [] } = useContacts();
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [bewerk, setBewerk] = useState<Contact | null>(null);
  const create = useCreateContact();
  const update = useUpdateContact();
  const velden = (c: Contact): ContactFields => ({
    name: c.name, title: c.title ?? '', email: c.email ?? '', phone: c.phone ?? '', company_id: c.company_id ?? null,
  });

  const filtered = contacts.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.email?.toLowerCase().includes(search.toLowerCase()) ||
    c.company?.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-semibold tracking-tight">Contacten</h1>
        <Button size="sm" onClick={() => setOpen(true)}><Plus className="h-4 w-4 mr-1.5" />Nieuw contact</Button>
      </div>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Zoeken..." className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="border rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 border-b">
            <tr>{['Naam', 'Bedrijf', 'Functie', 'Email', 'Telefoon'].map(h => (
              <th key={h} className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">{h}</th>
            ))}<th className="w-12 px-2 py-2.5"><span className="sr-only">Acties</span></th></tr>
          </thead>
          <tbody className="divide-y">
            {filtered.map(c => (
              <tr key={c.id} className="hover:bg-muted/30 transition-colors">
                <td className="px-4 py-3 font-medium">{c.name}</td>
                <td className="px-4 py-3 text-muted-foreground">
                  {c.company?.name && <span className="flex items-center gap-1.5"><Building2 className="h-3.5 w-3.5" />{c.company.name}</span>}
                </td>
                <td className="px-4 py-3 text-muted-foreground">{c.title}</td>
                <td className="px-4 py-3 text-muted-foreground">
                  {c.email && <a href={`mailto:${c.email}`} className="flex items-center gap-1.5 hover:text-foreground"><Mail className="h-3.5 w-3.5" />{c.email}</a>}
                </td>
                <td className="px-4 py-3 text-muted-foreground">
                  {c.phone && <a href={`tel:${c.phone}`} className="flex items-center gap-1.5 hover:text-foreground"><Phone className="h-3.5 w-3.5" />{c.phone}</a>}
                </td>
                <td className="px-2 py-3 text-right">
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setBewerk(c)} aria-label={`${c.name} bewerken`}>
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground text-sm">Geen contacten gevonden</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <ContactFormDialog
        open={open}
        onOpenChange={setOpen}
        title="Nieuw contact"
        initial={EMPTY_CONTACT}
        submitLabel="Aanmaken"
        pending={create.isPending}
        onSubmit={(f) => create.mutate(cleanContact(f), { onSuccess: () => { toast.success('Contact aangemaakt'); setOpen(false); } })}
      />
      <ContactFormDialog
        open={bewerk !== null}
        onOpenChange={(o) => { if (!o) setBewerk(null); }}
        title="Contact bewerken"
        initial={bewerk ? velden(bewerk) : EMPTY_CONTACT}
        submitLabel="Opslaan"
        pending={update.isPending}
        onSubmit={(f) => bewerk && update.mutate({ id: bewerk.id, ...cleanContact(f) }, { onSuccess: () => setBewerk(null) })}
      />
    </div>
  );
}
