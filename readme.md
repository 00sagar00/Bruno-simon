# Sagar Koirala — 3D Portfolio

An interactive 3D portfolio: drive a small car around a world to discover my projects, a bit about me, and how to contact me.

Live: https://sagar-koirala.com.np

## Built with
- [Three.js](https://threejs.org) for rendering, with custom GLSL shaders
- [cannon.js](https://github.com/schteppe/cannon.js) for physics
- GSAP for animations, Howler for sounds
- React + Vite

## Setup
Install [Node.js](https://nodejs.org/en/download/), then:

```bash
# Install dependencies
npm install

# Start the dev server
npm run dev

# Build for production in the dist/ directory
npm run build
```

## Customizing
- `src/javascript/config/brand.js`: name, role, intro text, links, social images
- `src/javascript/config/projects.js`: projects (texts, links, optional screenshots)
- `src/javascript/World/Landmarks.js`: pagoda temple and Mt. Everest
- Add `#debug` to the URL to open the debug panel

## License
MIT, see [license.md](license.md).
