import { FormEvent, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { dataApi } from '../lib/api';

export const AdminPage = () => {
  const queryClient = useQueryClient();
  const { data: venues = [] } = useQuery({ queryKey: ['venues'], queryFn: dataApi.getVenues });
  const [venue, setVenue] = useState({ name: '', address: '', city: '', pricePerHour: 50, capacityDefault: 10, contactInfo: '', cancellationPolicy: '' });

  const saveVenue = useMutation({
    mutationFn: () => dataApi.saveVenue(venue),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['venues'] })
  });

  const checks = useMutation({ mutationFn: dataApi.runSessionChecks });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    saveVenue.mutate();
  };

  return (
    <div className="space-y-4">
      <section className="card">
        <h1 className="text-xl font-semibold">Admin controls</h1>
        <button className="btn-primary mt-2" onClick={() => checks.mutate()}>Run checks (confirm/cancel)</button>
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
