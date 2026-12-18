import { useEffect, useMemo, useRef, useState } from 'react'
import { DIMENSIONS, MOODS, SAMPLE_PLACES, TYPES, formatHours, isOpenNow, matchScore } from './data.js'

const LS_SAVED = 'stillpoint.saved.v1'
const LS_USER_PLACES = 'stillpoint.userPlaces.v1'

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    const v = raw ? JSON.parse(raw) : fallback
    return Array.isArray(v) ? v : fallback
  } catch {
    return fallback
  }
}

export default function App() {
  const [view, setView] = useState('home')
  const [moodId, setMoodId] = useState('focus')
  const [stimulation, setStimulation] = useState(25)
  const [saved, setSaved] = useState(() => load(LS_SAVED, ['s1', 's2', 's3']))
  const [userPlaces, setUserPlaces] = useState(() => load(LS_USER_PLACES, []))
  const [selectedId, setSelectedId] = useState(null)
  const [query, setQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState('All')
  const [minScore, setMinScore] = useState(0)
  const [openNowOnly, setOpenNowOnly] = useState(false)
  const [toast, setToast] = useState('')

  const mood = MOODS.find((m) => m.id === moodId) || MOODS[0]
  const places = useMemo(() => [...SAMPLE_PLACES, ...userPlaces], [userPlaces])

  useEffect(() => { localStorage.setItem(LS_SAVED, JSON.stringify(saved)) }, [saved])
  useEffect(() => { localStorage.setItem(LS_USER_PLACES, JSON.stringify(userPlaces)) }, [userPlaces])
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 3200)
    return () => clearTimeout(t)
  }, [toast])

  const ranked = useMemo(() => {
    const q = query.trim().toLowerCase()
    return places
      .map((p) => ({ ...p, match: matchScore(p, mood, stimulation), open: isOpenNow(p) }))
      .filter((p) => typeFilter === 'All' || p.type === typeFilter)
      .filter((p) => p.score >= minScore)
      .filter((p) => !openNowOnly || p.open)
      .filter((p) => !q || p.name.toLowerCase().includes(q) || p.tags.join(' ').toLowerCase().includes(q) || p.type.toLowerCase().includes(q))
      .sort((a, b) => b.match - a.match)
  }, [places, mood, stimulation, query, typeFilter, minScore, openNowOnly])

  const selected = places.find((p) => p.id === selectedId)
  const savedPlaces = places.filter((p) => saved.includes(p.id))

  function toggleSave(id) {
    const has = saved.includes(id)
    setSaved(has ? saved.filter((x) => x !== id) : [...saved, id])
    setToast(has ? 'Removed from your quiet map.' : 'Saved to your quiet map.')
  }

  function go(next) {
    setView(next)
    window.scrollTo({ top: 0 })
  }

  const stimLabel = stimulation < 34 ? 'almost no stimulation' : stimulation < 67 ? 'a little buzz is fine' : 'buzz welcome'

  return (
    <div className="wrap">
      <a className="skip" href="#main">Skip to content</a>
      <main id="main">
        {view === 'home' && (
          <section aria-label="Today">
            <div className="hero" aria-hidden="true" />
            <span className="tag">Stillpoint</span>
            <h1>Find places by how they feel.</h1>
            <p className="sub">For people who recharge in quiet. Tell Stillpoint what today needs, and it ranks nearby places by calm — not just distance.</p>
            <div className="card">
              <span className="label" id="mood-label">Today I want to</span>
              <div className="chips" role="group" aria-labelledby="mood-label">
                {MOODS.map((m) => (
                  <button key={m.id} type="button" className={m.id === moodId ? 'chip on' : 'chip'} aria-pressed={m.id === moodId} onClick={() => setMoodId(m.id)}>
                    {m.label}
                  </button>
                ))}
              </div>
              <label className="label" htmlFor="stim">How much stimulation can I take?</label>
              <input id="stim" type="range" min="0" max="100" value={stimulation} onChange={(e) => setStimulation(+e.target.value)} aria-valuetext={stimLabel} />
              <div className="row muted"><span>Almost none</span><span>A little buzz is fine</span></div>
              <button type="button" className="btn" onClick={() => go('list')}>Show me quiet places</button>
            </div>
            <p className="note">Sample places with editorial calm ratings. Add your own quiet corners — they stay on this device until the community map launches.</p>
          </section>
        )}

        {view === 'list' && (
          <section aria-label="Places">
            <h1 className="h1-small">Quiet near you</h1>
            <p className="sub">Ranked for {mood.blurb} · {stimLabel}. Match scores re-sort as you change your mood.</p>
            <div className="card filters">
              <label className="label" htmlFor="search">Search places or feelings</label>
              <input id="search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="e.g. low light, library, corner" />
              <div className="filter-grid">
                <div>
                  <label className="label" htmlFor="type">Type</label>
                  <select id="type" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
                    <option>All</option>
                    {TYPES.map((t) => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label" htmlFor="minscore">Min quiet score: {minScore || 'any'}</label>
                  <input id="minscore" type="range" min="0" max="95" step="5" value={minScore} onChange={(e) => setMinScore(+e.target.value)} />
                </div>
              </div>
              <label className="check">
                <input type="checkbox" checked={openNowOnly} onChange={(e) => setOpenNowOnly(e.target.checked)} /> Open now
              </label>
            </div>
            {ranked.length === 0 ? (
              <div className="card"><p className="sub">No places match those filters yet. Try lowering the quiet score, or add a quiet corner you know.</p>
              <button type="button" className="btn btn2" onClick={() => { setQuery(''); setTypeFilter('All'); setMinScore(0); setOpenNowOnly(false) }}>Clear filters</button></div>
            ) : (
              <div className="place-grid">
                {ranked.map((p) => (
                  <article key={p.id} className="card place">
                    <div className="score" aria-label={`Match score ${p.match}`}><b>{p.match}</b><span>MATCH</span></div>
                    <div className="meta">{p.type} · {p.distanceKm ? `${p.distanceKm} km` : 'nearby'} · {p.open ? 'Open now' : 'Closed now'}</div>
                    <h3>{p.name}</h3>
                    <p className="tags">{p.tags.join(' · ')}</p>
                    <div className="meta">Best: {p.best} · Quiet score {p.score}{p.userAdded ? ' · Added by you' : ''}</div>
                    <div className="card-actions">
                      <button type="button" className="btn btn2" onClick={() => { setSelectedId(p.id); go('detail') }}>How it feels</button>
                      <button type="button" className="btn btn2" aria-pressed={saved.includes(p.id)} onClick={() => toggleSave(p.id)}>
                        {saved.includes(p.id) ? 'Saved ✓' : 'Save'}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {view === 'detail' && selected && (
          <section aria-label={`Details for ${selected.name}`}>
            <button type="button" className="chip" onClick={() => go('list')}>← Back to places</button>
            <h1 className="h1-small">{selected.name}</h1>
            <p className="sub">{selected.type} · {selected.distanceKm ? `${selected.distanceKm} km away` : 'nearby'} · Best {selected.best.toLowerCase()}</p>
            <div className="card">
              <div className="score"><b>{selected.score}</b><span>QUIET SCORE</span></div>
              <p className="tags big">{selected.tags.join(' · ')}</p>
              <p className="sub">{selected.note}</p>
              <p className="meta">Hours: {formatHours(selected)} · {isOpenNow(selected) ? 'Open now' : 'Closed now'}{selected.userAdded ? ' · Added by you' : ' · Sample place, editorial rating'}</p>
              <div className="dims">
                {selected.dims.map((d, i) => (
                  <div key={DIMENSIONS[i]}>
                    <div className="row"><span>{DIMENSIONS[i]}</span><b>{d}</b></div>
                    <div className="bar" role="img" aria-label={`${DIMENSIONS[i]} ${d} out of 100`}><i style={{ width: `${d}%` }} /></div>
                  </div>
                ))}
              </div>
              <button type="button" className="btn" aria-pressed={saved.includes(selected.id)} onClick={() => toggleSave(selected.id)}>
                {saved.includes(selected.id) ? 'Saved to my quiet map ✓' : 'Save to my quiet map'}
              </button>
            </div>
          </section>
        )}

        {view === 'add' && (
          <AddPlace
            places={places}
            onAdd={(place) => {
              setUserPlaces((prev) => [...prev, place])
              setToast(`“${place.name}” added to the map.`)
              go('list')
            }}
          />
        )}

        {view === 'map' && (
          <section aria-label="My quiet map">
            <h1 className="h1-small">My quiet map</h1>
            <ShareCard savedPlaces={savedPlaces} />
            {savedPlaces.length === 0 ? (
              <div className="card"><p className="sub">Nothing saved yet. Find a place that feels right and save it — your map grows from there.</p>
              <button type="button" className="btn" onClick={() => go('list')}>Browse quiet places</button></div>
            ) : (
              <div className="place-grid">
                {savedPlaces.map((p) => (
                  <article key={p.id} className="card place">
                    <div className="score"><b>{p.score}</b><span>QUIET</span></div>
                    <div className="meta">{p.type} · Best {p.best.toLowerCase()}</div>
                    <h3>{p.name}</h3>
                    <p className="tags">{p.tags.join(' · ')}</p>
                    <div className="card-actions">
                      <button type="button" className="btn btn2" onClick={() => { setSelectedId(p.id); go('detail') }}>How it feels</button>
                      <button type="button" className="btn btn2" onClick={() => toggleSave(p.id)}>Remove</button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      {toast && <div className="toast" role="status">{toast}</div>}

      <nav aria-label="Main">
        {[['home', 'Today'], ['list', 'Places'], ['add', 'Add'], ['map', 'My map']].map(([id, label]) => (
          <button key={id} type="button" className={(view === id || (view === 'detail' && id === 'list')) ? 'on' : ''} aria-current={view === id ? 'page' : undefined} onClick={() => go(id)}>
            {label}
          </button>
        ))}
      </nav>
    </div>
  )
}

function AddPlace({ places, onAdd }) {
  const [name, setName] = useState('')
  const [type, setType] = useState('Café')
  const [quiet, setQuiet] = useState(85)
  const [tags, setTags] = useState('')
  const [best, setBest] = useState('Anytime')
  const [open, setOpen] = useState(9)
  const [close, setClose] = useState(21)
  const [error, setError] = useState('')

  function submit(e) {
    e.preventDefault()
    const trimmed = name.trim()
    if (trimmed.length < 3) { setError('Give the place a name of at least 3 characters.'); return }
    if (places.some((p) => p.name.toLowerCase() === trimmed.toLowerCase())) { setError('That place is already on the map.'); return }
    if (!Number.isFinite(open) || !Number.isFinite(close) || open < 0 || open > 23 || close < 1 || close > 24 || close <= open) { setError('Closing time must be after opening time.'); return }
    const tagList = tags.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean).slice(0, 5)
    onAdd({
      id: `u${Date.now()}`,
      name: trimmed,
      type,
      distanceKm: null,
      score: quiet,
      tags: tagList.length ? tagList : ['added by you', 'feelings to be rated'],
      best: best.trim() || 'Anytime',
      hours: [open, close],
      dims: [quiet, 80, 80, 80, 70],
      note: 'A quiet corner added by a Stillpoint visitor.',
      userAdded: true,
    })
  }

  return (
    <section aria-label="Add a quiet place">
      <h1 className="h1-small">Add a quiet place</h1>
      <p className="sub">Know a corner the city forgot? Share how it feels. It is saved on this device and joins the ranking immediately.</p>
      <form className="card" onSubmit={submit} noValidate>
        <label className="label" htmlFor="an">Place name</label>
        <input id="an" type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Willow Lane Reading Room" autoComplete="off" />
        <label className="label" htmlFor="at">Type</label>
        <select id="at" value={type} onChange={(e) => setType(e.target.value)}>
          {TYPES.map((t) => <option key={t}>{t}</option>)}
        </select>
        <label className="label" htmlFor="aq">How quiet is it? {quiet}</label>
        <input id="aq" type="range" min="40" max="99" value={quiet} onChange={(e) => setQuiet(+e.target.value)} />
        <label className="label" htmlFor="atags">Feeling tags (comma separated)</label>
        <input id="atags" type="text" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="low light, corner seats, no music" autoComplete="off" />
        <label className="label" htmlFor="abest">Best time to go</label>
        <input id="abest" type="text" value={best} onChange={(e) => setBest(e.target.value)} placeholder="Weekday mornings" autoComplete="off" />
        <div className="filter-grid">
          <div>
            <label className="label" htmlFor="aopen">Opens (hour, 0–23)</label>
            <input id="aopen" type="number" min="0" max="23" value={open} onChange={(e) => setOpen(+e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="aclose">Closes (hour, 1–24)</label>
            <input id="aclose" type="number" min="1" max="24" value={close} onChange={(e) => setClose(+e.target.value)} />
          </div>
        </div>
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" className="btn">Add to the map</button>
      </form>
    </section>
  )
}

function ShareCard({ savedPlaces }) {
  const canvasRef = useRef(null)
  const quietest = savedPlaces.slice().sort((a, b) => b.score - a.score)[0]

  function download() {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const W = canvas.width
    const H = canvas.height
    const grad = ctx.createLinearGradient(0, 0, W, H)
    grad.addColorStop(0, '#ff5a1f')
    grad.addColorStop(1, '#ff9a6b')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, W, H)
    for (const [x, y, r, a] of [[W * 0.82, H * 0.16, 260, 0.35], [W * 0.12, H * 0.86, 300, 0.22]]) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r)
      g.addColorStop(0, `rgba(255,235,225,${a})`)
      g.addColorStop(1, 'rgba(255,235,225,0)')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, W, H)
    }
    ctx.fillStyle = 'rgba(255,255,255,.9)'
    ctx.font = '600 30px -apple-system, sans-serif'
    ctx.fillText('S T I L L P O I N T', 64, 110)
    ctx.fillStyle = '#ffffff'
    ctx.font = '400 84px Georgia, serif'
    ctx.fillText('I recharge', 64, 250)
    ctx.fillText('in quiet.', 64, 350)
    ctx.font = '400 34px -apple-system, sans-serif'
    ctx.fillText(savedPlaces.length ? `${savedPlaces.length} saved ${savedPlaces.length === 1 ? 'place' : 'places'}` : 'My quiet map is just beginning', 64, 470)
    if (quietest) {
      ctx.font = '400 32px -apple-system, sans-serif'
      const qn = quietest.name.length > 34 ? quietest.name.slice(0, 33) + '…' : quietest.name
      ctx.fillText(`Quietest: ${qn} (${quietest.score})`, 64, 530)
      ctx.font = '400 30px -apple-system, sans-serif'
      ctx.fillStyle = 'rgba(255,255,255,.88)'
      ctx.fillText(quietest.tags.slice(0, 3).join(' · '), 64, 590)
    }
    ctx.font = '400 28px -apple-system, sans-serif'
    ctx.fillStyle = 'rgba(255,255,255,.85)'
    ctx.fillText('Find places by how they feel.', 64, H - 70)
    const a = document.createElement('a')
    a.download = 'stillpoint-quiet-map.png'
    a.href = canvas.toDataURL('image/png')
    a.click()
  }

  return (
    <>
      <div className="share">
        <div className="brand light">Stillpoint</div>
        <h2>I recharge in quiet.</h2>
        <p>{savedPlaces.length} saved {savedPlaces.length === 1 ? 'place' : 'places'}{quietest ? ` · Quietest: ${quietest.name} (${quietest.score})` : ''}</p>
        <p className="share-tags">{quietest ? quietest.tags.slice(0, 3).join(' · ') : 'Low light. No music. Corner seats.'}</p>
      </div>
      <canvas ref={canvasRef} width="1080" height="1080" className="hidden" aria-hidden="true" />
      <button type="button" className="btn btn2 share-btn" onClick={download}>Download share card (PNG)</button>
    </>
  )
}
