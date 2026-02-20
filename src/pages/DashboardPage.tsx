import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { dataApi } from '../lib/api';
import { progressToNextLevel } from '../lib/gamification';
import { useAuth } from '../providers/AuthProvider';

export const DashboardPage = () => {
  const { profile, user } = useAuth();
  const { data: sessions = [] } = useQuery({ queryKey: ['sessions'], queryFn: () => dataApi.listSessions() });
  const { data: notifications = [] } = useQuery({
    enabled: !!user,
    queryKey: ['notifications', user?.uid],
    queryFn: () => dataApi.listNotifications(user!.uid)
  });
  const nextSession = sessions.find((s) => new Date(s.dateTime).getTime() > Date.now());
  const progress = progressToNextLevel(profile?.totalXP ?? 0);

  return (
    <div className="grid lg:grid-cols-3 gap-4">
      <section className="card lg:col-span-2">
        <h2 className="text-xl font-semibold">Next session</h2>
        {nextSession ? (
          <div>
            <p className="text-slate-300">{nextSession.sport} • {new Date(nextSession.dateTime).toLocaleString()}</p>
            <Link className="btn-primary mt-3" to={`/app/sessions/${nextSession.id}`}>Open session</Link>
          </div>
        ) : <p className="text-slate-400">No upcoming sessions yet.</p>}
      </section>
      <section className="card">
        <h3 className="font-semibold">XP & Level</h3>
        <p>Level {progress.level}</p>
        <div className="h-2 bg-slate-800 rounded-full my-2"><div style={{ width: `${(progress.progress / progress.needed) * 100}%` }} className="h-full bg-cyan-400 rounded-full" /></div>
        <p className="text-sm text-slate-400">{progress.progress}/{progress.needed} XP</p>
        <p className="mt-2">Streak weeks: {profile?.streakWeeks ?? 0}</p>
      </section>
      <section className="card lg:col-span-3">
        <h3 className="font-semibold mb-2">Notifications</h3>
        {notifications.length === 0 ? <p className="text-slate-400">Nothing yet.</p> : notifications.map((n: any) => <p key={n.id}>• {n.title}</p>)}
      </section>
    </div>
  );
};
