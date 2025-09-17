// src/components/ErrorBoundary.jsx
import React from 'react'

export default class ErrorBoundary extends React.Component {
  constructor(props){ super(props); this.state = { hasError:false, error:null, info:null } }
  static getDerivedStateFromError(error){ return { hasError:true, error } }
  componentDidCatch(error, info){ this.setState({ info }) }
  render(){
    if(!this.state.hasError) return this.props.children
    return (
      <div className="container grid">
        <div className="card" style={{borderColor:'crimson'}}>
          <h2>Ocurrió un error en esta vista</h2>
          <pre style={{whiteSpace:'pre-wrap'}}>{String(this.state.error)}</pre>
          {this.state.info?.componentStack && (
            <details open>
              <summary>Detalle</summary>
              <pre>{this.state.info.componentStack}</pre>
            </details>
          )}
          <button className="btn" onClick={()=>window.location.reload()}>Recargar</button>
        </div>
      </div>
    )
  }
}
