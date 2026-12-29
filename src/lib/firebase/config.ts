import { type Analytics, getAnalytics, isSupported } from "firebase/analytics";
import { type FirebaseApp, getApp, getApps, initializeApp } from "firebase/app";

const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGINGSENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
    measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

let app: FirebaseApp | null = null;
let analyticsInstance: Analytics | null = null;

export const getFirebaseApp = (): FirebaseApp | null => {
    
    if (typeof window === "undefined") return null;
    if (!firebaseConfig.apiKey) return null;
    if (!app) {
        app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
    }
    
    return app;

};

export const initAnalytics = async (): Promise<Analytics | null> => {
    
    if (typeof window === "undefined") return null;
    if (analyticsInstance) return analyticsInstance;

    try {
        const supported = await isSupported().catch(() => false);
        if (!supported) return null;

        const firebaseApp = getFirebaseApp();
        if (!firebaseApp) return null;

        analyticsInstance = getAnalytics(firebaseApp);
        return analyticsInstance;

    } catch {
        return null;
    }
    
};

export const getAnalyticsInstance = (): Analytics | null => analyticsInstance;
