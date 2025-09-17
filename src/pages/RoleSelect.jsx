import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '../services/firebaseConfig'
import { ensureUserDoc, setUserRole, getUserRole } from '../services/userService'

export default function RoleSelect(){
  const nav = useNavigate()
  const [uid, setUid] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Espera a que Firebase Auth tenga el usuario listo
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      if (!u) { setUid(null); setLoading(false); return }
      setUid(u.uid)
      try {
        // Garantiza que exista users/{uid}
        await ensureUserDoc(u.uid, { email: u.email || null })
        // Si ya tiene rol, redirige directo a su dashboard
        const r = await getUserRole(u.uid)
        if (r === 'shipper') nav('/shipper', { replace: true })
        if (r === 'transportador') nav('/transportador', { replace: true })
      } catch (e) {
        console.error(e)
        setError('No se pudo preparar tu perfil. Intenta de nuevo.')
      } finally {
        setLoading(false)
      }
    })
    return unsub
  }, [nav])

  const choose = async (rol) => {
    try {
      setError('')
      if (!uid) { setError('Debes iniciar sesión antes de elegir un rol.'); return }
      await ensureUserDoc(uid)             // defensa extra por si entra aquí directo
      await setUserRole(uid, rol)
      if (rol === 'shipper') nav('/shipper', { replace: true })
      else nav('/transportador', { replace: true })
    } catch (e) {
      console.error(e)
      setError('No se pudo guardar tu rol. Revisa consola/Firestore.')
    }
  }

  if (loading) return (
    <div className='container'>
      <div className='card'>Cargando…</div>
    </div>
  )

  if (!uid) return (
    <div className='container'>
      <div className='card'>
        <h3>Inicia sesión</h3>
        <p>Debes iniciar sesión para seleccionar tu rol.</p>
      </div>
    </div>
  )

  return (
    <div className='container' style={{display:'grid', gap:16, maxWidth:560}}>
      <div className='card' style={{textAlign:'center', padding:'32px'}}>
        <h2>¿Cómo quieres usar FERCHO?</h2>
        <p>Selecciona tu rol para personalizar la experiencia.</p>
        <div style={{display:'grid', gap:12, marginTop:16}}>
          <button className='btn' onClick={()=>choose('shipper')}>
            Soy Shipper (envío carga)
          </button>
          <button className='btn secondary' onClick={()=>choose('transportador')}>
            Soy Transportador (llevo carga)
          </button>
        </div>
        {error && <p style={{color:'#c00', marginTop:12}}>{error}</p>}
      </div>
    </div>
  )
}
