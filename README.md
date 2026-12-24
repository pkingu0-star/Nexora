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

This prototype uses local activity only. Shared evolution and multiplayer are future ideas.

## v0.2 · Community stars

[Explore Nexora](https://pkingu0-star.github.io/Nexora/)

Every current public GitHub stargazer gets a golden star at a position derived from their GitHub ID. Open ★ to see profiles and sync status. GitHub Actions refreshes stars.json on a star and every three hours. The browser checks the public snapshot on load and every five minutes while visible. Unstarring removes the star after sync. If requests fail or are rate limited, the last successful snapshot stays visible. No access token required.

Planet textures now use domain seeds. Explore also searches descriptions.

## v0.3 · Mission control

Open Universe to explore. AI guide is an offline bilingual naive Bayes topic classifier. Discover accepts ASCII domains with DNS A records. Added links are untrusted. Ownership requires a TXT challenge and allows a hue change. Keep the private proof in browser storage. Fossils shows up to 100 events. Run Check DNS twice at least 24 hours apart with NXDOMAIN each time to mark a black hole. Check again after DNS recovery to restore it. DNS does not measure HTTP availability.

Local mode keeps discoveries on this device. Shared mode polls the Supabase Edge Function every ten seconds while visible. Domains, pseudonymous pilot IDs and activity are public in shared mode. First discovery is the first successful database insert. Aliases are not authenticated identities. DNS queries use Google Public DNS. Rate limits are basic and intended for a prototype.

To deploy a fresh environment, apply the SQL migration in supabase/migrations, deploy the universe function with its config, and set endpoint in universe.js to its public HTTPS URL. The server uses Supabase-provided environment secrets. Never place a service key in browser code. Import the GitHub repository in Vercel as a static project.

## v0.4 · Galaxy map

Press M or open Map. Select a planet to inspect it, save it on this browser, or jump to it. Search by domain, name or sector. Activity lists the latest twelve shared events. Select one to locate its planet. Each map page holds sixteen destinations.

## v0.5 · Free flight

Select Fly. Drag or use arrows to steer, W/S for thrust, A/D for lateral movement, Shift to boost and Space to brake. Touch controls support steering and thrust. Regroup returns to the meeting area. Open the online counter to locate a pilot. Atlas opens the nearest planet.

Flight shares a temporary random callsign, position and orientation via a public Supabase Realtime broadcast channel while the flight tab is visible. No flight history is written by Nexora. Messages are untrusted, callsigns are unauthenticated and each client displays up to 48 peers. Connections depend on the project quota. Inactive pilots expire after six seconds.

## v0.6 · Pilot lounge

Fly opens the shipyard for new pilots. Ship changes the nickname, hull and paint locally. The four characters shown beside a name identify a temporary session. Anyone can pick a nickname. These are not verified accounts.

Chat (T) is public to pilots in the flight channel. Nexora holds up to 50 lines in memory until you exit flight. Click another pilot’s name in chat to mute or unmute that session. Avoid sharing sensitive information. The 160-character cap and cooldown are client-side controls, not server moderation.

Within 28 units of a planet the ship brakes. Accept to view its atlas entry or decline to continue flying. Leave the 42-unit zone to rearm the prompt.

## Licensing

Required Notice: Copyright © 2026 Evelin (pkingu0-star). https://github.com/pkingu0-star/Nexora

Choose the license that covers your use of this version of NEXORA.

- **[PolyForm Noncommercial 1.0.0](LICENSE.md)** covers the purposes it permits, including noncommercial use, without a commercial fee. Preserve the required notice and pass along the terms or their official URL when distributing copies.
- **[NEXORA Commercial License](COMMERCIAL-LICENSE.md)** requires prior written approval and an agreement with Evelin for commercial uses outside PolyForm. The default royalty is **10% of gross commercial revenue attributable to NEXORA**, with quarterly reporting. Different pricing requires written agreement.

To request a private contact channel, [open a GitHub issue](https://github.com/pkingu0-star/Nexora/issues/new?title=Commercial%20licensing%20inquiry) and mention @pkingu0-star. Keep personal and financial information out of public issues.

These terms apply from this licensing change onward. For older versions, check the license supplied with the relevant commit. This change does not revoke prior grants. Third-party components retain their own terms.
