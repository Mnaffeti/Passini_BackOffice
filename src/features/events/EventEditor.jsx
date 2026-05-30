import { useState } from 'react';
import Modal from '../../components/ui/Modal';
import { Button, IconButton, Field, TextInput, Select } from '../../components/ui';
import Icon from '../../components/icons/Icon';
import DATA from '../../data/seed';

export default function EventEditor({ event, onClose, onSave, toast }) {
  const isNew = !event.id;
  const [form, setForm] = useState({
    title:       event.title       || '',
    category:    event.category    || 'SPORT',
    subCategory: event.subCategory || '',
    venueName:   event.venueName   || '',
    city:        event.city        || 'Tunis',
    startsAt:    event.startsAt    ? event.startsAt.slice(0, 16) : '',
    description: event.description || '',
    ticketTypes: event.ticketTypes
      ? event.ticketTypes.map((t) => ({ ...t }))
      : [{ id: 't' + Date.now(), name: '', priceTnd: '', totalSeats: '', maxPerOrder: 4, soldSeats: 0 }],
  });

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  function setTT(idx, k, v) {
    setForm((f) => ({ ...f, ticketTypes: f.ticketTypes.map((t, i) => (i === idx ? { ...t, [k]: v } : t)) }));
  }
  function addTT() {
    setForm((f) => ({ ...f, ticketTypes: [...f.ticketTypes, { id: 't' + Date.now(), name: '', priceTnd: '', totalSeats: '', maxPerOrder: 4, soldSeats: 0 }] }));
  }
  function rmTT(idx) {
    setForm((f) => ({ ...f, ticketTypes: f.ticketTypes.filter((_, i) => i !== idx) }));
  }

  const valid = form.title && form.venueName && form.ticketTypes.every((t) => t.name && t.priceTnd && t.totalSeats);
  const capacity = form.ticketTypes.reduce((s, t) => s + Number(t.totalSeats || 0), 0);

  return (
    <Modal open onClose={onClose} width={680}
      title={isNew ? 'Créer un événement' : "Modifier l'événement"}
      subtitle={isNew ? "L'événement sera enregistré en brouillon avant publication." : event.title}
      footer={<>
        <Button variant="ghost" onClick={onClose}>Annuler</Button>
        <Button variant="primary" disabled={!valid}
          onClick={() => onSave({ ...event, ...form, startsAt: form.startsAt ? new Date(form.startsAt).toISOString() : event.startsAt })}>
          {isNew ? 'Créer le brouillon' : 'Enregistrer'}
        </Button>
      </>}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <Field label="Titre de l'événement" required>
          <TextInput value={form.title} onChange={(v) => set('title', v)} placeholder="Ex. Espérance ST — Étoile du Sahel" />
        </Field>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          <Field label="Catégorie" required>
            <Select value={form.category} onChange={(v) => set('category', v)}>
              <option value="SPORT">Sport</option>
              <option value="CULTURE">Culture</option>
            </Select>
          </Field>
          <Field label="Sous-catégorie">
            <TextInput value={form.subCategory} onChange={(v) => set('subCategory', v)} placeholder="Football · Ligue 1" />
          </Field>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 14 }}>
          <Field label="Lieu" required>
            <TextInput value={form.venueName} onChange={(v) => set('venueName', v)} placeholder="Stade Hammadi Agrebi" />
          </Field>
          <Field label="Ville" required>
            <Select value={form.city} onChange={(v) => set('city', v)}>
              {DATA.CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </Select>
          </Field>
        </div>
        <Field label="Date & heure de début" required>
          <TextInput type="datetime-local" value={form.startsAt} onChange={(v) => set('startsAt', v)} />
        </Field>

        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <span className="title-sm">Catégories de billets <span style={{ color: 'var(--accent)' }}>*</span></span>
            <span className="caption">Capacité totale : <strong className="tnum" style={{ color: 'var(--ink)' }}>{capacity.toLocaleString('fr-FR')}</strong> places</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 110px 110px 84px 34px', gap: 10, padding: '0 4px' }}>
              <span className="micro">Nom</span>
              <span className="micro">Prix (DT)</span>
              <span className="micro">Places</span>
              <span className="micro">Max/cmd</span>
              <span />
            </div>
            {form.ticketTypes.map((t, i) => (
              <div key={t.id} style={{ display: 'grid', gridTemplateColumns: '1fr 110px 110px 84px 34px', gap: 10, alignItems: 'center' }}>
                <TextInput value={t.name}       onChange={(v) => setTT(i, 'name', v)}       placeholder="VIP, Tribune…" />
                <TextInput value={t.priceTnd}   onChange={(v) => setTT(i, 'priceTnd',   v.replace(/[^0-9.]/g, ''))} placeholder="0.000" mono />
                <TextInput value={t.totalSeats} onChange={(v) => setTT(i, 'totalSeats', v.replace(/[^0-9]/g,   ''))} placeholder="0"     mono />
                <TextInput value={t.maxPerOrder}onChange={(v) => setTT(i, 'maxPerOrder',v.replace(/[^0-9]/g,   ''))} mono />
                <IconButton name="trash" size={34} danger title="Supprimer"
                  onClick={() => form.ticketTypes.length > 1 ? rmTT(i) : toast('Au moins une catégorie requise', 'warn')} />
              </div>
            ))}
          </div>
          <button onClick={addTT} style={{ marginTop: 12, display: 'inline-flex', alignItems: 'center', gap: 7, background: 'none',
            border: '1px dashed var(--border-strong)', borderRadius: 'var(--r-sm)', padding: '9px 14px', color: 'var(--ink)',
            fontSize: 13.5, fontWeight: 600, width: '100%', justifyContent: 'center' }}>
            <Icon name="plus" size={16} /> Ajouter une catégorie de billet
          </button>
        </div>
      </div>
    </Modal>
  );
}
