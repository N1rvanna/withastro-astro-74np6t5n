import React, { useState } from 'react'

const TIPOS = ['Animales vivos','Cargas generales','Contenedores','Granel','Maquinarias','Pelletizados']
const DISTANCES = [
  { label: 'Cualquier distancia', value: 'any' },
  { label: '≤ 25 km', value: 25 }, { label: '≤ 50 km', value: 50 },
  { label: '≤ 100 km', value: 100 }, { label: '≤ 200 km', value: 200 },
  { label: '≤ 500 km', value: 500 }
]

export default function FiltersBar({
  selectedType = 'all', onChangeType,
  maxDistanceKm = 'any', onChangeMaxDistance,
  userLocation, onSetUserLocation, onClearLocation
}) {
  const [locStatus, setLocStatus] = useState('')

  const getLocation = () => {
    if (!('geolocation' in navigator)) { setLocStatus('Geolocalización no soportada.'); return }
    setLocStatus('Obteniendo ubicación…')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onSetUserLocation?.({ lat: pos.coords.latitude, lon: pos.coords.longitude })
        setLocStatus('Ubicación establecida ✓'); setTimeout(()=>setLocStatus(''), 2000)
      },
      (err) => { console.error(err); setLocStatus('No se pudo obtener la ubicación.') },
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  return (
    <div className='card' style={{display:'grid', gap:12}}>
      <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:12}}>
        <div className='field'>
          <label>Tipo de carga</label>
          <select className='input' value={selectedType} onChange={e=>onChangeType?.(e.target.value)}>
            <option value='all'>Todos</option>
            {TIPOS.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div className='field'>
          <label>Rango de distancia</label>
          <select
            className='input'
            value={String(maxDistanceKm)}
            onChange={(e)=>onChangeMaxDistance?.(e.target.value==='any'?'any':parseInt(e.target.value))}
          >
            {DISTANCES.map(d => <option key={d.label} value={String(d.value)}>{d.label}</option>)}
          </select>
          <small>Desde tu ubicación al <b>origen</b>.</small>
        </div>
      </div>

      <div style={{display:'flex', gap:8, alignItems:'center', flexWrap:'wrap'}}>
        <button className='btn' onClick={getLocation}>Usar mi ubicación</button>
        <button className='btn ghost' onClick={()=>onClearLocation?.()} disabled={!userLocation}>Quitar ubicación</button>
        {userLocation && <span className='pill'>Lat: {userLocation.lat.toFixed(4)} Lon: {userLocation.lon.toFixed(4)}</span>}
        {locStatus && <small>{locStatus}</small>}
      </div>
    </div>
  )
}
