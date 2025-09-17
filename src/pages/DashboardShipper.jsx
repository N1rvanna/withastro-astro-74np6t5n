// src/pages/DashboardShipper.jsx
import React, { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

// Importa defensivamente (evita crash si el archivo no exporta algo)
let svc = {}
try {
  svc = await import('../services/cargaService.js')
} catch (e) {
  console.error('[DashboardShipper] No se pudo importar servicios:', e)
}

const {
  suscribirCargasDeShipper,
  cambiarEstadoCarga,
  duplicarCarga,
  eliminarCarga
} = svc

const TABS = [
  { key: 'borrador', label: 'Borradores' },
  { key: 'publicada', label: 'Publicadas' },
  { key: 'negociando', label: 'Negociando' },
  { key: 'asignada', label: 'Asignadas' },
  { key: 'en_curso', label: 'En curso' },
  { key: 'entregada', label: 'Entregadas' },
  { key: 'cancelada', label: 'Canceladas' }
]

export default function DashboardShipper() {
  const navigate = useNavigate()
  const shipperId = localStorage.getItem('fercho_uid') || localStorage.getItem('fercho_phone') || 'DEMO_SHIPPER'

  const [tab, setTab] = useState('publicada')
  const [all, setAll] = useState([])
  const [search, setSearch] = useState('')
  const [svcError, setSvcError] = useState('')

  useEffect(() => {
    if (!suscribirCargasDeShipper) { setSvcError('Servicios no disponibles. Revisa imports.'); return }
    const unsub = suscribirCargasDeShipper(shipperId, (arr) => {
      setAll(Array.isArray(arr) ? arr : [])
    })
    return () => unsub && unsub()
  }, [shipperId])

  const filtered = useMemo(() => {
    const byTab = all.filter(c => (c.estado || 'borrador') === tab)
    if (!search.trim()) return byTab
    const q = search.trim().toLowerCase()
    return byTab.filter(c => JSON.stringify(c).toLowerCase().includes(q))
  }, [all, tab, search])

  // Acciones con guardas
  const safeCall = async (fn, ...args) => {
    if (!fn) { alert('Acción no disponible'); return }
    try { await fn(...args) } catch (e) { console.error(e); alert(e?.message || 'Error realizando la acción') }
  }
  const publicar = (c) => safeCall(cambiarEstadoCarga, c.id, 'publicada')
  const despublicar = (c) => safeCall(cambiarEstadoCarga, c.id, 'borrador')
  const cancelar = (c) => confirm('¿Cancelar esta carga?') && safeCall(cambiarEstadoCarga, c.id, 'cancelada')
  const eliminar = (c) => confirm('¿Eliminar definitivamente este borrador?') && safeCall(eliminarCarga, c.id)
  const duplicar = async (c) => { await safeCall(duplicarCarga, c.id); setTab('borrador') }
  const editar = (c) => navigate('/shipper/crear')
  const verOfertas = (c) => navigate(`/ofertas/${c.id}`)
  const verViaje = (c) => navigate(`/viaje/${c.id}`)

  return (
    <div className="container grid">
      <div className="card">
        <div style={{display:'flex', alignItems:'center', justifyContent:'space-between', gap:12, flexWrap:'wrap'}}>
          <h2>Mis envíos</h2>
          <Link to="/shipper/crear"><button className="btn">+ Crear envío</button></Link>
        </div>

        {svcError && <div style={{marginTop:8, color:'crimson'}}>{svcError}</div>}

        <div style={{display:'flex', gap:8, flexWrap:'wrap', marginTop:10}}>
          {TABS.map(t => (
            <button key={t.key} className={`btn ${tab===t.key ? '' : 'ghost'}`} onClick={()=>setTab(t.key)}>
              {t.label}
            </button>
          ))}
        </div>

        <div className="field" style={{marginTop:10}}>
          <input className="input" placeholder="Buscar por ciudad, tipo, notas…" value={search} onChange={e=>setSearch(e.target.value)} />
        </div>
      </div>

      <div className="card">
        <h3>{TABS.find(x=>x.key===tab)?.label}</h3>
        <div className="list">
          {filtered.map(c => (
            <div className="card" key={c.id}>
              <b>{c?.origen?.ciudad || 'Origen'} → {c?.destino?.ciudad || 'Destino'}</b>
              <div style={{display:'flex', gap:6, flexWrap:'wrap', marginTop:8}}>
                {c?.tipoCarga && <span className="pill">{c.tipoCarga}{c.subtipo ? ` · ${c.subtipo}` : ''}</span>}
                {typeof c?.distanciaKm === 'number' && <span className="pill">{c.distanciaKm} km</span>}
                {typeof c?.cantidadCamiones === 'number' && <span className="pill">{c.cantidadCamiones} camión(es)</span>}
                {typeof c?.cantidadPorCamion === 'number' && c?.unidadMedida && (
                  <span className="pill">{c.cantidadPorCamion} {c.unidadMedida} / camión</span>
                )}
              </div>

              <div style={{display:'flex', gap:8, flexWrap:'wrap', marginTop:10}}>
                {tab === 'borrador' && (
                  <>
                    <button className="btn" onClick={()=>publicar(c)}>Publicar</button>
                    <button className="btn secondary" onClick={()=>editar(c)}>Editar</button>
                    <button className="btn ghost" onClick={()=>duplicar(c)}>Duplicar</button>
                    <button className="btn ghost" onClick={()=>eliminar(c)}>Eliminar</button>
                  </>
                )}
                {tab === 'publicada' && (
                  <>
                    <button className="btn" onClick={()=>verOfertas(c)}>Ver ofertas</button>
                    <button className="btn secondary" onClick={()=>despublicar(c)}>Mover a borrador</button>
                    <button className="btn ghost" onClick={()=>duplicar(c)}>Duplicar</button>
                    <button className="btn ghost" onClick={()=>cancelar(c)}>Cancelar</button>
                  </>
                )}
                {tab === 'negociando' && (
                  <>
                    <button className="btn" onClick={()=>verOfertas(c)}>Ver ofertas</button>
                    <button className="btn ghost" onClick={()=>cancelar(c)}>Cancelar</button>
                  </>
                )}
                {tab === 'asignada' && <button className="btn" onClick={()=>verViaje(c)}>Ver viaje</button>}
                {tab === 'en_curso' && <button className="btn" onClick={()=>verViaje(c)}>Seguimiento</button>}
                {tab === 'entregada' && <button className="btn" onClick={()=>duplicar(c)}>Duplicar</button>}
                {tab === 'cancelada' && <button className="btn ghost" onClick={()=>duplicar(c)}>Duplicar</button>}
              </div>
            </div>
          ))}
          {filtered.length === 0 && <div>No hay envíos en esta sección.</div>}
        </div>
      </div>
    </div>
  )
}
