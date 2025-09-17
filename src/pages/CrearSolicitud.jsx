// src/pages/CrearSolicitud.jsx
import React, { useEffect, useMemo, useRef, useState } from 'react'
import axios from 'axios'
import Autocomplete from '../components/Autocomplete.jsx'
import MapPicker from '../components/MapPicker.jsx'
import { crearCarga } from '../services/cargaService'
import { TIPOS_CARGA, SUBTIPOS_POR_TIPO, UNIDADES_MEDIDA } from '../constants/cargaOptions.js'

function useDebouncedValue(value, delay = 350) {
  const [v, setV] = useState(value)
  useEffect(() => { const t = setTimeout(() => setV(value), delay); return () => clearTimeout(t) }, [value, delay])
  return v
}

export default function CrearSolicitud() {
  // Autocomplete
  const [query, setQuery] = useState('')
  const debounced = useDebouncedValue(query, 350)
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  // Mapa / puntos / ruta
  const [origin, setOrigin] = useState(null)
  const [dest, setDest] = useState(null)
  const [route, setRoute] = useState(null)
  const [selectMode, setSelectMode] = useState('origin')

  // Formulario
  const [tipo, setTipo] = useState(TIPOS_CARGA[0])
  const [subtipo, setSubtipo] = useState(SUBTIPOS_POR_TIPO[TIPOS_CARGA[0]][0])
  const [camiones, setCamiones] = useState(1)
  const [cantPorCamion, setCantPorCamion] = useState(1)
  const [unidad, setUnidad] = useState(UNIDADES_MEDIDA[0])
  const [info, setInfo] = useState('')
  const [priv, setPriv] = useState('')
  const [tiempoPub, setTiempoPub] = useState(1)
  const [kmExtra, setKmExtra] = useState(0)

  const firstPickDone = useRef(false)

  // Búsqueda (Nominatim + fallback)
  useEffect(() => {
    const fetch = async () => {
      if (debounced.trim().length < 3) { setResults([]); return }
      setLoading(true); setErrorMsg('')
      const q = encodeURIComponent(debounced.trim())
      const nominatimUrl =
        `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=8&accept-language=es&q=${q}&email=tu-correo@ejemplo.com`
      const mapsCoUrl = `https://geocode.maps.co/search?q=${q}&limit=8`
      try {
        const { data } = await axios.get(nominatimUrl)
        if (Array.isArray(data) && data.length) setResults(data)
        else { const { data: d2 } = await axios.get(mapsCoUrl); setResults(Array.isArray(d2) ? d2 : []) }
      } catch {
        try { const { data: d2 } = await axios.get(mapsCoUrl); setResults(Array.isArray(d2) ? d2 : []) }
        catch { setErrorMsg('No se pudo obtener sugerencias.'); setResults([]) }
      } finally { setLoading(false) }
    }
    fetch()
  }, [debounced])

  // Ruta OSRM
  useEffect(() => {
    const run = async () => {
      if (!origin || !dest) { setRoute(null); return }
      try {
        const url = `https://router.project-osrm.org/route/v1/driving/${origin.lon},${origin.lat};${dest.lon},${dest.lat}?overview=full&geometries=geojson`
        const { data } = await axios.get(url)
        if (!data?.routes?.[0]?.geometry?.coordinates) { setRoute(null); return }
        const coords = data.routes[0].geometry.coordinates.map(([lon, lat]) => ({ latitude: lat, longitude: lon }))
        setRoute(coords)
      } catch { setRoute(null) }
    }
    run()
  }, [origin, dest])

  // Autocomplete pick (alternando origen/destino)
  const pick = (item) => {
    const coords = { ciudad: item.display_name, lat: parseFloat(item.lat), lon: parseFloat(item.lon) }
    if (!firstPickDone.current) {
      firstPickDone.current = true
      setOrigin({ ...coords, kmExtra: parseInt(kmExtra) || 0 })
      setSelectMode('dest')
    } else {
      setDest(coords)
      firstPickDone.current = false
      setSelectMode('origin')
    }
    setResults([]); setQuery('')
  }

  // Selección manual en mapa
  const onManualPick = async ({ lat, lon }) => {
    let display = `(${lat.toFixed(5)}, ${lon.toFixed(5)})`
    try {
      const revUrl = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}&accept-language=es&email=tu-correo@ejemplo.com`
      const { data } = await axios.get(revUrl)
      if (data?.display_name) display = data.display_name
    } catch {}
    if (selectMode === 'origin') {
      setOrigin({ ciudad: display, lat, lon, kmExtra: parseInt(kmExtra) || 0 }); setSelectMode('dest')
    } else {
      setDest({ ciudad: display, lat, lon }); setSelectMode('origin')
    }
  }

  // Popups del mapa
  const onSetOrigin = async ({ lat, lon, ciudad }) => {
    let name = ciudad
    if (!name) {
      try {
        const revUrl = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}&accept-language=es&email=tu-correo@ejemplo.com`
        const { data } = await axios.get(revUrl)
        name = data?.display_name || name
      } catch {}
    }
    setOrigin({ ciudad: name || `(${lat.toFixed(5)}, ${lon.toFixed(5)})`, lat, lon, kmExtra: parseInt(kmExtra) || 0 })
  }
  const onSetDest = async ({ lat, lon, ciudad }) => {
    let name = ciudad
    if (!name) {
      try {
        const revUrl = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}&accept-language=es&email=tu-correo@ejemplo.com`
        const { data } = await axios.get(revUrl)
        name = data?.display_name || name
      } catch {}
    }
    setDest({ ciudad: name || `(${lat.toFixed(5)}, ${lon.toFixed(5)})`, lat, lon })
  }
  const onClearOrigin = () => { setOrigin(null); setRoute(null) }
  const onClearDest   = () => { setDest(null); setRoute(null) }
  const onSwap = () => {
    if (!origin && !dest) return
    const newOrigin = dest ? { ...dest } : null
    const newDest = origin ? { ...origin } : null
    const km = origin?.kmExtra ?? 0
    if (newOrigin) newOrigin.kmExtra = km
    if (newDest && 'kmExtra' in newDest) delete newDest.kmExtra
    setOrigin(newOrigin)
    setDest(newDest)
  }

  // Distancia (km) a partir de la ruta
  const distanciaKm = useMemo(() => {
    if (!route || route.length < 2) return null
    let d = 0
    for (let i = 1; i < route.length; i++) {
      const a = route[i - 1], b = route[i]
      const R = 6371
      const dLat = (b.latitude - a.latitude) * Math.PI / 180
      const dLon = (b.longitude - a.longitude) * Math.PI / 180
      const lat1 = a.latitude * Math.PI / 180
      const lat2 = b.latitude * Math.PI / 180
      const sinDLat = Math.sin(dLat / 2), sinDLon = Math.sin(dLon / 2)
      const c = 2 * Math.asin(Math.sqrt(sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLon * sinDLon))
      d += R * c
    }
    return Math.round(d)
  }, [route])

  // Cuando cambia "tipo", reiniciar subtipo
  useEffect(() => {
    const list = SUBTIPOS_POR_TIPO[tipo] || []
    if (!list.includes(subtipo)) setSubtipo(list[0] || '')
  }, [tipo])

  // Validación mínima
  const validar = () => {
    const errores = []
    if (!origin || !dest) errores.push('Selecciona origen y destino.')
    if (!tipo) errores.push('Selecciona tipo de carga.')
    if (!subtipo) errores.push('Selecciona subtipo.')
    if (!(parseInt(camiones) > 0)) errores.push('Ingresa una cantidad de camiones válida.')
    if (!(parseFloat(cantPorCamion) > 0)) errores.push('Ingresa cantidad por camión válida.')
    if (!unidad) errores.push('Selecciona unidad de medida.')
    return errores
  }

  const publish = async () => {
    const errs = validar()
    if (errs.length) return alert(errs.join('\n'))

    try {
      const id = await crearCarga({
        shipperId: 'DEMO_SHIPPER',
        origen: origin,
        destino: dest,
        tipoCarga: tipo,
        subtipo,
        cantidadCamiones: parseInt(camiones) || 1,
        cantidadPorCamion: parseFloat(cantPorCamion) || 0,
        unidadMedida: unidad,
        infoAdicional: info?.trim() || '',
        comentariosPrivados: priv?.trim() || '',
        tiempoPublicacionDias: parseInt(tiempoPub) || 1,
        distanciaKm: distanciaKm ?? null
      })
      alert('Carga publicada: ' + id)
      // Reset básico
      setOrigin(null); setDest(null); setRoute(null)
      setInfo(''); setPriv('')
    } catch { alert('Error publicando carga') }
  }

  return (
    <div className='container grid'>
      <div className='card'>
        <h2>Crear Solicitud</h2>

        {/* Selector de modo para clic en mapa */}
        <div style={{ display:'flex', gap:8, alignItems:'center', marginBottom:8 }}>
          <span className='pill'>Seleccionar en mapa:</span>
          <button className='btn' style={{ opacity: selectMode === 'origin' ? 1 : 0.7 }} onClick={() => setSelectMode('origin')}>Origen</button>
          <button className='btn secondary' style={{ opacity: selectMode === 'dest' ? 1 : 0.7 }} onClick={() => setSelectMode('dest')}>Destino</button>
          <small style={{ marginLeft: 8 }}>Tip: también puedes usar el buscador.</small>
        </div>

        {/* Autocomplete */}
        <div className='field'>
          <label>Buscar ciudad</label>
          <Autocomplete value={query} onChange={setQuery} items={results} onSelect={pick} />
          {loading && <small>Buscando…</small>}
          {errorMsg && <small style={{ color: 'red' }}>{errorMsg}</small>}
        </div>

        {/* Mapa con popups y acciones extra */}
        <div style={{ margin: '12px 0' }}>
          <MapPicker
            origin={origin}
            dest={dest}
            route={route}
            manualPickEnabled={true}
            onManualPick={onManualPick}
            onSetOrigin={onSetOrigin}
            onSetDest={onSetDest}
            onClearOrigin={onClearOrigin}
            onClearDest={onClearDest}
            onSwap={onSwap}
          />
        </div>

        {distanciaKm != null && <div className='pill'>Distancia: {distanciaKm} km</div>}

        {/* --- Campos NUEVOS / ajustados --- */}
        <div className='grid two'>
          <div className='field'>
            <label>Km extra (área rural)</label>
            <input className='input' type='number' value={kmExtra} onChange={e=>setKmExtra(e.target.value)} />
          </div>

          <div className='field'>
            <label>Tipo de carga</label>
            <select className='input' value={tipo} onChange={e=>setTipo(e.target.value)}>
              {TIPOS_CARGA.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          <div className='field'>
            <label>Subtipo</label>
            <select className='input' value={subtipo} onChange={e=>setSubtipo(e.target.value)}>
              {(SUBTIPOS_POR_TIPO[tipo] || []).map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div className='field'>
            <label>Cantidad de camiones</label>
            <input className='input' type='number' min={1} value={camiones} onChange={e=>setCamiones(e.target.value)} />
          </div>

          <div className='field'>
            <label>Cantidad por camión</label>
            <input className='input' type='number' step='0.01' min={0} value={cantPorCamion} onChange={e=>setCantPorCamion(e.target.value)} />
          </div>

          <div className='field'>
            <label>Unidad de medida</label>
            <select className='input' value={unidad} onChange={e=>setUnidad(e.target.value)}>
              {UNIDADES_MEDIDA.map(u => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
        </div>

        <div className='field'>
          <label>Info adicional</label>
          <textarea className='input' value={info} onChange={e=>setInfo(e.target.value)} placeholder='Instrucciones, requisitos, horarios…' />
        </div>

        <div className='field'>
          <label>Comentarios privados (solo para quien acepte) </label>
          <textarea className='input' value={priv} onChange={e=>setPriv(e.target.value)} placeholder='Notas privadas, contacto de cargue, etc.' />
        </div>

        <div className='field'>
          <label>Tiempo de publicación (días)</label>
          <input className='input' type='number' min={1} max={3} value={tiempoPub} onChange={e=>setTiempoPub(e.target.value)} />
          <small>Se ocultará automáticamente pasado el tiempo.</small>
        </div>

        <button className='btn' onClick={publish} style={{ marginTop: 12 }}>Publicar carga</button>
      </div>
    </div>
  )
}
