import { Link } from 'react-router-dom';
import type { Session } from '../types/models';

export const SessionCard = ({ session }: { session: Session }) => (
  <article className="card">
    <div className="flex justify-between mb-2">
      <span className="uppercase text-cyan-400 text-xs">{session.sport}</span>
      <span className="text-xs text-slate-400">{session.status}</span>
    </div>
    <h3 className="font-semibold">{new Date(session.dateTime).toLocaleString()}</h3>
    <p className="text-slate-400 text-sm">{session.city} • ${session.pricePerPlayer}/player</p>
    <div className="mt-3">
      <Link className="btn-primary" to={`/app/sessions/${session.id}`}>Details</Link>
    </div>
  </article>
);
