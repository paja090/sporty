import { firebaseConfigError } from '../lib/firebase';

export const FirebaseNotice = () => {
  if (!firebaseConfigError) return null;

  return (
    <div className="card border-amber-500/40 bg-amber-950/30 mb-4">
      <h2 className="font-semibold text-amber-300">Firebase is not configured</h2>
      <p className="text-sm text-amber-200/90 mt-1">
        {firebaseConfigError}. Copy <code>.env.example</code> to <code>.env</code> and fill your Firebase keys.
      </p>
    </div>
  );
};
