// src/components/MapPicker.jsx
import React, { useMemo } from 'react'
import { MapContainer, TileLayer, Marker, Polyline, useMap, useMapEvents, Popup } from 'react-leaflet'
import L from 'leaflet'

// Iconos
const originIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-blue.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
})
const destIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
})

function FitBounds({ origin, dest, route }) {
  const map = useMap()
  const bounds = useMemo(() => {
    const pts = []
    if (origin?.lat && origin?.lon) pts.push([origin.lat, origin.lon])
    if (dest?.lat && dest?.lon) pts.push([dest.lat, dest.lon])
    if (Array.isArray(route) && route.length) {
      route.forEach(p => {
        if (typeof p.latitude === 'number' && typeof p.longitude === 'number') {
          pts.push([p.latitude, p.longitude])
        }
      })
    }
    return pts.length ? L.latLngBounds(pts) : null
  }, [origin, dest, route])

  React.useEffect(() => {
    if (bounds) map.fitBounds(bounds, { padding: [40, 40] })
  }, [bounds, map])

  return null
}

function ClickPicker({ enabled, onManualPick }) {
  useMapEvents({
    click(e) {
      if (!enabled || !onManualPick) return
      const { lat, lng } = e.latlng
      onManualPick({ lat, lon: lng })
    }
  })
  return null
}

/**
 * Props:
 *  - origin, dest, route (ver versiones previas)
 *  - manualPickEnabled, onManualPick
 *  - onSetOrigin({lat, lon, ciudad?}), onSetDest({lat, lon, ciudad?})
 *  - onClearOrigin(), onClearDest(), onSwap()
 */
export default function MapPicker({
  origin,
  dest,
  route,
  manualPickEnabled = false,
  onManualPick,
  onSetOrigin,
  onSetDest,
  onClearOrigin,
  onClearDest,
  onSwap
}) {
  const defaultCenter = [4.711, -74.0721]
  const hasAnyPoint = !!(origin || dest || (route && route.length))

  return (
    <MapContainer
      center={defaultCenter}
      zoom={hasAnyPoint ? 6 : 5}
      style={{ height: 400, width: '100%', borderRadius: 16 }}
      scrollWheelZoom
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; OpenStreetMap'
      />

      <FitBounds origin={origin} dest={dest} route={route} />
      <ClickPicker enabled={manualPickEnabled} onManualPick={onManualPick} />

      {/* Marcador Origen */}
      {origin?.lat && origin?.lon && (
        <Marker position={[origin.lat, origin.lon]} icon={originIcon}>
          <Popup>
            <div style={{minWidth: 220}}>
              <div style={{fontWeight:700, marginBottom:6}}>Origen</div>
              <div style={{fontSize:12, color:'#444', marginBottom:8}}>
                {origin.ciudad || 'Coordenadas'}
                <br/>
                ({origin.lat.toFixed(5)}, {origin.lon.toFixed(5)})
                {typeof origin.kmExtra === 'number' ? <><br/>Km extra: {origin.kmExtra}</> : null}
              </div>
              <div style={{display:'grid', gap:8}}>
                <button className='btn' onClick={() => onSetOrigin && onSetOrigin({ lat: origin.lat, lon: origin.lon, ciudad: origin.ciudad })}>
                  Usar como Origen
                </button>
                <button className='btn secondary' onClick={() => onSetDest && onSetDest({ lat: origin.lat, lon: origin.lon, ciudad: origin.ciudad })}>
                  Usar como Destino
                </button>
                <button className='btn ghost' onClick={() => onSwap && onSwap()}>
                  Intercambiar Origen ↔ Destino
                </button>
                <button className='btn ghost' onClick={() => onClearOrigin && onClearOrigin()}>
                  Borrar este punto
                </button>
              </div>
            </div>
          </Popup>
        </Marker>
      )}

      {/* Marcador Destino */}
      {dest?.lat && dest?.lon && (
        <Marker position={[dest.lat, dest.lon]} icon={destIcon}>
          <Popup>
            <div style={{minWidth: 220}}>
              <div style={{fontWeight:700, marginBottom:6}}>Destino</div>
              <div style={{fontSize:12, color:'#444', marginBottom:8}}>
                {dest.ciudad || 'Coordenadas'}
                <br/>
                ({dest.lat.toFixed(5)}, {dest.lon.toFixed(5)})
              </div>
              <div style={{display:'grid', gap:8}}>
                <button className='btn' onClick={() => onSetOrigin && onSetOrigin({ lat: dest.lat, lon: dest.lon, ciudad: dest.ciudad })}>
                  Usar como Origen
                </button>
                <button className='btn secondary' onClick={() => onSetDest && onSetDest({ lat: dest.lat, lon: dest.lon, ciudad: dest.ciudad })}>
                  Usar como Destino
                </button>
                <button className='btn ghost' onClick={() => onSwap && onSwap()}>
                  Intercambiar Origen ↔ Destino
                </button>
                <button className='btn ghost' onClick={() => onClearDest && onClearDest()}>
                  Borrar este punto
                </button>
              </div>
            </div>
          </Popup>
        </Marker>
      )}

      {/* Ruta */}
      {Array.isArray(route) && route.length > 1 && (
        <Polyline positions={route.map(p => [p.latitude, p.longitude])} />
      )}
    </MapContainer>
  )
}
