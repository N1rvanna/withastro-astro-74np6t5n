import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { signInAnonymously } from 'firebase/auth'
import { auth } from '../services/firebaseConfig'
import { ensureUserDoc, setUserRole } from '../services/userService'

export default function PhoneRegister(){
  const [phone, setPhone] = useState('')
  const nav = useNavigate()

  const pickRole = async (rol) => {
    try {
      if (!auth.currentUser) await signInAnonymously(auth)
      const uid = auth.currentUser?.uid
      if (!uid) { alert('No se pudo autenticar'); return }
      await ensureUserDoc(uid, { phone })
      await setUserRole(uid, rol)
      nav(rol === 'transportador' ? '/onboarding/transportador' : '/onboarding/shipper', { replace:true })
    } catch (e) {
      console.error(e); alert('No se pudo continuar. Revisa consola.')
    }
  }

  return (
    <div className='container' style={{maxWidth:520}}>
      <div className='card'>
        <h2>Bienvenido a FERCHO</h2>
        <p>Ingresa tu número de celular (sin verificación por ahora):</p>
        <input className='input' placeholder='+57 3XX XXX XXXX'
          value={phone} onChange={e=>setPhone(e.target.value)} />
        <div style={{marginTop:16}}>
          <div style={{fontWeight:700, marginBottom:8}}>¿Cómo quieres usar FERCHO?</div>
          <div style={{display:'grid', gap:10}}>
            <button className='btn secondary' onClick={()=>pickRole('transportador')}>Soy Transportador</button>
            <button className='btn' onClick={()=>pickRole('shipper')}>Necesito enviar carga</button>
          </div>
        </div>
      </div>
    </div>
  )
}
