import React, { useState } from 'react'
import { useParams } from 'react-router-dom'
import { crearCalificacion } from '../services/calificacionService'
export default function Calificacion(){
  const { viajeId } = useParams()
  const [destinoId, setDestinoId] = useState('USER_DEST')
  const [autorId, setAutorId] = useState('USER_AUTOR')
  const [rating, setRating] = useState('')
  const [comentario, setComentario] = useState('')
  const enviar = async ()=>{
    const valor = parseInt(rating)
    if(!valor || valor<1 || valor>5) { alert('Calificación 1 a 5'); return }
    await crearCalificacion({ viajeId, destinoId, autorId, rating: valor, comentario })
    alert('Gracias por calificar')
  }
  return (
    <div className='container'>
      <div className='card'>
        <h2>Calificar viaje {viajeId}</h2>
        <div className='grid two'>
          <input className='input' placeholder='Destino ID' value={destinoId} onChange={e=>setDestinoId(e.target.value)} />
          <input className='input' placeholder='Autor ID' value={autorId} onChange={e=>setAutorId(e.target.value)} />
          <input className='input' placeholder='Puntaje (1-5)' value={rating} onChange={e=>setRating(e.target.value)} />
        </div>
        <div className='field' style={{marginTop:10}}>
          <label>Comentario</label>
          <textarea className='input' value={comentario} onChange={e=>setComentario(e.target.value)} />
        </div>
        <div style={{marginTop:10}}><button className='btn' onClick={enviar}>Enviar</button></div>
      </div>
    </div>
  )
}