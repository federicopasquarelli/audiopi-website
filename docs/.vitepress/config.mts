import { defineConfig } from 'vitepress'

const REPO = 'https://github.com/federicopasquarelli/audiopi'
const WEBSITE_REPO = 'https://github.com/federicopasquarelli/audiopi-website'
// Google Analytics 4 measurement ID (G-XXXXXXXXXX). Empty: no analytics.
const GA_ID = 'G-29J1QJKN32'

export default defineConfig({
  lang: 'en-US',
  title: 'AudioPi',
  description: 'A Raspberry Pi distribution that turns the board into a network music player.',
  // /guide/playback instead of /guide/playback.html (nginx serves both).
  cleanUrls: true,
  // "Last updated" from each page's git history (the docs image has git).
  lastUpdated: true,

  // Google Analytics, in built pages only (transformHead doesn't run on the
  // dev server). GA4 counts the client-side page changes itself (enhanced
  // measurement's "page changes based on browser history events").
  transformHead() {
    if (!GA_ID) return
    return [
      ['script', { async: '', src: `https://www.googletagmanager.com/gtag/js?id=${GA_ID}` }],
      [
        'script',
        {},
        `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_ID}');`,
      ],
    ]
  },

  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    ['meta', { name: 'theme-color', content: '#0a0a0a' }],
    // Montserrat is served by the site itself (docs/public/fonts, @font-face
    // in theme/style.css); the upright Latin file is on every page, so the
    // browser fetches it right away instead of when it reaches the CSS.
    [
      'link',
      {
        rel: 'preload',
        href: '/fonts/montserrat-latin.woff2',
        as: 'font',
        type: 'font/woff2',
        crossorigin: '',
      },
    ],
  ],

  themeConfig: {
    logo: '/logo.svg',
    socialLinks: [{ icon: 'github', link: REPO }],
    editLink: {
      pattern: `${WEBSITE_REPO}/edit/main/docs/:path`,
      text: 'Edit this page on GitHub',
    },
    search: { provider: 'local' },
    outline: [2, 3],

    nav: [
      { text: 'Guide', link: '/guide/' },
      { text: 'Concepts', link: '/concepts/' },
      {
        text: 'API',
        items: [
          { text: 'Overview', link: '/api/' },
          { text: 'REST', link: '/api/rest/' },
          { text: 'WebSocket', link: '/api/websocket' },
          { text: 'Commands', link: '/api/commands' },
          { text: 'Explorer', link: '/api/explorer' },
        ],
      },
      { text: 'Plugins', link: '/plugins/' },
      { text: 'Develop', link: '/development/' },
      { text: 'Roadmap', link: '/project/roadmap' },
    ],

    sidebar: {
      '/guide/': [
        {
          text: 'Getting started',
          items: [
            { text: 'What is AudioPi?', link: '/guide/' },
            { text: 'Hardware', link: '/guide/hardware' },
            { text: 'Installation', link: '/guide/installation' },
            { text: 'First boot and setup', link: '/guide/first-boot' },
          ],
        },
        {
          text: 'Using AudioPi',
          items: [
            { text: 'The web app', link: '/guide/web-app' },
            { text: 'AudioPi on a computer', link: '/guide/desktop-app' },
            { text: 'Notifications', link: '/guide/notifications' },
            { text: 'Your library', link: '/guide/library' },
            { text: 'Playback and the queue', link: '/guide/playback' },
            { text: 'Playlists', link: '/guide/playlists' },
            { text: 'Search', link: '/guide/search' },
            { text: 'Editing tags', link: '/guide/tags' },
            { text: 'Library organizer', link: '/guide/organizer' },
            { text: 'Soulseek', link: '/guide/soulseek' },
            { text: 'Lyrics', link: '/guide/lyrics' },
            { text: 'Artist biographies', link: '/guide/artists' },
            { text: 'USB drives', link: '/guide/usb-drives' },
            { text: 'OLED display', link: '/guide/oled-display' },
            { text: 'Rotary encoder', link: '/guide/rotary-encoder' },
            { text: 'Power LED', link: '/guide/power-led' },
          ],
        },
        {
          text: 'Streaming and receivers',
          items: [
            { text: 'Spotify Connect', link: '/guide/spotify' },
            { text: 'AirPlay', link: '/guide/airplay' },
            { text: 'Bluetooth', link: '/guide/bluetooth' },
            { text: 'YouTube', link: '/guide/youtube' },
            { text: 'SoundCloud', link: '/guide/soundcloud' },
            { text: 'Bandcamp', link: '/guide/bandcamp' },
            { text: 'Jellyfin', link: '/guide/jellyfin' },
            { text: 'Radio', link: '/guide/radio' },
          ],
        },
        {
          text: 'System',
          items: [
            { text: 'Audio output', link: '/guide/audio-output' },
            { text: 'Equalizer', link: '/guide/equalizer' },
            { text: 'Network', link: '/guide/network' },
            { text: 'Settings reference', link: '/guide/settings' },
            { text: 'System information', link: '/guide/system-info' },
            { text: 'Logs', link: '/guide/logs' },
            { text: 'Troubleshooting', link: '/guide/troubleshooting' },
          ],
        },
      ],
      '/concepts/': [
        {
          text: 'Concepts',
          items: [
            { text: 'Architecture', link: '/concepts/' },
            { text: 'audiopid and its crates', link: '/concepts/audiopid' },
            { text: 'Sources', link: '/concepts/sources' },
            { text: 'The queue', link: '/concepts/queue' },
            { text: 'Hand-over and the audio switch', link: '/concepts/arbitration' },
            { text: 'The audio stack', link: '/concepts/audio-stack' },
            { text: 'The library index', link: '/concepts/library' },
            { text: 'The stream proxy', link: '/concepts/stream-proxy' },
            { text: 'Network and the hotspot', link: '/concepts/network' },
            { text: 'Filesystem and updates', link: '/concepts/filesystem' },
            { text: 'Security', link: '/concepts/security' },
          ],
        },
      ],
      '/api/': [
        {
          text: 'API',
          items: [
            { text: 'API overview', link: '/api/' },
            { text: 'API quickstart', link: '/api/quickstart' },
            { text: 'WebSocket', link: '/api/websocket' },
            { text: 'Commands', link: '/api/commands' },
            { text: 'Errors', link: '/api/errors' },
          ],
        },
        {
          text: 'REST by area',
          items: [
            { text: 'REST by area', link: '/api/rest/' },
            { text: 'System and settings', link: '/api/rest/system' },
            { text: 'Library', link: '/api/rest/library' },
            { text: 'Player', link: '/api/rest/player' },
            { text: 'Queue', link: '/api/rest/queue' },
            { text: 'Playlists', link: '/api/rest/playlists' },
            { text: 'Sources', link: '/api/rest/sources' },
            { text: 'Plugins', link: '/api/rest/plugins' },
            { text: 'Notifications', link: '/api/rest/notifications' },
            { text: 'Network', link: '/api/rest/network' },
            { text: 'Audio output', link: '/api/rest/audio' },
          ],
        },
        {
          text: 'Generated from the spec',
          items: [
            { text: 'API explorer', link: '/api/explorer' },
          ],
        },
      ],
      '/plugins/': [
        {
          text: 'Plugins',
          items: [
            { text: 'Plugins', link: '/plugins/' },
            { text: 'Tutorial: a catalogue plugin', link: '/plugins/tutorial' },
            { text: 'Writing a receiver', link: '/plugins/receivers' },
            { text: 'Settings, actions and the view', link: '/plugins/settings-and-view' },
            { text: 'Pages of its own', link: '/plugins/pages' },
            { text: 'Following the player', link: '/plugins/now-playing' },
            { text: 'Notifications', link: '/plugins/notifications' },
            { text: 'Wrapped programs and cover art', link: '/plugins/programs-and-art' },
            { text: 'install.sh, uninstall.sh and shipping', link: '/plugins/packaging' },
            { text: 'Testing a plugin', link: '/plugins/testing' },
          ],
        },
        {
          text: 'Reference',
          items: [
            { text: 'Reference: plugin.toml', link: '/plugins/manifest' },
            { text: 'Reference: the Source Plugin Protocol', link: '/plugins/protocol' },
          ],
        },
      ],
      '/development/': [
        {
          text: 'Development',
          items: [
            { text: 'Development', link: '/development/' },
            { text: 'The dev stack', link: '/development/dev-stack' },
            { text: 'A dev Pi', link: '/development/dev-pi' },
            { text: 'The phone app', link: '/development/phone-app' },
            { text: 'Push notifications', link: '/development/push-relay' },
            { text: 'AudioPi on a desktop', link: '/development/desktop-app' },
            { text: 'Conventions', link: '/development/conventions' },
            { text: 'Changing the API', link: '/development/api-changes' },
            { text: 'Testing', link: '/development/testing' },
            { text: 'Releases and the installer', link: '/development/releases' },
            { text: 'This website', link: '/development/website' },
          ],
        },
      ],
      '/project/': [
        {
          text: 'Project',
          items: [
            { text: 'Project', link: '/project/' },
            { text: 'Roadmap', link: '/project/roadmap' },
            { text: 'Design goals', link: '/project/goals' },
            { text: 'Open questions and risks', link: '/project/open-questions' },
            { text: 'License', link: '/project/license' },
          ],
        },
      ],
    },
  },
})
