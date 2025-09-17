import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { auth } from '../services/firebaseConfig'
import { updateUser } from '../services/userService'

export default function OnboardingShipper(){
  const nav = useNavigate()
  const [nombre, setNombre] = useState('')
  const [direccionFiscal, setDireccionFiscal] = useState('')
  const [preferencias, setPreferencias] = useState('')

  const guardar = async () => {
    const uid = auth.currentUser?.uid
    if (!uid) { alert('No hay sesión'); return }
    await updateUser(uid, { perfil: { nombre, direccionFiscal, preferencias } })
    nav('/shipper', { replace: true })
  }

  return (
    <div className='container' style={{maxWidth:720}}>
      <div className='card'>
        <h2>Datos del remitente</h2>
        <div className='grid two'>
          <div className='field'><label>Nombre empresa/cliente</label><input className='input' value={nombre} onChange={e=>setNombre(e.target.value)} /></div>
          <div className='field'><label>Dirección fiscal</label><input className='input' value={direccionFiscal} onChange={e=>setDireccionFiscal(e.target.value)} /></div>
        </div>
        <div className='field'><label>Preferencias de envío</label><textarea className='input' value={preferencias} onChange={e=>setPreferencias(e.target.value)} placeholder='Ej: refrigerado, horarios, documentación…' /></div>
        <div style={{marginTop:12}}><button className='btn' onClick={guardar}>Guardar y continuar</button></div>
      </div>
    </div>
  )
}
