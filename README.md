# NEXORA
### The Internet is Alive.

Fly between 16 handpicked websites. Each world has a procedural surface, a color and an energy level that grows with your visits.

Open **index.html** in a modern browser. No installation or build required.

- Select a nearby planet or use the arrow keys. Explore searches by name, domain or sector.
- Drag to spin the selected globe. Random jump picks another destination.
- Visit site opens the external page. Both visits and Energize add one energy.
- At 4 energy a moon joins the orbit. At 8 the rings fill in. At 12 the world has four orbiting lights.
- Flight log keeps the last 100 events on this browser. Storage on file URLs depends on browser settings.

## Development
Serve this directory with any static server. The Canvas renderer projects procedural noise onto shaded spheres and caches each surface. Add entries to worlds in atlas.js at the end to preserve saved planet IDs.

This prototype uses local activity only. Shared evolution, GitHub event integration and multiplayer are future ideas.
