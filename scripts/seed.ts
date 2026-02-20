import { initializeApp } from 'firebase/app';
import { getFirestore, addDoc, collection } from 'firebase/firestore';

const app = initializeApp({
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID
});

const db = getFirestore(app);

const run = async () => {
  await addDoc(collection(db, 'badge_defs'), { name: 'First Serve', description: 'First attendance', ruleType: 'attendanceCount', ruleValue: 1 });
  await addDoc(collection(db, 'badge_defs'), { name: 'Regular', description: '5 attendances', ruleType: 'attendanceCount', ruleValue: 5 });
  await addDoc(collection(db, 'badge_defs'), { name: 'Iron Legs', description: '10 attendances', ruleType: 'attendanceCount', ruleValue: 10 });
  await addDoc(collection(db, 'badge_defs'), { name: 'Team Player', description: '3 sports attended', ruleType: 'sportsCount', ruleValue: 3 });
  await addDoc(collection(db, 'venues'), {
    name: 'Downtown Arena',
    address: '21 Main St',
    city: 'Lisbon',
    pricePerHour: 60,
    capacityDefault: 12,
    contactInfo: 'arena@example.com',
    cancellationPolicy: 'Cancel up to 12 hours before start.'
  });
  console.log('Seed done');
};

run();
