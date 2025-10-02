import { initializeApp, cert, getApps, App } from 'firebase-admin/app';
import { getFirestore, Firestore } from 'firebase-admin/firestore';

let adminApp: App;
let db: Firestore;

export function initializeFirebaseAdmin(): Firestore {
  if (getApps().length === 0) {
    const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || '{}');
    
    adminApp = initializeApp({
      credential: cert(serviceAccount),
    });
    
    db = getFirestore(adminApp);
  } else {
    adminApp = getApps()[0];
    db = getFirestore(adminApp);
  }
  
  return db;
}

export function getFirestoreDb(): Firestore {
  if (!db) {
    return initializeFirebaseAdmin();
  }
  return db;
}
