import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { auth } from '../services/firebaseConfig'
import { updateUser } from '../services/userService'

export default function OnboardingTransportador(){
  const nav = useNavigate()
  const [nombre, setNombre] = useState('')
  const [placa, setPlaca] = useState('')
  const [tipoVehiculo, setTipoVehiculo] = useState('tracto')
  const [capacidad, setCapacidad] = useState('')
  const [unidad, setUnidad] = useState('toneladas')
  const [fotoUrl, setFotoUrl] = useState('')
  const [docsUrl, setDocsUrl] = useState('')

  const guardar = async () => {
    const uid = auth.currentUser?.uid
    if (!uid) { alert('No hay sesión'); return }
    await updateUser(uid, {
      perfil: { nombre, placa, tipoVehiculo, capacidad: parseFloat(capacidad)||0, unidad, fotoUrl, docsUrl }
    })
    nav('/transportador', { replace: true })
  }

  return (
    <div className='container' style={{maxWidth:720}}>
      <div className='card'>
        <h2>Tu vehículo</h2>
        <div className='grid two'>
          <div className='field'><label>Nombre</label><input className='input' value={nombre} onChange={e=>setNombre(e.target.value)} /></div>
          <div className='field'><label>Placa</label><input className='input' value={placa} onChange={e=>setPlaca(e.target.value)} /></div>
          <div className='field'>
            <label>Tipo de vehículo</label>
            <select className='input' value={tipoVehiculo} onChange={e=>setTipoVehiculo(e.target.value)}>
              <option value='tracto'>Tracto</option>
              <option value='remolque'>Remolque</option>
              <option value='plataforma'>Plataforma</option>
            </select>
          </div>
          <div className='field'><label>Capacidad</label><input className='input' value={capacidad} onChange={e=>setCapacidad(e.target.value)} placeholder='ej: 30' /></div>
          <div className='field'>
            <label>Unidad</label>
            <select className='input' value={unidad} onChange={e=>setUnidad(e.target.value)}>
              <option value='toneladas'>Toneladas</option>
              <option value='m3'>m³</option>
            </select>
          </div>
          <div className='field'><label>Foto del vehículo (URL)</label><input className='input' value={fotoUrl} onChange={e=>setFotoUrl(e.target.value)} placeholder='https://…' /></div>
          <div className='field'><label>Documentos (URL) — opcional</label><input className='input' value={docsUrl} onChange={e=>setDocsUrl(e.target.value)} placeholder='https://…' /></div>
        </div>
        <div style={{marginTop:12}}><button className='btn' onClick={guardar}>Guardar y continuar</button></div>
      </div>
    </div>
  )
}
