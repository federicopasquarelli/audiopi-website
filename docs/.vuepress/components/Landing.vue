<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

interface Playing {
  source: string
  badge: string
  title: string
  artist: string
  format: string
  colors: [string, string, string]
}

// Made-up tracks: the card shows one player for every source.
const playing: Playing[] = [
  { source: 'local', badge: 'Library', title: 'Harbour Lights', artist: 'The Paper Kites Club', format: 'FLAC · 96 kHz · 24-bit', colors: ['#7c3aed', '#ec4899', '#f59e0b'] },
  { source: 'spotify', badge: 'Spotify Connect', title: 'Slow Orbit', artist: 'Mira Vale', format: '44.1 kHz · 16-bit', colors: ['#059669', '#10b981', '#a3e635'] },
  { source: 'airplay', badge: 'AirPlay', title: 'Paper Planes at Dawn', artist: 'North & Ash', format: '44.1 kHz · 16-bit', colors: ['#0ea5e9', '#6366f1', '#a855f7'] },
  { source: 'bluetooth', badge: 'Bluetooth', title: 'Kitchen Radio', artist: 'Ana’s phone', format: '48 kHz · 16-bit', colors: ['#2563eb', '#06b6d4', '#22d3ee'] },
  { source: 'soundcloud', badge: 'SoundCloud', title: 'Late Set (Live)', artist: 'dj lowtide', format: 'AAC · 44.1 kHz · 16-bit', colors: ['#ea580c', '#f97316', '#facc15'] },
]

const index = ref(0)
const now = computed(() => playing[index.value])
let timer: ReturnType<typeof setInterval> | undefined

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  timer = setInterval(() => {
    index.value = (index.value + 1) % playing.length
  }, 3800)
})
onBeforeUnmount(() => clearInterval(timer))

const sources = [
  { icon: 'library', name: 'Your library', text: 'A parallel, incremental scanner and a SQLite index, meant to read 50,000 tracks in minutes the first time and in seconds after that. Albums, artists, genres, folders and search.' },
  { icon: 'spotify', name: 'Spotify Connect', text: 'Through Spotify Soloist, Spotify’s own headless client. Pick AudioPi in the Spotify app; the volume is shared and the controls work from both sides.' },
  { icon: 'airplay', name: 'AirPlay', text: 'AudioPi shows up in the AirPlay menu of iPhones, iPads and Macs, with the track, the cover and the sender’s volume.' },
  { icon: 'bluetooth', name: 'Bluetooth, both ways', text: 'A speaker for your phone, with AVRCP controls and absolute volume, or a player that sends to Bluetooth headphones.' },
  { icon: 'cloud', name: 'SoundCloud', text: 'Charts, artists, playlists and search, with no account. Streams play through a seekable local proxy.' },
  { icon: 'disc', name: 'Bandcamp', text: 'Best-selling, new arrivals and genres, artists, albums and search, with no account. Add your username for your collection.' },
  { icon: 'usb', name: 'USB drives', text: 'Plug a drive in and it’s mounted, scanned, and shared over SMB, so you can copy music onto it from your computer.' },
]

const features = [
  { title: 'Set up from your phone', text: 'With no network, AudioPi opens a hotspot with a captive portal, and your phone shows the wizard: language, Wi-Fi, name, output and music.' },
  { title: 'One queue', text: 'One queue mixes every source. Shuffle shows the real play order, Undo restores a replaced queue, and the queue survives a reboot.' },
  { title: 'Bit-perfect when it can be', text: 'PipeWire follows each track’s sample rate. You can fix the rate for a picky DAC, or mix to mono for one speaker.' },
  { title: 'Hand-over between sources', text: 'Only the source holding the output is heard. A receiver taking over pauses the queue, and the volume stays the same at the switch.' },
  { title: 'Tags, edited safely', text: 'Edit an album or a track. Each file is written to a hidden copy, synced and renamed over the original, so a power cut leaves the original whole.' },
  { title: 'Playlists of anything', text: 'A library track next to a SoundCloud one. Items keep what their source said, so they still show when it’s gone.' },
  { title: 'Lock-screen controls', text: 'Title, artist, cover, play/pause and skip on your phone’s lock screen through the Media Session API.' },
  { title: 'Now playing colours', text: 'A moving background in the colours of the cover that’s playing, from any source, worked out on the device.' },
  { title: 'Offline, in eight languages', text: 'The device serves the web app itself, with no CDNs, web fonts or analytics. English, Danish, French, German, Italian, Portuguese, Spanish and Swedish.' },
]

const stats = [
  { value: '512 MB', label: 'Pi Zero 2 W fully supported' },
  { value: '≤ 30 MB', label: 'audiopid at idle' },
  { value: '≤ 250 KB', label: 'web app, gzipped' },
  { value: '≤ 20 s', label: 'power on to playable' },
]

type Tab = 'curl' | 'ws' | 'apctl'
const tab = ref<Tab>('curl')
const tabs: { id: Tab; label: string }[] = [
  { id: 'curl', label: 'REST' },
  { id: 'ws', label: 'WebSocket' },
  { id: 'apctl', label: 'apctl' },
]
const snippets: Record<Tab, string> = {
  curl: `# Play an album, shuffled
curl -X POST http://audiopi.local/api/v1/queue/replace \\
  -H 'Content-Type: application/json' \\
  -d '{"items": ["local:album/3"], "shuffle": true}'

# Turn it down a little
curl -X PUT http://audiopi.local/api/v1/player/volume \\
  -d '{"delta": -5}'`,
  ws: `const ws = new WebSocket('ws://audiopi.local/api/v1/ws')

ws.onopen = () => ws.send(JSON.stringify({
  id: 1, op: 'subscribe', topics: ['player', 'queue'],
}))

// A snapshot first, then one event per change
ws.onmessage = (e) => {
  const { seq, type, data } = JSON.parse(e.data)
  if (type === 'player.state') render(data)
}`,
  apctl: `$ apctl system
{ "name": "Living room", "version": "0.1.0", "api": 1 }

$ apctl cmd player.volume '{"volume": 40}'
$ apctl settings set device.name=Kitchen
$ apctl watch player queue`,
}

const boards = [
  { name: 'Raspberry Pi 5', ram: '2–16 GB' },
  { name: 'Raspberry Pi 4', ram: '1–8 GB' },
  { name: 'Raspberry Pi 3B+', ram: '1 GB' },
  { name: 'Raspberry Pi Zero 2 W', ram: '512 MB' },
]
</script>

<template>
  <div class="lp">
    <!-- Hero -->
    <section class="hero">
      <div class="fluid" aria-hidden="true">
        <span class="blob b1" :style="{ background: now.colors[0] }" />
        <span class="blob b2" :style="{ background: now.colors[1] }" />
        <span class="blob b3" :style="{ background: now.colors[2] }" />
      </div>

      <div class="hero-inner">
        <div class="hero-copy">
          <div class="pill"><span class="dot" /> In development · open source · MIT OR Apache-2.0</div>
          <h1 class="hero-title">
            Your Raspberry Pi,<br />
            <span class="grad">a music player</span><br />
            for the whole house.
          </h1>
          <p class="hero-tagline">
            AudioPi is a small Linux distribution that turns a Raspberry Pi into a network music player.
            Install it on Raspberry Pi OS with one command, set it up from your phone, and play your library, Spotify Connect, AirPlay,
            Bluetooth, SoundCloud and Bandcamp from one web app.
          </p>
          <div class="cta">
            <RouteLink to="/guide/" class="btn primary">Get started</RouteLink>
            <RouteLink to="/concepts/" class="btn">How it works</RouteLink>
            <RouteLink to="/api/" class="btn ghost">Explore the API →</RouteLink>
          </div>
          <div class="eq" aria-hidden="true">
            <span v-for="n in 24" :key="n" :style="{ animationDelay: `${(n * 137) % 900}ms` }" />
          </div>
        </div>

        <div class="player" role="img" :aria-label="`Now playing: ${now.title} by ${now.artist}, from ${now.badge}`">
          <Transition name="swap" mode="out-in">
            <div :key="now.source" class="player-body">
              <div
                class="cover"
                :style="{ background: `linear-gradient(135deg, ${now.colors[0]}, ${now.colors[1]} 55%, ${now.colors[2]})` }"
              >
                <svg viewBox="0 0 64 64" class="cover-mark">
                  <g fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".9">
                    <path d="M14 28v8" /><path d="M24 20v24" /><path d="M34 14v36" /><path d="M44 22v20" /><path d="M54 29v6" />
                  </g>
                </svg>
              </div>
              <div class="meta">
                <span class="badge">{{ now.badge }}</span>
                <div class="title">{{ now.title }}</div>
                <div class="artist">{{ now.artist }}</div>
              </div>
              <div class="bar"><span class="fill" /></div>
              <div class="times"><span>1:12</span><span class="format">{{ now.format }}</span><span>3:58</span></div>
              <div class="controls">
                <svg viewBox="0 0 24 24"><path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5" /></svg>
                <svg viewBox="0 0 24 24"><path d="M19 20 9 12l10-8v16zM5 19V5" /></svg>
                <span class="play"><svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zM14 4h4v16h-4z" /></svg></span>
                <svg viewBox="0 0 24 24"><path d="m5 4 10 8-10 8V4zM19 5v14" /></svg>
                <svg viewBox="0 0 24 24"><path d="m17 2 4 4-4 4M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4M21 13v1a4 4 0 0 1-4 4H3" /></svg>
              </div>
            </div>
          </Transition>
          <div class="dots" aria-hidden="true">
            <span v-for="(p, i) in playing" :key="p.source" :class="{ on: i === index }" />
          </div>
        </div>
      </div>
    </section>

    <!-- Stats -->
    <section class="stats">
      <div v-for="s in stats" :key="s.label" class="stat">
        <div class="stat-value grad">{{ s.value }}</div>
        <div class="stat-label">{{ s.label }}</div>
      </div>
      <p class="stats-note">
        Every release is held to these budgets, which the smallest board sets.
        <RouteLink to="/project/goals">Design goals →</RouteLink>
      </p>
    </section>

    <!-- Sources -->
    <section class="section">
      <div class="section-head">
        <div class="eyebrow">Sources</div>
        <h2 class="section-title">Every source in one player.</h2>
        <p class="section-text">
          Every input is a source behind one contract. The player only knows URIs like
          <code>local:album/3</code> or <code>soundcloud:tracks:42</code>, so one queue can mix them.
        </p>
      </div>
      <div class="grid three">
        <div v-for="s in sources" :key="s.name" class="card">
          <div class="icon" :class="s.icon">
            <svg v-if="s.icon === 'library'" viewBox="0 0 24 24"><path d="M9 18V5l12-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM21 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z" /></svg>
            <svg v-else-if="s.icon === 'spotify'" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><path d="M7 9.5c3.5-1 7-.7 10 1M7.5 13c3-.8 5.8-.5 8.2.8M8 16.3c2.3-.6 4.4-.4 6.3.6" /></svg>
            <svg v-else-if="s.icon === 'airplay'" viewBox="0 0 24 24"><path d="M5 17H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-1M12 15l5 6H7l5-6z" /></svg>
            <svg v-else-if="s.icon === 'bluetooth'" viewBox="0 0 24 24"><path d="m7 7 10 10-5 5V2l5 5L7 17" /></svg>
            <svg v-else-if="s.icon === 'cloud'" viewBox="0 0 24 24"><path d="M17.5 19H9a7 7 0 1 1 6.7-9h1.8a4.5 4.5 0 1 1 0 9z" /></svg>
            <svg v-else-if="s.icon === 'disc'" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="2" /></svg>
            <svg v-else viewBox="0 0 24 24"><path d="M10 7h4M7 3h10v6l2 2v10H5V11l2-2V3z" /></svg>
          </div>
          <h3 class="card-title">{{ s.name }}</h3>
          <p class="card-text">{{ s.text }}</p>
        </div>
      </div>
      <p class="more">
        <RouteLink to="/concepts/sources">How sources work →</RouteLink>
        <RouteLink to="/plugins/">Write your own plugin →</RouteLink>
      </p>
    </section>

    <!-- Features -->
    <section class="section alt">
      <div class="section-head">
        <div class="eyebrow">Built in</div>
        <h2 class="section-title">What else is built in</h2>
      </div>
      <div class="grid three">
        <div v-for="f in features" :key="f.title" class="feature">
          <h3 class="card-title">{{ f.title }}</h3>
          <p class="card-text">{{ f.text }}</p>
        </div>
      </div>
    </section>

    <!-- API -->
    <section class="section split">
      <div class="split-copy">
        <div class="eyebrow">API</div>
        <h2 class="section-title">One public API</h2>
        <p class="section-text">
          The web app uses only the public API, so a script can do anything the app does.
          Every command works over both REST and the WebSocket through the same code, with the same
          names, parameters, results and error codes.
        </p>
        <ul class="checks">
          <li>An OpenAPI 3.1 spec generated from the Rust handlers</li>
          <li>Snapshots on subscribe, then one event per change</li>
          <li>No per-second ticks: clients interpolate the position</li>
          <li>Gapless <code>seq</code> numbers, so a client can tell when it missed an event</li>
        </ul>
        <div class="cta">
          <RouteLink to="/api/quickstart" class="btn primary">API quickstart</RouteLink>
          <RouteLink to="/api/reference" class="btn">Endpoint reference</RouteLink>
        </div>
      </div>
      <div class="code-card">
        <div class="code-tabs" role="tablist">
          <button
            v-for="t in tabs"
            :key="t.id"
            role="tab"
            :aria-selected="tab === t.id"
            :class="{ on: tab === t.id }"
            @click="tab = t.id"
          >
            {{ t.label }}
          </button>
        </div>
        <pre class="code"><code>{{ snippets[tab] }}</code></pre>
      </div>
    </section>

    <!-- Architecture -->
    <section class="section alt">
      <div class="section-head">
        <div class="eyebrow">Under the hood</div>
        <h2 class="section-title">One small Rust daemon, with established programs beside it</h2>
        <p class="section-text">
          <code>audiopid</code> holds every AudioPi feature in one process: the API, the queue and its audio
          engine, the library, the plugins. PipeWire, BlueZ and NetworkManager run beside it, as separate processes.
        </p>
      </div>
      <ArchitectureDiagram />
      <p class="more"><RouteLink to="/concepts/">Read the architecture →</RouteLink></p>
    </section>

    <!-- Hardware -->
    <section class="section">
      <div class="section-head">
        <div class="eyebrow">Hardware</div>
        <h2 class="section-title">From a Zero 2 W to a Pi 5</h2>
        <p class="section-text">
          Every board runs the same arm64 system, and the smallest sets the budgets. Sound goes out through the
          built-in audio, a USB DAC or an I²S DAC HAT.
        </p>
      </div>
      <div class="grid four">
        <div v-for="b in boards" :key="b.name" class="board">
          <svg viewBox="0 0 48 32" class="board-art" aria-hidden="true">
            <rect x="1" y="1" width="46" height="30" rx="3" />
            <rect x="6" y="6" width="12" height="10" rx="1" />
            <path d="M24 6h16M24 10h16M24 14h10M6 24h4M14 24h4M22 24h4M30 24h4M38 24h4" />
          </svg>
          <div class="board-name">{{ b.name }}</div>
          <div class="board-ram">{{ b.ram }}</div>
        </div>
      </div>
      <p class="more"><RouteLink to="/guide/hardware">Supported hardware and DACs →</RouteLink></p>
    </section>

    <!-- Closing -->
    <section class="closing">
      <div class="fluid soft" aria-hidden="true">
        <span class="blob b1" /><span class="blob b2" /><span class="blob b3" />
      </div>
      <h2 class="closing-title">Built to stay light</h2>
      <p class="closing-text">
        There's no Node, Python or Docker on the device, no GPL code linked into the daemon, and no
        polling in the app, so it runs fully on a 512 MB Raspberry Pi Zero 2 W.
      </p>
      <div class="cta center">
        <RouteLink to="/guide/" class="btn primary">Read the guide</RouteLink>
        <RouteLink to="/project/roadmap" class="btn">See the roadmap</RouteLink>
        <a href="https://github.com/federicopasquarelli/audiopi" class="btn ghost" target="_blank" rel="noopener">GitHub</a>
      </div>
      <p class="fineprint">MIT OR Apache-2.0 · Spotify, AirPlay and Bluetooth are trademarks of their owners.</p>
    </section>
  </div>
</template>

<style scoped>
.lp {
  --lp-max: 1180px;
  --lp-radius: 18px;
  overflow: hidden;
  color: var(--vp-c-text);
}

.lp h1,
.lp h2,
.lp h3 {
  border: 0;
  margin: 0;
  padding: 0;
  line-height: 1.15;
}

.lp p {
  margin: 0;
}

.grad {
  background: var(--ap-grad);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.muted {
  color: var(--vp-c-text-subtle);
}

/* ---------- Hero ---------- */
.hero {
  position: relative;
  padding: 5.5rem 1.5rem 4.5rem;
  isolation: isolate;
}

.fluid {
  position: absolute;
  inset: -20% -10% 0;
  z-index: -1;
  filter: blur(80px) saturate(140%);
  opacity: 0.35;
  pointer-events: none;
}

[data-theme='dark'] .fluid {
  opacity: 0.28;
}

.blob {
  position: absolute;
  width: 42vw;
  height: 42vw;
  max-width: 620px;
  max-height: 620px;
  border-radius: 50%;
  transition: background 1.6s ease;
  animation: drift 18s ease-in-out infinite alternate;
}

.b1 { top: 0; left: 5%; background: #7c3aed; }
.b2 { top: 15%; right: 0; background: #ec4899; animation-duration: 22s; animation-direction: alternate-reverse; }
.b3 { bottom: -10%; left: 35%; background: #f59e0b; animation-duration: 26s; }

@keyframes drift {
  0% { transform: translate(0, 0) scale(1); }
  50% { transform: translate(6%, 8%) scale(1.12); }
  100% { transform: translate(-6%, -4%) scale(0.95); }
}

.hero-inner {
  max-width: var(--lp-max);
  margin: 0 auto;
  display: grid;
  grid-template-columns: 1.25fr 1fr;
  gap: 3.5rem;
  align-items: center;
}

.pill {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.35rem 0.85rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  background: color-mix(in srgb, var(--vp-c-bg) 70%, transparent);
  backdrop-filter: blur(8px);
  font-size: 0.82rem;
  color: var(--vp-c-text-mute);
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #10b981;
  box-shadow: 0 0 0 4px rgb(16 185 129 / 20%);
}

.hero-title {
  margin-top: 1.4rem !important;
  font-size: clamp(2.5rem, 5.6vw, 4.4rem);
  font-weight: 800;
  letter-spacing: -0.035em;
}

.hero-tagline {
  margin-top: 1.4rem !important;
  max-width: 36rem;
  font-size: 1.15rem;
  line-height: 1.65;
  color: var(--vp-c-text-mute);
}

.cta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 2rem;
}

.cta.center {
  justify-content: center;
}

.btn {
  display: inline-flex;
  align-items: center;
  padding: 0.7rem 1.35rem;
  border-radius: 999px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  color: var(--vp-c-text) !important;
  font-weight: 600;
  text-decoration: none !important;
  transition: transform 0.15s ease, border-color 0.15s ease, background 0.15s ease;
}

.btn:hover {
  transform: translateY(-1px);
  border-color: var(--vp-c-accent);
}

.btn.primary {
  border-color: transparent;
  background: var(--ap-grad);
  color: #fff !important;
  box-shadow: 0 8px 24px -8px rgb(236 72 153 / 55%);
}

.btn.ghost {
  border-color: transparent;
  background: transparent;
  color: var(--vp-c-accent) !important;
}

.eq {
  display: flex;
  align-items: flex-end;
  gap: 4px;
  height: 36px;
  margin-top: 2.5rem;
}

.eq span {
  width: 5px;
  height: 100%;
  border-radius: 3px;
  background: var(--ap-grad);
  background-size: 100% 300%;
  transform-origin: bottom;
  animation: eq 1.1s ease-in-out infinite alternate;
  opacity: 0.85;
}

@keyframes eq {
  0% { transform: scaleY(0.15); }
  60% { transform: scaleY(0.9); }
  100% { transform: scaleY(0.4); }
}

/* Now playing card */
.player {
  position: relative;
  padding: 1.5rem;
  border-radius: 28px;
  border: 1px solid color-mix(in srgb, var(--vp-c-divider) 70%, transparent);
  background: color-mix(in srgb, var(--vp-c-bg) 72%, transparent);
  backdrop-filter: blur(24px);
  box-shadow: 0 30px 80px -30px rgb(0 0 0 / 45%);
  max-width: 400px;
  justify-self: center;
  width: 100%;
}

.cover {
  aspect-ratio: 1;
  border-radius: 18px;
  display: grid;
  place-items: center;
  box-shadow: 0 18px 40px -18px rgb(0 0 0 / 60%);
}

.cover-mark {
  width: 34%;
}

.meta {
  margin-top: 1.2rem;
}

.badge {
  display: inline-block;
  padding: 0.15rem 0.6rem;
  border-radius: 999px;
  background: var(--vp-c-accent-soft);
  color: var(--vp-c-accent);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.02em;
}

.title {
  margin-top: 0.55rem;
  font-size: 1.3rem;
  font-weight: 700;
}

.artist {
  color: var(--vp-c-text-mute);
}

.bar {
  margin-top: 1.1rem;
  height: 5px;
  border-radius: 3px;
  background: var(--vp-c-control-hover);
  overflow: hidden;
}

.fill {
  display: block;
  height: 100%;
  width: 30%;
  background: var(--ap-grad);
  animation: progress 3.8s linear infinite;
}

@keyframes progress {
  from { width: 18%; }
  to { width: 42%; }
}

.times {
  display: flex;
  justify-content: space-between;
  margin-top: 0.4rem;
  font-size: 0.75rem;
  color: var(--vp-c-text-subtle);
  font-variant-numeric: tabular-nums;
}

.format {
  font-weight: 600;
  color: var(--vp-c-text-mute);
}

.controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 1rem;
  padding: 0 0.25rem;
}

.controls svg {
  width: 22px;
  height: 22px;
  fill: none;
  stroke: var(--vp-c-text);
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.play {
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: var(--vp-c-text);
}

.play svg {
  fill: var(--vp-c-bg);
  stroke: none;
}

.dots {
  display: flex;
  justify-content: center;
  gap: 6px;
  margin-top: 1.1rem;
}

.dots span {
  width: 6px;
  height: 6px;
  border-radius: 3px;
  background: var(--vp-c-divider);
  transition: width 0.3s ease, background 0.3s ease;
}

.dots span.on {
  width: 18px;
  background: var(--vp-c-accent);
}

.swap-enter-active,
.swap-leave-active {
  transition: opacity 0.35s ease, transform 0.35s ease;
}

.swap-enter-from {
  opacity: 0;
  transform: translateY(8px);
}

.swap-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

/* ---------- Stats ---------- */
.stats {
  max-width: var(--lp-max);
  margin: 0 auto;
  padding: 0 1.5rem;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1rem;
}

.stat {
  padding: 1.4rem 1.2rem;
  border-radius: var(--lp-radius);
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  text-align: center;
}

.stat-value {
  font-size: 2rem;
  font-weight: 800;
  letter-spacing: -0.03em;
}

.stats-note {
  grid-column: 1 / -1;
  margin-top: 0.4rem !important;
  text-align: center;
  font-size: 0.88rem;
  color: var(--vp-c-text-subtle);
}

.stat-label {
  margin-top: 0.2rem;
  font-size: 0.9rem;
  color: var(--vp-c-text-mute);
}

/* ---------- Sections ---------- */
.section {
  padding: 5.5rem 1.5rem;
}

.section.alt {
  background: var(--vp-c-bg-alt);
}

.section > * {
  max-width: var(--lp-max);
  margin-left: auto;
  margin-right: auto;
}

.section-head {
  text-align: center;
  margin-bottom: 3rem;
}

.eyebrow {
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--vp-c-accent);
}

.section-title {
  margin-top: 0.6rem !important;
  font-size: clamp(1.8rem, 3.6vw, 2.7rem);
  font-weight: 800;
  letter-spacing: -0.03em;
}

.section-text {
  max-width: 44rem;
  margin: 1rem auto 0 !important;
  font-size: 1.08rem;
  line-height: 1.7;
  color: var(--vp-c-text-mute);
}

.grid {
  display: grid;
  gap: 1.25rem;
}

.grid.three {
  grid-template-columns: repeat(3, 1fr);
}

.grid.four {
  grid-template-columns: repeat(4, 1fr);
}

.card,
.feature {
  padding: 1.6rem;
  border-radius: var(--lp-radius);
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
}

.card:hover,
.feature:hover {
  transform: translateY(-3px);
  border-color: color-mix(in srgb, var(--vp-c-accent) 50%, var(--vp-c-divider));
  box-shadow: 0 18px 40px -24px rgb(124 58 237 / 45%);
}

.icon {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  border-radius: 13px;
  margin-bottom: 1rem;
  color: #fff;
}

.icon svg {
  width: 24px;
  height: 24px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.icon.library { background: linear-gradient(135deg, #7c3aed, #a855f7); }
.icon.spotify { background: linear-gradient(135deg, #059669, #22c55e); }
.icon.airplay { background: linear-gradient(135deg, #0ea5e9, #6366f1); }
.icon.bluetooth { background: linear-gradient(135deg, #2563eb, #06b6d4); }
.icon.cloud { background: linear-gradient(135deg, #ea580c, #f59e0b); }
.icon.disc { background: linear-gradient(135deg, #0891b2, #06b6d4); }
.icon.usb { background: linear-gradient(135deg, #db2777, #f43f5e); }

.card-title {
  font-size: 1.12rem;
  font-weight: 700;
}

.card-text {
  margin-top: 0.5rem !important;
  line-height: 1.6;
  color: var(--vp-c-text-mute);
}

.feature {
  position: relative;
  padding-top: 1.9rem;
}

.feature::before {
  content: '';
  position: absolute;
  top: 0;
  left: 1.6rem;
  width: 36px;
  height: 4px;
  border-radius: 0 0 4px 4px;
  background: var(--ap-grad);
}

.more {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 1.5rem;
  margin-top: 2.2rem !important;
  font-weight: 600;
}

/* ---------- API split ---------- */
.section.split {
  display: grid;
  grid-template-columns: 1fr 1.1fr;
  gap: 3.5rem;
  align-items: center;
  max-width: var(--lp-max);
  margin: 0 auto;
}

.split-copy .section-title,
.split-copy .section-text {
  text-align: left;
  margin-left: 0 !important;
}

.checks {
  list-style: none;
  padding: 0;
  margin: 1.4rem 0 0;
}

.checks li {
  position: relative;
  padding-left: 1.8rem;
  margin: 0.55rem 0;
  color: var(--vp-c-text-mute);
}

.checks li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0.35em;
  width: 1.05rem;
  height: 1.05rem;
  border-radius: 50%;
  background: var(--ap-grad);
  mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-1.2 14.2-4-4 1.4-1.4 2.6 2.6 5.6-5.6 1.4 1.4z'/%3E%3C/svg%3E") center / contain no-repeat;
}

.code-card {
  border-radius: var(--lp-radius);
  overflow: hidden;
  background: #0f0f17;
  border: 1px solid #262636;
  box-shadow: 0 30px 70px -35px rgb(124 58 237 / 60%);
}

.code-tabs {
  display: flex;
  gap: 0.25rem;
  padding: 0.6rem 0.6rem 0;
  background: #161622;
  border-bottom: 1px solid #262636;
}

.code-tabs button {
  padding: 0.5rem 0.95rem;
  border: 0;
  border-radius: 10px 10px 0 0;
  background: transparent;
  color: #a1a1b5;
  font: inherit;
  font-size: 0.88rem;
  font-weight: 600;
  cursor: pointer;
}

.code-tabs button.on {
  background: #0f0f17;
  color: #fff;
}

.code {
  margin: 0;
  padding: 1.3rem 1.4rem;
  min-height: 300px;
  overflow-x: auto;
  background: transparent;
  color: #e6e6f0;
  font-size: 0.86rem;
  line-height: 1.65;
}

/* ---------- Hardware ---------- */
.board {
  padding: 1.6rem 1.2rem;
  text-align: center;
  border-radius: var(--lp-radius);
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
}

.board-art {
  width: 72px;
  fill: none;
  stroke: #10b981;
  stroke-width: 1.5;
  stroke-linecap: round;
}

.board-name {
  margin-top: 0.8rem;
  font-weight: 700;
}

.board-ram {
  color: var(--vp-c-text-mute);
  font-size: 0.9rem;
}

/* ---------- Closing ---------- */
.closing {
  position: relative;
  isolation: isolate;
  padding: 6rem 1.5rem 4rem;
  text-align: center;
}

.fluid.soft {
  inset: 0;
  opacity: 0.22;
}

.closing-title {
  font-size: clamp(2rem, 4.5vw, 3.2rem);
  font-weight: 800;
  letter-spacing: -0.03em;
}

.closing-text {
  max-width: 38rem;
  margin: 1rem auto 0 !important;
  font-size: 1.1rem;
  line-height: 1.7;
  color: var(--vp-c-text-mute);
}

.fineprint {
  margin-top: 3rem !important;
  font-size: 0.82rem;
  color: var(--vp-c-text-subtle);
}

/* ---------- Responsive ---------- */
@media (max-width: 960px) {
  .hero-inner,
  .section.split {
    grid-template-columns: 1fr;
  }

  .grid.three {
    grid-template-columns: repeat(2, 1fr);
  }

  .grid.four,
  .stats {
    grid-template-columns: repeat(2, 1fr);
  }

  .hero {
    padding-top: 3.5rem;
  }
}

@media (max-width: 600px) {
  .grid.three,
  .grid.four {
    grid-template-columns: 1fr;
  }

  .section {
    padding: 4rem 1.25rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .blob,
  .eq span,
  .fill {
    animation: none;
  }

  .card,
  .feature,
  .btn {
    transition: none;
  }
}
</style>
