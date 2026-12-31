import React, { useEffect, useState } from 'react'
import { Maximize, Minimize } from 'lucide-react'

let supported: boolean | undefined
export function supports3D() {
  if (supported !== undefined) return supported
  const gl = document.createElement('canvas').getContext('webgl2')
  supported = !!gl
  gl?.getExtension('WEBGL_lose_context')?.loseContext()
  return supported
}

export function ExpandView({de}: {de: boolean}) {
  const [expanded, setExpanded] = useState(false)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const sync = () => setExpanded(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [])
  if (!document.fullscreenEnabled || failed) return null
  const label = expanded ? (de ? 'Vollbild beenden' : 'Exit fullscreen')
    : (de ? '3D-Modell im Vollbild' : 'View 3D model fullscreen')
  const Icon = expanded ? Minimize : Maximize
  return <button className="expandView" aria-label={label} title={label}
    onClick={async event => {
      const panel = event.currentTarget.closest('.visual')
      try {
        if (document.fullscreenElement) await document.exitFullscreen()
        else await panel?.requestFullscreen()
      } catch { setFailed(true) }
    }}><Icon size={20} aria-hidden="true"/></button>
}

export class SceneGuard extends React.Component<{
  children: React.ReactNode, fallback: React.ReactNode
}> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}
