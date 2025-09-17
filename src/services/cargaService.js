// src/services/cargaService.js
import { db } from './firebaseConfig'
import {
  collection, addDoc, serverTimestamp, onSnapshot, query, where, orderBy,
  doc, getDoc, updateDoc, deleteDoc, limit, getDocs
} from 'firebase/firestore'

// Crear carga (publicada por defecto si no se especifica)
export async function crearCarga(data) {
  const ref = await addDoc(collection(db, 'cargas'), {
    ...data,
    estado: data?.estado || 'publicada',
    createdAt: serverTimestamp()
  })
  return ref.id
}

// Transportador: escuchar publicadas
export function suscribirCargasPublicadas(cb) {
  const ref = collection(db, 'cargas')
  const qy = query(ref, where('estado', '==', 'publicada'), orderBy('createdAt', 'desc'))
  return onSnapshot(qy, snap => cb(snap.docs.map(d => ({ id: d.id, ...d.data() }))))
}

// Shipper: escuchar mis cargas
export function suscribirCargasDeShipper(shipperId, cb) {
  const ref = collection(db, 'cargas')
  const qy = query(ref, where('shipperId', '==', shipperId), orderBy('createdAt', 'desc'))
  return onSnapshot(qy, snap => cb(snap.docs.map(d => ({ id: d.id, ...d.data() }))))
}

// Actualizar campos
export async function actualizarCarga(cargaId, patch) {
  const ref = doc(db, 'cargas', cargaId)
  await updateDoc(ref, { ...patch, updatedAt: serverTimestamp() })
}

// Cambiar estado
export async function cambiarEstadoCarga(cargaId, nuevoEstado) {
  const ref = doc(db, 'cargas', cargaId)
  await updateDoc(ref, { estado: nuevoEstado, updatedAt: serverTimestamp() })
}

// Duplicar → borrador por defecto
export async function duplicarCarga(cargaId, overrides = {}) {
  const srcRef = doc(db, 'cargas', cargaId)
  const snap = await getDoc(srcRef)
  if (!snap.exists()) throw new Error('Carga no encontrada')
  const src = snap.data()
  const { createdAt, updatedAt, precioFinal, transportadorAsignadoId, estado, ...rest } = src
  const nueva = {
    ...rest,
    comentariosPrivados: '',
    estado: overrides.estado || 'borrador',
    createdAt: serverTimestamp()
  }
  const target = await addDoc(collection(db, 'cargas'), nueva)
  return target.id
}

// Eliminar (para borradores/canceladas)
export async function eliminarCarga(cargaId) {
  const ref = doc(db, 'cargas', cargaId)
  await deleteDoc(ref)
}

/* Utilidad de diagnóstico (opcional) */
export async function leerUnaPublicada() {
  const ref = collection(db, 'cargas')
  const qy = query(ref, where('estado','==','publicada'), limit(1))
  const snap = await getDocs(qy)
  return snap.docs.map(d => ({ id:d.id, ...d.data() }))
}
