import React, { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '../services/firebaseConfig'
import { getUser } from '../services/userService'

export default function RoleGate({ allow = [], children }) {
  const [loading, setLoading] = useState(true)
  const [uid, setUid] = useState(null)
  const [role, setRole] = useState(null)

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      if (!u) { setUid(null); setRole(null); setLoading(false); return }
      setUid(u.uid)
      try { const user = await getUser(u.uid); setRole(user?.rol || null) }
      finally { setLoading(false) }
    })
    return unsub
  }, [])

  if (loading) return <div className='container'><div className='card'>Cargando…</div></div>
  if (!uid) return <Navigate to='/phone' replace />
  if (!role) return <Navigate to='/phone' replace />
  if (!allow.includes(role)) {
    return <Navigate to={role === 'shipper' ? '/shipper' : '/transportador'} replace />
  }
  return <>{children}</>
}
