import { FormEvent, useEffect, useState } from 'react';
import { dataApi } from '../lib/api';
import type { Venue } from '../types/models';

export const AdminPage = () => {
  const [venues, setVenues] = useState<Venue[]>([]);
  const [venue, setVenue] = useState({ name: '', address: '', city: '', pricePerHour: 50, capacityDefault: 10, contactInfo: '', cancellationPolicy: '' });

  const refreshVenues = () => dataApi.getVenues().then(setVenues).catch(() => setVenues([]));
  useEffect(() => { refreshVenues(); }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    await dataApi.saveVenue(venue);
    await refreshVenues();
  };

  return (
    <div className="space-y-4">
      <section className="card">
        <h1 className="text-xl font-semibold">Admin controls</h1>
        <button className="btn-primary mt-2" onClick={() => dataApi.runSessionChecks()}>Run checks (confirm/cancel)</button>
      </section>
      <form className="card space-y-2" onSubmit={submit}>
        <h2 className="font-semibold">Create venue</h2>
        {Object.entries(venue).map(([key, value]) => (
          <input key={key} className="input" placeholder={key} value={String(value)} onChange={(e) => setVenue({ ...venue, [key]: ['pricePerHour', 'capacityDefault'].includes(key) ? Number(e.target.value) : e.target.value })} />
        ))}
        <button className="btn-primary">Save venue</button>
      </form>
      <section className="card">
        <h2 className="font-semibold">Existing venues</h2>
        {venues.map((v) => <p key={v.id}>{v.name} • {v.city}</p>)}
      </section>
    </div>
  );
};
