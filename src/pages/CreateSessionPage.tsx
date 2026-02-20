import { FormEvent, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { dataApi } from '../lib/api';
import { useAuth } from '../providers/AuthProvider';
import type { Venue } from '../types/models';

export const CreateSessionPage = () => {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [venues, setVenues] = useState<Venue[]>([]);
  const [form, setForm] = useState({ sport: 'volleyball', dateTime: '', durationMinutes: 90, venueId: '', capacity: 12, minPlayersRequired: 8, pricePerPlayer: 10, notes: '' });

  useEffect(() => { dataApi.getVenues().then((v) => { setVenues(v); if (v[0]) setForm((f) => ({ ...f, venueId: f.venueId || v[0].id })); }).catch(() => setVenues([])); }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const id = await dataApi.createSession({
      ...form,
      sport: form.sport as any,
      organizerId: user!.uid,
      city: profile?.city ?? 'Unknown'
    });
    navigate(`/app/sessions/${id}`);
  };

  return (
    <form className="card space-y-3" onSubmit={submit}>
      <h1 className="text-xl font-semibold">Create session</h1>
      <select className="input" value={form.sport} onChange={(e) => setForm({ ...form, sport: e.target.value })}><option>volleyball</option><option>football</option><option>badminton</option><option>squash</option></select>
      <input className="input" type="datetime-local" onChange={(e) => setForm({ ...form, dateTime: new Date(e.target.value).toISOString() })} />
      <input className="input" type="number" value={form.durationMinutes} onChange={(e) => setForm({ ...form, durationMinutes: Number(e.target.value) })} />
      <select className="input" value={form.venueId} onChange={(e) => setForm({ ...form, venueId: e.target.value })}>{venues.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}</select>
      <input className="input" type="number" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })} />
      <input className="input" type="number" value={form.minPlayersRequired} onChange={(e) => setForm({ ...form, minPlayersRequired: Number(e.target.value) })} />
      <input className="input" type="number" value={form.pricePerPlayer} onChange={(e) => setForm({ ...form, pricePerPlayer: Number(e.target.value) })} />
      <textarea className="input" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
      <button className="btn-primary">Create</button>
    </form>
  );
};
