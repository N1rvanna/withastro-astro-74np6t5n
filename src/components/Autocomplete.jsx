// src/components/Autocomplete.jsx
import React from 'react'

export default function Autocomplete({ value, onChange, items = [], onSelect }) {
  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <input
        className='input'
        placeholder='Buscar ciudad'
        value={value}
        onChange={e => onChange(e.target.value)}
        autoComplete='off'
        style={{ width: '100%' }}
      />
      {items.length > 0 && (
        <div
          style={{
            position: 'absolute',
            zIndex: 9999,
            background: '#fff',
            width: '100%',
            border: '1px solid #eee',
            borderRadius: 10,
            marginTop: 6,
            maxHeight: 220,
            overflowY: 'auto',
            boxShadow: '0 8px 24px rgba(0,0,0,0.08)'
          }}
        >
          {items.map((it, idx) => (
            <div
              key={idx}
              style={{ padding: '10px 12px', cursor: 'pointer', borderBottom: '1px solid #f0f0f0' }}
              onMouseDown={e => e.preventDefault()} // evita perder foco
              onClick={() => onSelect(it)}
            >
              {it.display_name || it.displayName}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

