import React, { useState } from 'react'
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth'
import { useNavigate } from 'react-router-dom'
import { auth } from '../services/firebaseConfig'
import { ensureUserDoc, getUserRole } from '../services/userService'

export default function Register(){
  const [email,setEmail] = useState('')
  const [password,setPassword] = useState('')
  const [mode,setMode] = useState('login')
  const nav = useNavigate()

  const submit = async ()=>{
    try {
      if(mode==='login') {
        await signInWithEmailAndPassword(auth,email,password)
      } else {
        const cred = await createUserWithEmailAndPassword(auth,email,password)
        await ensureUserDoc(cred.user.uid, { email })
      }
      const uid = auth.currentUser?.uid
      if (!uid) { alert('Error al autenticar'); return }
      await ensureUserDoc(uid, { email })
      const rol = await getUserRole(uid)
      if (!rol) nav('/rol', { replace: true })
      else nav(rol === 'shipper' ? '/shipper' : '/transportador', { replace: true })
    } catch(err){
      console.error(err)
      alert(err.message)
    }
  }

  return (
    <div className='container grid'>
      <div className='card'>
        <h2>{mode==='login'?'Iniciar sesión':'Crear cuenta'}</h2>
        <div className='grid'>
          <div className='field'>
            <label>Correo</label>
            <input className='input' value={email} onChange={e=>setEmail(e.target.value)}/>
          </div>
          <div className='field'>
            <label>Contraseña</label>
            <input className='input' type='password' value={password} onChange={e=>setPassword(e.target.value)}/>
          </div>
        </div>
        <div style={{display:'flex', gap:8, marginTop:12}}>
          <button className='btn' onClick={submit}>{mode==='login'?'Entrar':'Registrarme'}</button>
          <button className='btn ghost' onClick={()=>setMode(mode==='login'?'register':'login')}>
            {mode==='login'?'Crear cuenta':'Ya tengo cuenta'}
          </button>
        </div>
      </div>
      <div className='card'>
        <h3>Roles</h3>
        <p>Al entrar, pasarás por una pantalla para elegir entre <b>Shipper</b> o <b>Transportador</b>.</p>
      </div>
    </div>
  )
}

