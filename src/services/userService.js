import { db } from './firebaseConfig'
import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore'

export async function ensureUserDoc(uid, extra = {}) {
  const ref = doc(db, 'users', uid)
  const snap = await getDoc(ref)
  if (!snap.exists()) {
    await setDoc(ref, { uid, rol: null, createdAt: serverTimestamp(), ...extra })
  }
  return ref
}

export async function getUser(uid) {
  const ref = doc(db, 'users', uid)
  const snap = await getDoc(ref)
  return snap.exists() ? snap.data() : null
}

export async function setUserRole(uid, rol) {
  await updateDoc(doc(db, 'users', uid), { rol })
}

export async function updateUser(uid, data) {
  await updateDoc(doc(db, 'users', uid), { ...data })
}
