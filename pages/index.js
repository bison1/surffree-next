import Head from 'next/head'
import { useState } from 'react'
import { fetchBuoyRaw, parseBuoyMetrics, SPOT_TO_BUOY } from '../lib/buoy'

function SpotCard({ slug, label }) {
  const [metrics, setMetrics] = useState(null)
  const [error, setError] = useState(null)
  const buoy = SPOT_TO_BUOY[slug]

  const load = async () => {
    setError(null)
    setMetrics(null)
    try {
      const raw = await fetchBuoyRaw(buoy)
      const m = parseBuoyMetrics(raw)
      if (!m || (m.waveHeightFt == null && m.swellDeg == null)) {
        setError('No wave data available from buoy')
      } else {
        setMetrics(m)
      }
    } catch (e) {
      setError(e.message || String(e))
    }
  }

  return (
    <div style={{ border: '1px solid #e5e7eb', padding: 12, borderRadius: 8, background: 'white', marginBottom: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontWeight: 700 }}>{label}</div>
          <div style={{ fontSize: 12, color: '#6b7280' }}>{buoy ? `Buoy ${buoy}` : 'No buoy mapped'}</div>
        </div>
        <div>
          <button onClick={load} style={{ background: 'transparent', border: 'none', color: '#2563eb', cursor: 'pointer' }}>Load</button>
        </div>
      </div>

      {error && <div style={{ marginTop: 8, color: 'red' }}>Error: {error}</div>}

      {metrics && (
        <div style={{ marginTop: 8 }}>
          <div><strong>Wave:</strong> {metrics.waveHeightFt != null ? `${metrics.waveHeightFt} ft` : '—'}{metrics.dominantPeriod != null ? ` @ ${metrics.dominantPeriod}s` : ''}</div>
          <div><strong>Swell:</strong> {metrics.swellCompass ? `${metrics.swellCompass} (${metrics.swellDeg}°)` : '—'}</div>
          {metrics.waterTempF != null && <div><strong>Water:</strong> {metrics.waterTempF} °F</div>}
        </div>
      )}
    </div>
  )
}

export default function Home() {
  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: 16 }}>
      <Head>
        <title>FreeSurf2 - Next.js demo</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <header style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
        <img src="/wave.png" alt="wave" style={{ height: 60 }} />
        <div>
          <h1 style={{ margin: 0 }}>FreeSurf.com</h1>
          <div style={{ fontSize: 12, color: '#6b7280' }}>Community surf reports & live conditions</div>
        </div>
      </header>

      <main>
        <p>Click Load to fetch buoy + parsed wave data (NOAA NDBC public endpoints).</p>
        <SpotCard slug='malibu' label='Malibu (Test)' />
        <SpotCard slug='huntington-beach-pier' label='Huntington Beach Pier (Test)' />
        <SpotCard slug='trestles' label='Trestles (Test)' />
      </main>
    </div>
  )
}
