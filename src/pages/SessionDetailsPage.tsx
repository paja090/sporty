import { FormEvent, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { dataApi } from '../lib/api';
import { getWarning } from '../lib/gamification';
import { useAuth } from '../providers/AuthProvider';

export const SessionDetailsPage = () => {
  const { id = '' } = useParams();
  const { user, profile } = useAuth();
  const queryClient = useQueryClient();
  const [review, setReview] = useState({ stars: 5, comment: '' });

  const { data: session } = useQuery({ queryKey: ['session', id], queryFn: () => dataApi.getSession(id) });
  const { data: reservations = [] } = useQuery({ queryKey: ['res', id], queryFn: () => dataApi.listReservations(id), enabled: !!session });

  const myRes = reservations.find((r) => r.userId === user?.uid && r.status !== 'cancelled');
  const paidSeats = reservations.filter((r) => r.paid && r.status === 'reserved').length;
  const warning = session ? getWarning(session, paidSeats) : '';
  const isOrganizer = session?.organizerId === user?.uid || profile?.role === 'admin';

  const join = useMutation({
    mutationFn: () => dataApi.joinSession(session!, user!.uid),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['res', id] })
  });

  const pay = useMutation({
    mutationFn: () => dataApi.payReservation(myRes!),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['res', id] })
  });

  const cancel = useMutation({
    mutationFn: () => dataApi.cancelReservation(myRes!),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['res', id] })
  });

  const canRefund = useMemo(() => {
    if (!session || !myRes) return false;
    return new Date(session.dateTime).getTime() - Date.now() >= 24 * 60 * 60 * 1000;
  }, [session, myRes]);

  const submitReview = async (e: FormEvent) => {
    e.preventDefault();
    await dataApi.addReview({ sessionId: id, userId: user!.uid, stars: review.stars, comment: review.comment });
    setReview({ stars: 5, comment: '' });
  };

  if (!session) return <div className="card">Loading...</div>;

  return (
    <div className="space-y-4">
      <section className="card">
        <h1 className="text-2xl font-semibold">{session.sport} session</h1>
        <p>{new Date(session.dateTime).toLocaleString()} • {session.status}</p>
        <p>Paid seats: {paidSeats}/{session.minPlayersRequired} needed to confirm</p>
        {warning && <p className="mt-2 text-amber-400">⚠️ {warning}</p>}
      </section>

      <section className="card flex gap-2 flex-wrap">
        {!myRes && <button className="btn-primary" onClick={() => join.mutate()}>Join</button>}
        {myRes && !myRes.paid && myRes.status === 'reserved' && <button className="btn-primary" onClick={() => pay.mutate()}>Pay (mock)</button>}
        {myRes && <button className="btn-secondary" onClick={() => cancel.mutate()}>Cancel {canRefund ? '(refundable)' : '(non-refundable)'}</button>}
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
            <button key={r.id} className="btn-secondary" onClick={() => dataApi.markAttendance({ session, userId: r.userId, attended: true, markedBy: user!.uid })}>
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
