import { db } from './firebaseConfig'
import { collection, addDoc, serverTimestamp, getDocs, query, where, doc, updateDoc } from 'firebase/firestore'
export async function crearCalificacion(data){
  await addDoc(collection(db,'calificaciones'), {...data, createdAt: serverTimestamp()})
  await actualizarPromedio(data.destinoId)
}
async function actualizarPromedio(userId){
  const q = query(collection(db,'calificaciones'), where('destinoId','==', userId))
  const snap = await getDocs(q)
  const vals = snap.docs.map(d => d.data().rating || 0)
  const avg = vals.length ? (vals.reduce((a,b)=>a+b,0)/vals.length) : 0
  await updateDoc(doc(db,'users', userId), { ratingPromedio: avg, totalCalificaciones: vals.length })
}