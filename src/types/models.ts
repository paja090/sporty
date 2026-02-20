export type SportType = 'volleyball' | 'football' | 'badminton' | 'squash';
export type UserRole = 'user' | 'admin';
export type SessionStatus = 'DRAFT' | 'OPEN' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';

export interface UserProfile {
  uid: string;
  displayName: string;
  city: string;
  favoriteSports: SportType[];
  avatarUrl?: string;
  role: UserRole;
  totalXP: number;
  level: number;
  streakWeeks: number;
  createdAt: string;
}

export interface Venue {
  id: string;
  name: string;
  address: string;
  city: string;
  pricePerHour: number;
  capacityDefault: number;
  contactInfo: string;
  cancellationPolicy: string;
}

export interface Session {
  id: string;
  sport: SportType;
  dateTime: string;
  durationMinutes: number;
  venueId: string;
  organizerId: string;
  capacity: number;
  minPlayersRequired: number;
  pricePerPlayer: number;
  status: SessionStatus;
  notes: string;
  city: string;
  createdAt: string;
  adminOverride?: boolean;
  confirmedAt?: string;
  completedAt?: string;
}

export interface Reservation {
  id: string;
  sessionId: string;
  userId: string;
  status: 'reserved' | 'cancelled' | 'waitlist';
  paid: boolean;
  createdAt: string;
  cancelledAt?: string;
}

export interface PaymentRecord {
  id: string;
  reservationId: string;
  userId: string;
  sessionId: string;
  method: 'mock';
  createdAt: string;
}

export interface Attendance {
  id: string;
  sessionId: string;
  userId: string;
  attended: boolean;
  markedBy: string;
  markedAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: string;
  title: string;
  body: string;
  link?: string;
  read: boolean;
  createdAt: string;
}

export interface BadgeDef {
  id: string;
  name: string;
  description: string;
  ruleType: 'attendanceCount' | 'sportsCount';
  ruleValue: number;
}

export interface UserBadge {
  id: string;
  userId: string;
  badgeId: string;
  unlockedAt: string;
}
