import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyDNl-if7w92tB-B9h-rPzD4mLXQfUUrksk",
  authDomain: "dmprojectnew.firebaseapp.com",
  projectId: "dmprojectnew",
  storageBucket: "dmprojectnew.firebasestorage.app",
  messagingSenderId: "660509531035",
  appId: "1:660509531035:android:34e385bacfbc2fba9edf3e"
};

// Configurazione separata per lo storage delle immagini (usa gli stessi per ora)
const imageStorageConfig = {
  apiKey: "AIzaSyDNl-if7w92tB-B9h-rPzD4mLXQfUUrksk",
  authDomain: "dmprojectnew.firebaseapp.com",
  projectId: "dmprojectnew",
  storageBucket: "dmprojectnew.firebasestorage.app",
  messagingSenderId: "660509531035",
  appId: "1:660509531035:android:34e385bacfbc2fba9edf3e"
};

const app = initializeApp(firebaseConfig);
const imageStorageApp = initializeApp(imageStorageConfig, 'imageStorage');

// Initialize Auth (Expo handles persistence automatically)
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const imageStorage = getStorage(imageStorageApp);
export default app;