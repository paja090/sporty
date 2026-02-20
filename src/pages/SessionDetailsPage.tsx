import { FormEvent, useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { dataApi } from '../lib/api';
import { getWarning } from '../lib/gamification';
import { useAuth } from '../providers/AuthProvider';
import type { Reservation, Session } from '../types/models';

export const SessionDetailsPage = () => {
  const { id = '' } = useParams();
  const { user, profile } = useAuth();
  const [session, setSession] = useState<Session | null>(null);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [review, setReview] = useState({ stars: 5, comment: '' });

  const refresh = async () => {
    try {
      const s = await dataApi.getSession(id);
      setSession(s);
      if (s) {
        setReservations(await dataApi.listReservations(id));
      } else {
        setReservations([]);
      }
    } catch {
      setSession(null);
      setReservations([]);
    }
  };

  useEffect(() => {
    refresh();
  }, [id]);

  const myRes = reservations.find((r) => r.userId === user?.uid && r.status !== 'cancelled');
  const paidSeats = reservations.filter((r) => r.paid && r.status === 'reserved').length;
  const warning = session ? getWarning(session, paidSeats) : '';
  const isOrganizer = session?.organizerId === user?.uid || profile?.role === 'admin';

  const canRefund = useMemo(() => {
    if (!session || !myRes) return false;
    return new Date(session.dateTime).getTime() - Date.now() >= 24 * 60 * 60 * 1000;
  }, [session, myRes]);

  const submitReview = async (e: FormEvent) => {
    e.preventDefault();
    await dataApi.addReview({ sessionId: id, userId: user!.uid, stars: review.stars, comment: review.comment });
    setReview({ stars: 5, comment: '' });
  };

  if (!session) return <div className="card">Session not found or Firebase not configured yet.</div>;

  return (
    <div className="space-y-4">
      <section className="card">
        <h1 className="text-2xl font-semibold">{session.sport} session</h1>
        <p>{new Date(session.dateTime).toLocaleString()} • {session.status}</p>
        <p>Paid seats: {paidSeats}/{session.minPlayersRequired} needed to confirm</p>
        {warning && <p className="mt-2 text-amber-400">⚠️ {warning}</p>}
      </section>

      <section className="card flex gap-2 flex-wrap">
        {!myRes && <button className="btn-primary" onClick={async () => { await dataApi.joinSession(session, user!.uid); await refresh(); }}>Join</button>}
        {myRes && !myRes.paid && myRes.status === 'reserved' && <button className="btn-primary" onClick={async () => { await dataApi.payReservation(myRes); await refresh(); }}>Pay (mock)</button>}
        {myRes && <button className="btn-secondary" onClick={async () => { await dataApi.cancelReservation(myRes); await refresh(); }}>Cancel {canRefund ? '(refundable)' : '(non-refundable)'}</button>}
      </section>

      <section className="card">
        <h3 className="font-semibold">Participants</h3>
        {reservations.filter((r) => r.status === 'reserved').map((r) => <p key={r.id}>{r.userId} {r.paid ? '✅ paid' : '⌛ unpaid'}</p>)}
        <h4 className="mt-3">Waitlist</h4>
        {reservations.filter((r) => r.status === 'waitlist').map((r) => <p key={r.id}>{r.userId}</p>)}
      </section>

      {isOrganizer && (
        <section className="card space-y-2">
          <h3 className="font-semibold">Organizer tools</h3>
          {reservations.filter((r) => r.paid && r.status === 'reserved').map((r) => (
            <button key={r.id} className="btn-secondary" onClick={async () => { await dataApi.markAttendance({ session, userId: r.userId, attended: true, markedBy: user!.uid }); await refresh(); }}>
              Mark attended: {r.userId}
            </button>
          ))}
        </section>
      )}

      <section className="card">
        <h3 className="font-semibold">Session chat</h3>
        <p className="text-sm text-slate-400">MVP placeholder thread can be implemented via Firestore subcollection.</p>
      </section>

      {session.status === 'COMPLETED' && (
        <form className="card space-y-2" onSubmit={submitReview}>
          <h3 className="font-semibold">Leave review</h3>
          <input className="input" type="number" min={1} max={5} value={review.stars} onChange={(e) => setReview({ ...review, stars: Number(e.target.value) })} />
          <textarea className="input" value={review.comment} onChange={(e) => setReview({ ...review, comment: e.target.value })} />
          <button className="btn-primary">Submit review</button>
        </form>
      )}
    </div>
  );
};
