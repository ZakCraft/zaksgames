// The parts of Firebase the games use. "npm run build" squashes them into /account/firebase.min.js.
export { initializeApp } from 'firebase/app';
export { initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, connectAuthEmulator, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged, updatePassword, reauthenticateWithCredential, EmailAuthProvider, deleteUser } from 'firebase/auth';
export { getFirestore, connectFirestoreEmulator, doc, collection, getDoc, getDocs, setDoc, query, orderBy, limit, runTransaction, writeBatch, serverTimestamp, Bytes } from 'firebase/firestore/lite';
