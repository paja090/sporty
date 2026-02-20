import { useQuery } from '@tanstack/react-query';
import { dataApi } from '../lib/api';
import { useAuth } from '../providers/AuthProvider';

export const ProfilePage = () => {
  const { profile, user } = useAuth();
  const { data: badges = [] } = useQuery({
    enabled: !!user,
    queryKey: ['badges', user?.uid],
    queryFn: () => dataApi.getUserBadges(user!.uid)
  });

  return (
    <div className="space-y-4">
      <section className="card">
        <h1 className="text-2xl font-semibold">{profile?.displayName}</h1>
        <p>{profile?.city}</p>
        <p className="text-slate-400">Favorite sports: {profile?.favoriteSports.join(', ')}</p>
      </section>
      <section className="card">
        <h2 className="font-semibold">Badges</h2>
        {badges.length === 0 ? <p className="text-slate-400">No badges unlocked yet.</p> : badges.map((b: any) => <span key={b.id} className="inline-block mr-2 mt-2 px-3 py-1 rounded bg-slate-800">{b.badgeId}</span>)}
      </section>
    </div>
  );
};
