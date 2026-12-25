// Shared by the page and the 3D scene, outside React so pointer and scroll never re-render.
export const view = { active: -1, ringHover: -1, spin: 0, name: 0, intro: 0, loaded: false, px: 0, py: 0, tx: 0, ty: 0, mouse: false, invalidate: () => {} }
export const wake = () => view.invalidate()
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
