import { useEffect, useMemo, useState } from 'react';
import { dataApi } from '../lib/api';
import { useAuth } from '../providers/AuthProvider';
import type { UserProfile } from '../types/models';

export const LeaderboardsPage = () => {
  const [tab, setTab] = useState<'global' | 'city' | 'sport'>('global');
  const { profile } = useAuth();
  const [rowsRaw, setRowsRaw] = useState<UserProfile[]>([]);

  useEffect(() => { dataApi.listLeaderboards().then(setRowsRaw).catch(() => setRowsRaw([])); }, []);

  const rows = useMemo(() => {
    if (tab === 'city') return rowsRaw.filter((u) => u.city === profile?.city);
    if (tab === 'sport') return rowsRaw.filter((u) => u.favoriteSports?.includes(profile?.favoriteSports?.[0] as any));
    return rowsRaw;
  }, [rowsRaw, tab, profile]);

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
