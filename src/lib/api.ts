import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  increment,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where
} from 'firebase/firestore';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { auth, db, firebaseConfigError } from './firebase';
import { XP_RULES, calcLevel, evaluateSessionStatus, getWeekKey, unlockedBadges } from './gamification';
import type { BadgeDef, Reservation, Session, SportType, UserProfile, Venue } from '../types/models';

const assertFirebase = () => {
  if (!auth || !db) throw new Error(firebaseConfigError ?? 'Firebase is not configured');
};

export const authApi = {
  async register(email: string, password: string, profile: Omit<UserProfile, 'uid' | 'totalXP' | 'level' | 'streakWeeks' | 'createdAt' | 'role'>) {
    assertFirebase();
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(cred.user, { displayName: profile.displayName });
    await setDoc(doc(db, 'users', cred.user.uid), {
      ...profile,
      uid: cred.user.uid,
      role: 'user',
      totalXP: 0,
      level: 0,
      streakWeeks: 0,
      createdAt: new Date().toISOString()
    });
  },
  login: (email: string, password: string) => {
    assertFirebase();
    return signInWithEmailAndPassword(auth, email, password);
  }
};

export const dataApi = {
  async getUser(uid: string) {
    assertFirebase();
    const snap = await getDoc(doc(db, 'users', uid));
    return snap.exists() ? (snap.data() as UserProfile) : null;
  },
  async upsertUser(uid: string, patch: Partial<UserProfile>) {
    assertFirebase();
    await updateDoc(doc(db, 'users', uid), patch as object);
  },
  async getVenues() {
    assertFirebase();
    const snaps = await getDocs(query(collection(db, 'venues'), orderBy('name')));
    return snaps.docs.map((d) => ({ id: d.id, ...(d.data() as object) } as Venue));
  },
  async saveVenue(venue: Partial<Venue> & { id?: string }) {
    assertFirebase();
    if (venue.id) {
      await updateDoc(doc(db, 'venues', venue.id), venue as object);
      return venue.id;
    }
    const ref = await addDoc(collection(db, 'venues'), venue);
    return ref.id;
  },
  async listSessions(filters?: { sport?: SportType; city?: string }) {
    assertFirebase();
    const constraints = [orderBy('dateTime')];
    if (filters?.sport) constraints.push(where('sport', '==', filters.sport));
    if (filters?.city) constraints.push(where('city', '==', filters.city));
    const snaps = await getDocs(query(collection(db, 'sessions'), ...constraints));
    return snaps.docs.map((d) => ({ id: d.id, ...(d.data() as object) } as Session));
  },
  async getSession(sessionId: string) {
    assertFirebase();
    const snap = await getDoc(doc(db, 'sessions', sessionId));
    if (!snap.exists()) return null;
    return { id: snap.id, ...(snap.data() as object) } as Session;
  },
  async createSession(payload: Omit<Session, 'id' | 'createdAt' | 'status'>) {
    assertFirebase();
    const ref = await addDoc(collection(db, 'sessions'), {
      ...payload,
      status: 'OPEN',
      createdAt: new Date().toISOString()
    });
    return ref.id;
  },
  async listReservations(sessionId: string) {
    assertFirebase();
    const snaps = await getDocs(query(collection(db, 'reservations'), where('sessionId', '==', sessionId)));
    return snaps.docs.map((d) => ({ id: d.id, ...(d.data() as object) } as Reservation));
  },
  async joinSession(session: Session, userId: string) {
    assertFirebase();
    const reservations = await this.listReservations(session.id);
    const activeSeats = reservations.filter((r) => r.status === 'reserved').length;
    const status = activeSeats >= session.capacity ? 'waitlist' : 'reserved';
    await addDoc(collection(db, 'reservations'), {
      sessionId: session.id,
      userId,
      status,
      paid: false,
      createdAt: new Date().toISOString()
    });
  },
  async cancelReservation(reservation: Reservation) {
    assertFirebase();
    await updateDoc(doc(db, 'reservations', reservation.id), {
      status: 'cancelled',
      cancelledAt: new Date().toISOString()
    });
    const waitSnaps = await getDocs(query(
      collection(db, 'reservations'),
      where('sessionId', '==', reservation.sessionId),
      where('status', '==', 'waitlist')
    ));
    const first = waitSnaps.docs[0];
    if (first) {
      await updateDoc(first.ref, { status: 'reserved' });
      await addDoc(collection(db, 'notifications'), {
        userId: first.data().userId,
        type: 'waitlist-promoted',
        title: 'Spot available!',
        body: 'A seat opened up in your waitlisted session.',
        link: `/app/sessions/${reservation.sessionId}`,
        read: false,
        createdAt: new Date().toISOString()
      });
    }
  },
  async payReservation(reservation: Reservation) {
    assertFirebase();
    await updateDoc(doc(db, 'reservations', reservation.id), { paid: true });
    await addDoc(collection(db, 'payments'), {
      reservationId: reservation.id,
      userId: reservation.userId,
      sessionId: reservation.sessionId,
      method: 'mock',
      createdAt: new Date().toISOString()
    });
    await updateDoc(doc(db, 'users', reservation.userId), {
      totalXP: increment(XP_RULES.paidJoin)
    });
  },
  async runSessionChecks() {
    assertFirebase();
    const sessions = await this.listSessions();
    for (const session of sessions) {
      const reservations = await this.listReservations(session.id);
      const paidSeats = reservations.filter((r) => r.paid && r.status === 'reserved').length;
      const nextStatus = evaluateSessionStatus(session, paidSeats);
      if (nextStatus !== session.status) {
        await updateDoc(doc(db, 'sessions', session.id), {
          status: nextStatus,
          ...(nextStatus === 'CONFIRMED' ? { confirmedAt: new Date().toISOString() } : {})
        });
      }
    }
  },
  async markAttendance(params: { session: Session; userId: string; attended: boolean; markedBy: string }) {
    assertFirebase();
    await addDoc(collection(db, 'attendance'), {
      sessionId: params.session.id,
      userId: params.userId,
      attended: params.attended,
      markedBy: params.markedBy,
      markedAt: new Date().toISOString()
    });
    if (!params.attended) return;

    const attendanceSnaps = await getDocs(query(collection(db, 'attendance'), where('userId', '==', params.userId), where('attended', '==', true)));
    const attendance = attendanceSnaps.docs.map((d) => d.data());
    const uniqueSports = new Set(attendance.map((a) => a.sport ?? params.session.sport));
    const userRef = doc(db, 'users', params.userId);
    const userSnap = await getDoc(userRef);
    const user = userSnap.data() as UserProfile;

    const currentWeek = getWeekKey(new Date());
    const hasWeekAttendance = attendance.some((a) => getWeekKey(new Date(a.markedAt)) === currentWeek);
    const streakBonus = hasWeekAttendance ? 0 : XP_RULES.weeklyStreak;
    const nextXP = user.totalXP + XP_RULES.attendance + streakBonus;
    await updateDoc(userRef, {
      totalXP: increment(XP_RULES.attendance + streakBonus),
      level: calcLevel(nextXP)
    });

    const defs = (await getDocs(collection(db, 'badge_defs'))).docs.map((d) => ({ id: d.id, ...(d.data() as object) } as BadgeDef));
    const unlocked = unlockedBadges(defs, attendance.length, uniqueSports.size);
    const currentBadges = await getDocs(query(collection(db, 'user_badges'), where('userId', '==', params.userId)));
    const currentSet = new Set(currentBadges.docs.map((d) => d.data().badgeId));
    for (const badge of unlocked) {
      if (!currentSet.has(badge.id)) {
        await addDoc(collection(db, 'user_badges'), {
          userId: params.userId,
          badgeId: badge.id,
          unlockedAt: new Date().toISOString()
        });
      }
    }
  },
  async addReview(payload: { sessionId: string; userId: string; stars: number; comment: string; organizerStars?: number; organizerPrivateNote?: string }) {
    assertFirebase();
    await addDoc(collection(db, 'reviews'), {
      ...payload,
      createdAt: new Date().toISOString()
    });
  },
  async listNotifications(userId: string) {
    assertFirebase();
    const snaps = await getDocs(query(collection(db, 'notifications'), where('userId', '==', userId), orderBy('createdAt', 'desc')));
    return snaps.docs.map((d) => ({ id: d.id, ...(d.data() as object) }));
  },
  async listLeaderboards() {
    assertFirebase();
    const users = await getDocs(query(collection(db, 'users'), orderBy('totalXP', 'desc')));
    return users.docs.map((d) => d.data() as UserProfile);
  },
  async getUserBadges(uid: string) {
    assertFirebase();
    const badges = await getDocs(query(collection(db, 'user_badges'), where('userId', '==', uid)));
    return badges.docs.map((d) => d.data());
  }
};
