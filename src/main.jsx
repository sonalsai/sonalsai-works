import { Component, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { works } from './works'
import { view, wake } from './view'
import title from './title.json'
import './style.css'

const hasWebGL = !!document.createElement('canvas').getContext('webgl2')

// If the 3D part ever fails, the page falls back to flat pictures.
class Guard extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onFail() }
  render() { return this.state.failed ? null : this.props.children }
}

function Card({ work, i, flat }) {
  const { name, line, url, shot, color } = work
  const Tag = url ? 'a' : 'div'
  const lift = on => () => { if (on) view.active = i; else if (view.active === i) view.active = -1; wake() }
  return (
    <li>
      <Tag className="card" href={url} target={url && '_blank'} onPointerEnter={lift(true)} onPointerLeave={lift(false)} onFocus={lift(true)} onBlur={lift(false)}>
        <div className="tile" data-tile style={{ '--color': color }}>
          {flat && <img src={`/shots/${shot}`} alt="" loading="lazy" />}
        </div>
        <h3>{name} {!url && <small>Link coming soon</small>}</h3>
        <p>{line}</p>
      </Tag>
    </li>
  )
}

function Section({ title, phone, flat }) {
  const id = title.toLowerCase()
  return (
    <section className={id} aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      <ul>{works.map((w, i) => !!w.phone === phone && <Card key={w.name} work={w} i={i} flat={flat} />)}</ul>
    </section>
  )
}

function App() {
  const [flat, setFlat] = useState(!hasWebGL)
  const [Scene, setScene] = useState()
  const [ready, setReady] = useState(false)
  const [hover, setHover] = useState(-1)
  const w = works[hover]
  // Not lazy/Suspense: React holds those back 300 ms, which shows as a pause before the name moves.
  useEffect(() => { if (hasWebGL) import('./Scene').then(m => setScene(() => m.default), () => setFlat(true)) }, [])
  return (
    <div className={ready && !flat ? 'ready' : undefined}>
      {!flat && Scene && (
        <Guard onFail={() => setFlat(true)}>
          <Scene onReady={() => setReady(true)} onHover={setHover} />
        </Guard>
      )}
      <header>
        <div>
          <p className="intro">
            {w ? <><b>{w.name}</b><br />{w.url ? w.line : 'Link coming soon'}</> : 'Applications and websites I have made. Pick one to open it.'}
          </p>
        </div>
        <h1 style={{ '--width': title.width / title.em }}><span data-title>{title.text}</span></h1>
      </header>
      <main>
        <Section title="Applications" phone={true} flat={flat} />
        <Section title="Websites" phone={false} flat={flat} />
      </main>
    </div>
  )
}

createRoot(document.getElementById('root')).render(<App />)
