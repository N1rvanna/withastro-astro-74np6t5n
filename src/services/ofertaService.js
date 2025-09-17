import { db } from './firebaseConfig'
import { collection, addDoc, serverTimestamp, query, where, onSnapshot, doc, updateDoc } from 'firebase/firestore'
export async function crearOferta(data){
  return await addDoc(collection(db, 'ofertas'), {...data, estado:'pendiente', createdAt: serverTimestamp()})
}
export function suscribirOfertasDeCarga(cargaId, cb){
  const q = query(collection(db, 'ofertas'), where('cargaId','==',cargaId))
  return onSnapshot(q, snap => cb(snap.docs.map(d => ({id:d.id, ...d.data()}))))
}
export async function actualizarOferta(ofertaId, estado){
  await updateDoc(doc(db,'ofertas',ofertaId), {estado})
}