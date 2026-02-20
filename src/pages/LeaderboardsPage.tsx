import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { dataApi } from '../lib/api';
import { useAuth } from '../providers/AuthProvider';

export const LeaderboardsPage = () => {
  const [tab, setTab] = useState<'global' | 'city' | 'sport'>('global');
  const { profile } = useAuth();
  const { data = [] } = useQuery({ queryKey: ['leaderboards'], queryFn: dataApi.listLeaderboards });

  const rows = useMemo(() => {
    if (tab === 'city') return data.filter((u) => u.city === profile?.city);
    if (tab === 'sport') return data.filter((u) => u.favoriteSports?.includes(profile?.favoriteSports[0] as any));
    return data;
  }, [data, tab, profile]);

  return (
    <div className="card">
      <div className="flex gap-2 mb-3">
        <button className="btn-secondary" onClick={() => setTab('global')}>Global</button>
        <button className="btn-secondary" onClick={() => setTab('city')}>City</button>
        <button className="btn-secondary" onClick={() => setTab('sport')}>Sport</button>
      </div>
      {rows.map((u, i) => <p key={u.uid}>{i + 1}. {u.displayName} — {u.totalXP} XP</p>)}
    </div>
  );
};
