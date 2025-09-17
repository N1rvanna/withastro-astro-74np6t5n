import React, { useMemo } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import MarkerClusterGroup from 'react-leaflet-cluster'
import L from 'leaflet'
import { Link } from 'react-router-dom'

const truckIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-gold.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
})

function FitToPoints({ points }) {
  const map = useMap()
  const bounds = useMemo(() => {
    const pts = points.filter(p=>typeof p.lat==='number'&&typeof p.lon==='number').map(p=>[p.lat,p.lon])
    return pts.length ? L.latLngBounds(pts) : null
  }, [points])
  React.useEffect(()=>{ if (bounds) map.fitBounds(bounds, { padding:[40,40] }) }, [bounds, map])
  return null
}

export default function ClusterMap({ items = [], height = 420 }) {
  const points = items
    .filter(c => c?.origen?.lat && c?.origen?.lon)
    .map(c => ({
      id: c.id, lat: Number(c.origen.lat), lon: Number(c.origen.lon),
      ciudad: c.origen.ciudad, destino: c.destino?.ciudad,
      distanciaKm: c.distanciaKm, tipoCarga: c.tipoCarga
    }))
  const defaultCenter = [4.711, -74.0721]

  const iconCreateFunction = (cluster) => {
    const count = cluster.getChildCount()
    const size = count < 10 ? 'small' : count < 50 ? 'medium' : 'large'
    return L.divIcon({
      html: `<div class="cluster-badge ${size}">${count}</div>`,
      className: 'custom-cluster-icon',
      iconSize: L.point(40, 40, true)
    })
  }

  return (
    <div style={{ width:'100%', height }}>
      <MapContainer center={defaultCenter} zoom={6} style={{ width:'100%', height:'100%', borderRadius:16 }} scrollWheelZoom>
        <TileLayer url='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png' attribution='&copy; OpenStreetMap' />
        <FitToPoints points={points} />
        <MarkerClusterGroup
          chunkedLoading
          iconCreateFunction={iconCreateFunction}
          showCoverageOnHover={false}
          spiderLegPolylineOptions={{ weight:1, opacity:0.6 }}
        >
          {points.map(p => (
            <Marker key={p.id} position={[p.lat, p.lon]} icon={truckIcon}>
              <Popup>
                <div style={{minWidth: 220}}>
                  <div style={{fontWeight:700, marginBottom:6}}>
                    {p.ciudad || 'Origen'} → {p.destino || 'Destino'}
                  </div>
                  <div style={{fontSize:12, color:'#444', marginBottom:8}}>
                    {p.tipoCarga ? <>Tipo: {p.tipoCarga}<br/></> : null}
                    {typeof p.distanciaKm === 'number' ? <>Distancia aprox: {p.distanciaKm} km<br/></> : null}
                    ({p.lat.toFixed(5)}, {p.lon.toFixed(5)})
                  </div>
                  <Link to={`/ofertas/${p.id}`}><button className='btn'>Ver / Ofertar</button></Link>
                </div>
              </Popup>
            </Marker>
          ))}
        </MarkerClusterGroup>
      </MapContainer>

      <style>{`
        .custom-cluster-icon { background: transparent; border: none; }
        .cluster-badge {
          display:flex; align-items:center; justify-content:center;
          border-radius: 999px; color:#fff; font-weight:700;
          box-shadow: 0 6px 18px rgba(0,0,0,.18); border:2px solid rgba(255,255,255,.9);
        }
        .cluster-badge.small  { width:32px; height:32px; font-size:12px; background:#3b82f6; }
        .cluster-badge.medium { width:38px; height:38px; font-size:13px; background:#6366f1; }
        .cluster-badge.large  { width:44px; height:44px; font-size:14px; background:#8b5cf6; }
      `}</style>
    </div>
  )
}
