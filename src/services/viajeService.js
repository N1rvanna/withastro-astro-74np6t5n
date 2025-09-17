import { db } from './firebaseConfig'
import { collection, addDoc, serverTimestamp, doc, updateDoc, onSnapshot } from 'firebase/firestore'
export async function crearViaje(data){
  const ref = await addDoc(collection(db, 'viajes'), {...data, estado:'en curso', createdAt: serverTimestamp(), historialUbicaciones: []})
  return ref.id
}
export async function actualizarUbicacion(viajeId, lat, lon){
  await updateDoc(doc(db,'viajes',viajeId), { ubicacionActual: { lat, lon } })
}
export function suscribirViaje(viajeId, cb){
  return onSnapshot(doc(db,'viajes',viajeId), snap => cb(snap.data()))
}