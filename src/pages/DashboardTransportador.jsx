import React, { useEffect, useMemo, useState } from 'react'
import { suscribirCargasPublicadas, crearCarga, leerUnaPublicada } from '../services/cargaService'
import { Link } from 'react-router-dom'
import ClusterMap from '../components/ClusterMap.jsx'
import FiltersBar from '../components/FiltersBar.jsx'
import { haversineKm } from '../utils/geo'

const norm = (s) => String(s || '').trim().toLowerCase()

export default function DashboardTransportador(){
  const [cargas, setCargas] = useState([])

  // Filtros
  const [selectedType, setSelectedType] = useState('all')
  const [maxDistanceKm, setMaxDistanceKm] = useState('any')
  const [userLocation, setUserLocation] = useState(null)

  const [counts, setCounts] = useState({ total: 0, afterType: 0, afterDistance: 0 })

  useEffect(() => {
    const unsub = suscribirCargasPublicadas(arr => {
      const cleaned = arr.map(c => ({
        ...c,
        origen: c.origen ? {
          ...c.origen,
          lat: typeof c.origen.lat === 'string' ? parseFloat(c.origen.lat) : c.origen.lat,
          lon: typeof c.origen.lon === 'string' ? parseFloat(c.origen.lon) : c.origen.lon,
        } : c.origen
      }))
      setCargas(cleaned)
    })
    return unsub
  }, [])

  const filtered = useMemo(() => {
    const total = cargas.length
    const byType = cargas.filter(c => selectedType === 'all' ? true : norm(c?.tipoCarga) === norm(selectedType))
    const afterType = byType.length
    const byDistance = byType.filter(c => {
      if (maxDistanceKm === 'any' || !userLocation) return true
      const o = c?.origen
      if (!o || typeof o.lat !== 'number' || typeof o.lon !== 'number') return false
      const d = haversineKm({ lat: userLocation.lat, lon: userLocation.lon }, { lat: o.lat, lon: o.lon })
      return d <= Number(maxDistanceKm)
    })
    const afterDistance = byDistance.length
    setCounts({ total, afterType, afterDistance })
    return byDistance
  }, [cargas, selectedType, maxDistanceKm, userLocation])

  const resetFilters = () => {
    setSelectedType('all'); setMaxDistanceKm('any'); setUserLocation(null)
  }

  // ---- Botones de diagnóstico ----
  const crearDemo = async () => {
    try {
      const id = await crearCarga({
        shipperId: 'DEMO_SHIPPER',
        tipoCarga: 'Cargas generales',
        origen: { lat: 4.65, lon: -74.1, ciudad: 'Bogotá' },
        destino: { lat: 6.2442, lon: -75.5812, ciudad: 'Medellín' },
        distanciaKm: 420
      })
      alert('Carga demo creada: ' + id)
    } catch (e) { alert('Error crear demo: ' + (e?.message || String(e))) }
  }

  const probarLectura = async () => {
    try {
      const docs = await leerUnaPublicada()
      alert('leerUnaPublicada() retornó: ' + docs.length + ' doc(s)')
      console.log('Docs ejemplo:', docs)
    } catch (e) { alert('Error leerUnaPublicada: ' + (e?.message || String(e))) }
  }
  // --------------------------------

  return (
    <div className='container grid'>
      <div className='card'>
        <h2>Transportador</h2>
        <p>Visualiza cargas cercanas y oferta rápidamente.</p>

        <div style={{display:'flex', gap:8, flexWrap:'wrap', marginTop:8}}>
          {selectedType !== 'all' && <span className='pill'>Tipo: {selectedType}</span>}
          {maxDistanceKm !== 'any' && <span className='pill'>≤ {maxDistanceKm} km</span>}
          {userLocation && <span className='pill'>Ubicación activa</span>}
          {(selectedType !== 'all' || maxDistanceKm !== 'any' || userLocation) && (
            <button className='btn ghost' onClick={resetFilters}>Restablecer filtros</button>
          )}
          {/* Botones debug */}
          <button className='btn ghost' onClick={crearDemo}>[Debug] Crear carga demo</button>
          <button className='btn ghost' onClick={probarLectura}>[Debug] Probar lectura</button>
        </div>

        <small style={{color:'#555'}}>Total: {counts.total} · Tras tipo: {counts.afterType} · Tras distancia: {counts.afterDistance}</small>
      </div>

      <FiltersBar
        selectedType={selectedType}
        onChangeType={setSelectedType}
        maxDistanceKm={maxDistanceKm}
        onChangeMaxDistance={setMaxDistanceKm}
        userLocation={userLocation}
        onSetUserLocation={setUserLocation}
        onClearLocation={()=>setUserLocation(null)}
      />

      <div className='card'>
        <h3>Mapa de cargas (clustering)</h3>
        <ClusterMap items={filtered} height={420} />
      </div>

      <div className='card'>
        <h3>Listado</h3>
        <div className='list'>
          {filtered.map(c=>(
            <div className='card' key={c.id}>
              <b>{c?.origen?.ciudad || 'Origen'} → {c?.destino?.ciudad || 'Destino'}</b>
              {typeof c?.distanciaKm === 'number' && <div className='pill'>{c.distanciaKm} km</div>}
              {c?.tipoCarga && <div className='pill'>{c.tipoCarga}</div>}
              <div style={{marginTop:8}}>
                <Link to={'/ofertas/'+c.id}><button className='btn'>Ver/Ofertar</button></Link>
              </div>
            </div>
          ))}
          {filtered.length===0 && (
            <div>
              No hay cargas que cumplan los filtros.<br/>
              <button className='btn ghost' onClick={resetFilters} style={{marginTop:8}}>Restablecer filtros</button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
