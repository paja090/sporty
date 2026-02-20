import type { BadgeDef, Session } from '../types/models';

export const XP_RULES = {
  paidJoin: 20,
  attendance: 40,
  weeklyStreak: 10
} as const;

export const calcLevel = (totalXP: number) => Math.floor(Math.sqrt(totalXP / 50));

export const progressToNextLevel = (totalXP: number) => {
  const level = calcLevel(totalXP);
  const currentFloor = level * level * 50;
  const nextFloor = (level + 1) * (level + 1) * 50;
  return { level, progress: totalXP - currentFloor, needed: nextFloor - currentFloor };
};

export const getWeekKey = (date: Date) => {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return `${d.getUTCFullYear()}-${weekNo}`;
};

export const evaluateSessionStatus = (
  session: Session,
  paidSeats: number,
  now = new Date()
): Session['status'] => {
  if (session.status === 'CANCELLED' || session.status === 'COMPLETED') return session.status;
  if (paidSeats >= session.minPlayersRequired || session.adminOverride) return 'CONFIRMED';
  const startMs = new Date(session.dateTime).getTime() - now.getTime();
  if (startMs < 12 * 60 * 60 * 1000 && !session.adminOverride) return 'CANCELLED';
  if (session.status === 'DRAFT') return 'DRAFT';
  return 'OPEN';
};

export const getWarning = (session: Session, paidSeats: number, now = new Date()) => {
  const msToStart = new Date(session.dateTime).getTime() - now.getTime();
  if (msToStart < 24 * 60 * 60 * 1000 && paidSeats < session.minPlayersRequired) {
    return 'Need more paid players in less than 24h or event may be cancelled.';
  }
  return '';
};

export const unlockedBadges = (
  defs: BadgeDef[],
  attendanceCount: number,
  sportsCount: number
) => defs.filter((def) =>
  def.ruleType === 'attendanceCount'
    ? attendanceCount >= def.ruleValue
    : sportsCount >= def.ruleValue
);
