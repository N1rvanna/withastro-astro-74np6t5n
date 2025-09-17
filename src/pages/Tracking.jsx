import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { MapContainer, TileLayer, Marker } from 'react-leaflet'
import { suscribirViaje } from '../services/viajeService'
import L from 'leaflet'
const pin = new L.Icon({iconUrl:'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png', iconSize:[25,41], iconAnchor:[12,41]})
export default function Tracking(){
  const { viajeId } = useParams()
  const [viaje, setViaje] = useState(null)
  useEffect(()=>{ const unsub = suscribirViaje(viajeId, setViaje); return unsub }, [viajeId])
  const lat = viaje?.ubicacionActual?.lat || 4.711
  const lon = viaje?.ubicacionActual?.lon || -74.0721
  return (
    <div className='container'>
      <div className='card'>
        <h2>Tracking: {viajeId}</h2>
        <MapContainer center={[lat,lon]} zoom={7} style={{height:400, borderRadius:16}}>
          <TileLayer url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png' />
          {viaje?.ubicacionActual && <Marker position={[lat,lon]} icon={pin} />}
        </MapContainer>
      </div>
    </div>
  )
}