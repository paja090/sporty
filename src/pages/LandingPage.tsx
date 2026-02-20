import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { dataApi } from '../lib/api';
import { SessionCard } from '../components/SessionCard';
import { FirebaseNotice } from '../components/FirebaseNotice';
import type { Session } from '../types/models';

export const LandingPage = () => {
  const [sessions, setSessions] = useState<Session[]>([]);

  useEffect(() => {
    dataApi.listSessions().then(setSessions).catch(() => setSessions([]));
  }, []);

  return (
    <div className="mx-auto max-w-6xl p-6 text-slate-100">
      <FirebaseNotice />
      <section className="card mb-6">
        <h1 className="text-4xl font-bold mb-3">SportPulse</h1>
        <p className="text-slate-300">Find sessions, lock your seat, level up with XP and badges.</p>
        <div className="mt-4 flex gap-2">
          <Link to="/auth" className="btn-primary">Login / Register</Link>
        </div>
      </section>
      <h2 className="text-xl font-semibold mb-3">Upcoming sessions</h2>
      <div className="grid md:grid-cols-2 gap-3">
        {sessions.slice(0, 6).map((s) => <SessionCard key={s.id} session={s} />)}
      </div>
    </div>
  );
};
