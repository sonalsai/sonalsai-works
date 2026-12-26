import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { applications, websites, works } from './src/works.js'
import title from './src/title.json'

const site = 'https://sonalsai-works.vercel.app/'
const me = { '@type': 'Person', name: 'Sonal Sai', url: 'https://sonalsai.vercel.app/', sameAs: ['https://github.com/sonalsai', 'https://www.linkedin.com/in/sonalsai'] }

// For search engines: who made this and what is on the page.
const data = {
  '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Sonal Sai | Applications and websites', url: site, image: `${site}share.jpg`, author: me,
  mainEntity: {
    '@type': 'ItemList',
    itemListElement: works.map((w, i) => ({
      '@type': 'ListItem', position: i + 1,
      item: { '@type': w.phone ? 'CreativeWork' : 'WebSite', name: w.name, description: w.line, url: w.url, image: `${site}shots/${w.shot}` },
    })),
  },
}

// The flat gallery, for anything that reads the page without JavaScript. Same markup as Card in main.jsx.
const card = w => {
  const tag = w.url ? 'a' : 'div'
  return `<li><${tag} class="card"${w.url ? ` href="${w.url}" target="_blank"` : ''}><div class="tile" style="--color:${w.color}"><img src="/shots/${w.shot}" alt="" loading="lazy"></div><h3>${w.name}${w.url ? '' : ' <small>Link coming soon</small>'}</h3><p>${w.line}</p></${tag}></li>`
}
const section = (name, list) => `<section class="${name.toLowerCase()}"><h2>${name}</h2><ul>${list.map(card).join('')}</ul></section>`
const flat = `<header><p class="intro">Applications and websites I have made. Pick one to open it.</p><h1 style="--width:${title.width / title.em}">${title.text}</h1></header><main>${section('Applications', applications)}${section('Websites', websites)}</main>`

const seo = {
  name: 'seo',
  transformIndexHtml: html => ({
    html: html.replace('<!--works-->', () => flat),
    tags: [{ tag: 'script', injectTo: 'head', attrs: { type: 'application/ld+json' }, children: JSON.stringify(data).replaceAll('<', '\\u003c') }],
  }),
}

export default defineConfig({ plugins: [react(), seo], build: { chunkSizeWarningLimit: 1200 } })
