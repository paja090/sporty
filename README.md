# SportPulse MVP

SportPulse is a dark-themed web app for organizing amateur sports sessions with booking safety, XP progression, badges, waitlist management, and leaderboards.

## Architecture (brief)
- **Frontend**: React + TypeScript + Vite + TailwindCSS with route-based pages.
- **State/Data**: lightweight React hooks + Firebase SDK (no private/scoped data layer packages).
- **Backend**: Firebase Auth (email/password) + Firestore for all entities.
- **Security**: Firestore rules enforce user-owned writes, organizer attendance permissions, and admin override.
- **Gamification**: client-side XP, levels, streak checks, and data-driven badge unlocks from `badge_defs`.

## Install (npm)
```bash
npm install
npm run dev
```

## Clean reinstall (npm)
```bash
npm run clean
npm run fresh-install
npm run dev
```

## Alternative package managers
### pnpm
```bash
pnpm install
pnpm dev
```

### yarn
```bash
yarn install
yarn dev
```


## If you see a blank page
Most often this happens when Firebase env vars are missing and app initialization crashes early.

1. Copy `.env.example` to `.env`
2. Fill all `VITE_FIREBASE_*` keys
3. Restart dev server

The app now shows an in-app warning banner when Firebase is not configured.

## If you hit npm 403 / registry errors
1. Ensure `.npmrc` contains:
   ```ini
   registry=https://registry.npmjs.org/
   @*:registry=https://registry.npmjs.org/
   strict-ssl=true
   ```
2. Check effective registry:
   ```bash
   npm config get registry
   ```
3. Check proxy-related env vars (common cause in restricted networks):
   ```bash
   env | grep -Ei 'proxy|npm_config'
   ```
4. If corporate proxy blocks npm scopes, use internal mirror or clear proxy envs for install.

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
