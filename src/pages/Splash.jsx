import React, { useEffect, useRef } from "react"
import { useNavigate, Link } from "react-router-dom"

export default function SplashScreen() {
  const navigate = useNavigate()
  const timerRef = useRef(null)

  // Ajusta el tiempo de autoredirección (ms). Si no quieres autoredirección, ponlo en 0.
  const AUTO_REDIRECT_MS = 2000

  useEffect(() => {
    // Si el usuario ya tiene un rol guardado, lo enviamos a su onboarding correspondiente
    const role = localStorage.getItem("fercho_role") // 'shipper' | 'transportador' | null
    if (role === "shipper") {
      timerRef.current = setTimeout(() => navigate("/onboarding/shipper"), AUTO_REDIRECT_MS)
    } else if (role === "transportador") {
      timerRef.current = setTimeout(() => navigate("/onboarding/transportador"), AUTO_REDIRECT_MS)
    } else {
      // Sin rol aún → ir al registro después del splash
      timerRef.current = setTimeout(() => navigate("/registro"), AUTO_REDIRECT_MS)
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleStart = () => {
    if (timerRef.current) clearTimeout(timerRef.current)
    const role = localStorage.getItem("fercho_role")
    if (role === "shipper") navigate("/onboarding/shipper")
    else if (role === "transportador") navigate("/onboarding/transportador")
    else navigate("/registro")
  }

  return (
    <div className="container grid" style={{ minHeight: "70vh", placeItems: "center" }}>
      <div className="card" style={{ textAlign: "center", padding: 24, maxWidth: 560, width: "100%" }}>
        {/* Logo / Nombre de la app */}
        <div style={{ marginBottom: 12 }}>
          {/* Si tienes un logo, colócalo aquí */}
          {/* <img src="/logo.png" alt="FERCHO" style={{ height: 64, marginBottom: 8 }} /> */}
          <h1 style={{ margin: 0, letterSpacing: 1 }}>FERCHO</h1>
        </div>

        {/* Mensaje de bienvenida */}
        <p style={{ margin: "8px 0 16px", color: "#444" }}>
          Conectamos shippers y transportadores. ¡Bienvenido!
        </p>

        {/* Acciones */}
        <div style={{ display: "grid", gap: 8, justifyItems: "center" }}>
          <button className="btn" onClick={handleStart}>Comenzar</button>
          <small style={{ color: "#777" }}>
            Serás redirigido automáticamente en {AUTO_REDIRECT_MS / 1000}s…
          </small>
          {/* Enlace visible por si prefieres navegación tradicional */}
          <Link to="/registro" style={{ fontSize: 12, color: "#666", textDecoration: "underline" }}>
            Ir al registro ahora
          </Link>
        </div>
      </div>
    </div>
  )
}
