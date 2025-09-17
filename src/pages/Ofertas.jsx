import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { crearOferta, suscribirOfertasDeCarga, actualizarOferta } from '../services/ofertaService'
export default function Ofertas(){
  const { cargaId } = useParams()
  const [items,setItems] = useState([])
  const [precio,setPrecio] = useState('')
  const [tiempo,setTiempo] = useState('')
  useEffect(()=>{ const unsub = suscribirOfertasDeCarga(cargaId, setItems); return unsub }, [cargaId])
  const submit = async ()=>{
    await crearOferta({cargaId, transportadorId:'DEMO_TRANSP', precio:parseInt(precio), tiempoEstimadoHoras:parseInt(tiempo), comentarios:'Lista para salir'})
    setPrecio(''); setTiempo('')
  }
  return (
    <div className='container'>
      <div className='card'>
        <h2>Ofertas para carga {cargaId}</h2>
        <div className='grid two'>
          <input className='input' placeholder='Precio' value={precio} onChange={e=>setPrecio(e.target.value)} />
          <input className='input' placeholder='Tiempo (h)' value={tiempo} onChange={e=>setTiempo(e.target.value)} />
        </div>
        <div style={{marginTop:10}}><button className='btn' onClick={submit}>Enviar oferta</button></div>
      </div>
      <div className='list' style={{marginTop:16}}>
        {items.map(o=> (
          <div className='card' key={o.id}>
            <b>${o.precio}</b> — {o.tiempoEstimadoHoras}h — {o.comentarios} — <i>{o.estado}</i>
            {o.estado==='pendiente' && (
              <div style={{display:'flex', gap:8, marginTop:8}}>
                <button className='btn secondary' onClick={()=>actualizarOferta(o.id, 'aceptada')}>Aceptar</button>
                <button className='btn ghost' onClick={()=>actualizarOferta(o.id, 'rechazada')}>Rechazar</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}