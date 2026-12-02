import { viteBundler } from '@vuepress/bundler-vite'
import { searchPlugin } from '@vuepress/plugin-search'
import { defaultTheme } from '@vuepress/theme-default'
import { defineUserConfig } from 'vuepress'
import { getDirname, path } from 'vuepress/utils'

import { openapiPlugin } from './openapi'

const __dirname = getDirname(import.meta.url)
const REPO = 'https://github.com/federicopasquarelli/audiopi'
const WEBSITE_REPO = 'https://github.com/federicopasquarelli/audiopi-website'
// AudioPi's OpenAPI spec, copied into this repository by `./dev.sh spec`
// (scripts/fetch-spec.py) from the one `cargo test` writes.
const SPEC = path.resolve(__dirname, '../../spec/openapi.json')

export default defineUserConfig({
  lang: 'en-US',
  title: 'AudioPi',
  description: 'A Raspberry Pi distribution that turns the board into a network music player.',

  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    ['meta', { name: 'theme-color', content: '#0a0a0a' }],
    ['link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }],
    ['link', { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' }],
    [
      'link',
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,400..700;1,400..700&display=swap',
      },
    ],
  ],

  bundler: viteBundler(),

  theme: defaultTheme({
    logo: '/logo.svg',
    repo: REPO,
    docsRepo: WEBSITE_REPO,
    docsBranch: 'main',
    docsDir: 'docs',
    editLinkText: 'Edit this page on GitHub',
    colorMode: 'auto',
    themePlugins: {
      // "Last updated" and contributors from each page's git history (the
      // docs image has git). E-mail addresses stay out of the published
      // pages: contributors lose theirs, and the changelog (every commit with
      // its author's e-mail, which the theme doesn't show) is off.
      git: {
        changelog: false,
        contributors: {
          transform: (contributors) => contributors.map((contributor) => ({ ...contributor, email: '' })),
        },
      },
    },

    navbar: [
      { text: 'Guide', link: '/guide/' },
      { text: 'Concepts', link: '/concepts/' },
      {
        text: 'API',
        children: [
          { text: 'Overview', link: '/api/' },
          { text: 'REST', link: '/api/rest/' },
          { text: 'WebSocket', link: '/api/websocket' },
          { text: 'Commands', link: '/api/commands' },
          { text: 'Reference (generated)', link: '/api/reference' },
          { text: 'Schemas (generated)', link: '/api/schemas' },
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
          children: ['/guide/', '/guide/hardware', '/guide/installation', '/guide/first-boot'],
        },
        {
          text: 'Using AudioPi',
          children: [
            '/guide/web-app',
            '/guide/notifications',
            '/guide/library',
            '/guide/playback',
            '/guide/playlists',
            '/guide/search',
            '/guide/tags',
            '/guide/organizer',
            '/guide/soulseek',
            '/guide/lyrics',
            '/guide/usb-drives',
            '/guide/oled-display',
            '/guide/rotary-encoder',
            '/guide/power-led',
          ],
        },
        {
          text: 'Streaming and receivers',
          children: ['/guide/spotify', '/guide/airplay', '/guide/bluetooth', '/guide/youtube', '/guide/soundcloud', '/guide/bandcamp', '/guide/jellyfin', '/guide/radio'],
        },
        {
          text: 'System',
          children: ['/guide/audio-output', '/guide/equalizer', '/guide/network', '/guide/settings', '/guide/system-info', '/guide/logs', '/guide/troubleshooting'],
        },
      ],
      '/concepts/': [
        {
          text: 'Concepts',
          children: [
            '/concepts/',
            '/concepts/audiopid',
            '/concepts/sources',
            '/concepts/queue',
            '/concepts/arbitration',
            '/concepts/audio-stack',
            '/concepts/library',
            '/concepts/stream-proxy',
            '/concepts/network',
            '/concepts/filesystem',
            '/concepts/security',
          ],
        },
      ],
      '/api/': [
        {
          text: 'API',
          children: ['/api/', '/api/quickstart', '/api/websocket', '/api/commands', '/api/errors'],
        },
        {
          text: 'REST by area',
          children: [
            '/api/rest/',
            '/api/rest/system',
            '/api/rest/library',
            '/api/rest/player',
            '/api/rest/queue',
            '/api/rest/playlists',
            '/api/rest/sources',
            '/api/rest/plugins',
            '/api/rest/notifications',
            '/api/rest/network',
            '/api/rest/audio',
          ],
        },
        {
          text: 'Generated from the spec',
          children: ['/api/reference', '/api/schemas'],
        },
      ],
      '/plugins/': [
        {
          text: 'Plugins',
          children: [
            '/plugins/',
            '/plugins/tutorial',
            '/plugins/receivers',
            '/plugins/settings-and-view',
            '/plugins/pages',
            '/plugins/now-playing',
            '/plugins/notifications',
            '/plugins/programs-and-art',
            '/plugins/packaging',
            '/plugins/testing',
          ],
        },
        {
          text: 'Reference',
          children: ['/plugins/manifest', '/plugins/protocol'],
        },
      ],
      '/development/': [
        {
          text: 'Development',
          children: [
            '/development/',
            '/development/dev-stack',
            '/development/dev-pi',
            '/development/phone-app',
            '/development/conventions',
            '/development/api-changes',
            '/development/testing',
            '/development/releases',
            '/development/website',
          ],
        },
      ],
      '/project/': [
        {
          text: 'Project',
          children: ['/project/', '/project/roadmap', '/project/goals', '/project/open-questions', '/project/license'],
        },
      ],
    },
  }),

  plugins: [
    searchPlugin({ maxSuggestions: 12 }),
    openapiPlugin(SPEC),
  ],
})
