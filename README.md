# SportPulse MVP

SportPulse is a dark-themed web app for organizing amateur sports sessions with booking safety, XP progression, badges, waitlist management, and leaderboards.

## Architecture (brief)
- **Frontend**: React + TypeScript + Vite + TailwindCSS with route-based pages.
- **State/Data**: React Query for async cache + Firebase SDK hooks.
- **Backend**: Firebase Auth (email/password) + Firestore for all entities.
- **Security**: Firestore rules enforce user-owned writes, organizer attendance permissions, and admin override.
- **Gamification**: client-side XP, levels, streak checks, and data-driven badge unlocks from `badge_defs`.

## Features implemented
- Authentication with register/login.
- User profile (displayName/city/favoriteSports/avatarUrl/role).
- Sessions CRUD-lite: create/list/details.
- Booking safety checks: OPEN/CONFIRMED/CANCELLED transitions based on paid seats + deadlines.
- Join/pay/cancel reservation with waitlist promotion + notification.
- Attendance marking (organizer/admin), XP gain, level update, badge unlock checks.
- Leaderboards tabs (global/city/sport).
- Admin panel for venue CRUD + manual “Run checks”.
- Firestore rules for MVP safety.

## Routes
- `/` Landing + upcoming sessions
- `/auth` Login/Register
- `/app` Dashboard
- `/app/sessions`
- `/app/sessions/:id`
- `/app/create`
- `/app/profile`
- `/app/leaderboards`
- `/app/admin`

## Firebase setup
1. Create Firebase project.
2. Enable **Authentication > Email/Password**.
3. Create **Firestore** in production mode.
4. Copy `.env.example` to `.env` and fill all values.
5. Deploy rules:
   ```bash
   firebase deploy --only firestore:rules
   ```
6. (Optional) deploy hosting:
   ```bash
   npm run build
   firebase deploy --only hosting
   ```

## Local run
```bash
npm install
npm run dev
```

## Seed sample data (optional)
```bash
npm run seed
```

## Environment variables
See `.env.example`:
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`

## Notes
- Payment flow is intentionally mocked (`payments` collection with `method="mock"`).
- Session messaging thread UI is represented as MVP placeholder and can be implemented with `sessions/{id}/messages` subcollection.
