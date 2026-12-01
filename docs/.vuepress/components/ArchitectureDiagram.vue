<script setup lang="ts">
const clients = ['Web app (phone, PC)', 'apctl', 'Scripts', 'Home automation']
const crates = [
  { name: 'ap-api', text: 'REST + WebSocket, commands, the web app' },
  { name: 'ap-player', text: 'Queue, transport, volume, hand-over' },
  { name: 'ap-engine', text: 'Decoding, gapless, crossfade → PipeWire' },
  { name: 'ap-library', text: 'SQLite index, scanner, covers' },
  { name: 'ap-source', text: 'Source contract, URI registry' },
  { name: 'ap-plugins', text: 'Install, supervise, protocol host' },
  { name: 'ap-audio', text: 'Audio switch over PipeWire' },
  { name: 'ap-stream', text: 'Stream proxy for HLS' },
  { name: 'ap-net', text: 'Wi-Fi, hotspot, captive portal' },
  { name: 'ap-system', text: 'Output, boot config, power' },
]
const processes = ['Soloist', 'shairport-sync', 'BlueZ', 'NetworkManager']
</script>

<template>
  <div class="arch" role="img" aria-label="Clients talk to audiopid over REST and the WebSocket; audiopid plays the queue with its own engine and drives plugins and system services; all audio goes through PipeWire to ALSA and the DAC.">
    <div class="row clients">
      <span v-for="c in clients" :key="c" class="chip">{{ c }}</span>
    </div>
    <div class="link"><span>REST /api/v1 · WebSocket /api/v1/ws</span></div>
    <div class="daemon">
      <div class="daemon-head">
        <strong>audiopid</strong>
        <span>one Rust binary · systemd service · ≤ 30 MB at idle</span>
      </div>
      <div class="crates">
        <div v-for="c in crates" :key="c.name" class="crate">
          <code>{{ c.name }}</code>
          <span>{{ c.text }}</span>
        </div>
      </div>
    </div>
    <div class="link"><span>plugin socket · D-Bus</span></div>
    <div class="row procs">
      <span v-for="p in processes" :key="p" class="chip proc">{{ p }}</span>
    </div>
    <div class="link"><span>audio</span></div>
    <div class="row chain">
      <span class="chip pw">PipeWire + WirePlumber</span>
      <span class="arrow">→</span>
      <span class="chip">ALSA</span>
      <span class="arrow">→</span>
      <span class="chip dac">DAC: HAT · USB · built-in</span>
    </div>
  </div>
</template>

<style scoped>
.arch {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0;
  font-size: 0.92rem;
}

.row {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.6rem;
}

.chip {
  padding: 0.5rem 0.95rem;
  border-radius: 999px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  font-weight: 600;
}

.chip.proc {
  border-style: dashed;
}

.chip.pw {
  border-color: transparent;
  background: var(--ap-grad);
  color: #fff;
}

.chip.dac {
  border-color: #10b981;
}

.arrow {
  align-self: center;
  color: var(--vp-c-text-subtle);
}

.link {
  position: relative;
  height: 52px;
  width: 100%;
  display: flex;
  justify-content: center;
}

.link::before {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  left: 50%;
  border-left: 2px dashed color-mix(in srgb, var(--vp-c-accent) 60%, transparent);
}

.link span {
  position: relative;
  align-self: center;
  padding: 0.15rem 0.6rem;
  border-radius: 6px;
  background: var(--vp-c-bg-alt);
  color: var(--vp-c-text-mute);
  font-size: 0.8rem;
  font-family: var(--code-font-family, monospace);
}

.daemon {
  width: 100%;
  max-width: 920px;
  padding: 1.4rem;
  border-radius: 22px;
  background: var(--vp-c-bg);
  border: 2px solid transparent;
  background-image: linear-gradient(var(--vp-c-bg), var(--vp-c-bg)), var(--ap-grad);
  background-origin: border-box;
  background-clip: padding-box, border-box;
  box-shadow: 0 24px 60px -30px rgb(124 58 237 / 50%);
}

.daemon-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.daemon-head strong {
  font-size: 1.25rem;
}

.daemon-head span {
  color: var(--vp-c-text-mute);
}

.crates {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.6rem;
}

.crate {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  padding: 0.7rem 0.85rem;
  border-radius: 12px;
  background: var(--vp-c-bg-alt);
}

.crate code {
  font-weight: 700;
  color: var(--vp-c-accent);
  background: none;
  padding: 0;
}

.crate span {
  color: var(--vp-c-text-mute);
  font-size: 0.84rem;
}

@media (max-width: 720px) {
  .crates {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 460px) {
  .crates {
    grid-template-columns: 1fr;
  }
}
</style>
