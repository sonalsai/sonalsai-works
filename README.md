# Sonal Sai | Applications and websites

A 3D showcase of the applications and websites I've made.

**[sonalsai-works.vercel.app](https://sonalsai-works.vercel.app)**

[![My name in 3D letters with my works circling around it](public/share.jpg)](https://sonalsai-works.vercel.app)

My works circle around my name. Scroll down and each one flies into its own box in the gallery. Click any of them to open it in a new tab.

## Features

- Real 3D made with Three.js, lined up with normal page text and links
- Works with a mouse, touch and the keyboard
- Stays still for visitors who ask for reduced motion
- Shows a flat gallery when 3D or JavaScript isn't available

## Built with

[React](https://react.dev), [Three.js](https://threejs.org), [React Three Fiber](https://r3f.docs.pmnd.rs) and [Vite](https://vite.dev). Hosted on [Vercel](https://vercel.com).

## Run it

You need [Node.js](https://nodejs.org) 22.12 or newer.

```bash
git clone https://github.com/sonalsai/sonalsai-works.git
cd sonalsai-works
npm install
npm run dev
```

Then open the address it prints. `npm run build` makes the finished site in `dist`, and `npm run preview` shows it.

## Change it

**Add a work.** Put its picture in `public/shots` (960 × 660 for a website, 560 × 1200 for a phone app), then add a line to [`src/works.js`](src/works.js):

```js
{ name: 'My Site', line: 'What it does, in one line.', url: 'https://example.com', shot: 'my-site.webp', color: '#36C5F0' },
```

Works appear in the order they are listed. Without a `url`, the card says "Link coming soon".

**Change the 3D name.** This needs [uv](https://docs.astral.sh/uv/):

```bash
uvx --from 'fonttools[woff]' --with uharfbuzz python tools/title.py "New name"
```

**Move to a new address.** Replace `sonalsai-works.vercel.app` in `index.html`, `vite.config.js`, `public/robots.txt`, `public/sitemap.xml` and this file.

## Where things are

| Path | What it holds |
| --- | --- |
| `src/works.js` | The list of works |
| `src/main.jsx` | The page: name, sections and cards |
| `src/Scene.jsx` | The 3D scene |
| `src/view.js` | What the page and the 3D scene share |
| `src/title.json` | The letter shapes of the 3D name, made by `tools/title.py` |
| `vite.config.js` | The build, plus the data for search engines and the gallery without JavaScript |
| `public` | Pictures, fonts and the files search engines read |
