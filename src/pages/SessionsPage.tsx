import { useEffect, useState } from 'react';
import { dataApi } from '../lib/api';
import { SessionCard } from '../components/SessionCard';
import type { Session, SportType } from '../types/models';

export const SessionsPage = () => {
  const [sport, setSport] = useState('');
  const [city, setCity] = useState('');
  const [sessions, setSessions] = useState<Session[]>([]);

  useEffect(() => {
    dataApi.listSessions({ sport: (sport || undefined) as SportType | undefined, city: city || undefined }).then(setSessions).catch(() => setSessions([]));
  }, [sport, city]);

  return (
    <div>
      <div className="card mb-4 grid md:grid-cols-3 gap-3">
        <select className="input" value={sport} onChange={(e) => setSport(e.target.value)}>
          <option value="">All sports</option><option>volleyball</option><option>football</option><option>badminton</option><option>squash</option>
        </select>
        <input className="input" placeholder="City" value={city} onChange={(e) => setCity(e.target.value)} />
      </div>
      <div className="grid md:grid-cols-2 gap-3">
        {sessions.map((s) => <SessionCard key={s.id} session={s} />)}
      </div>
    </div>
  );
};
