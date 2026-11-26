# راس براس — Ras b Ras (v3)

Original 2D 1v1 "big head" football game for mobile (landscape). HTML5 canvas, no external assets:
every character, skin, the stadium, crowd and sound are drawn or synthesised in code.

## Play
`index.html` + `js/` (published as an Artifact, which adds the document skeleton).

## What's in it
- **8 characters** (vector art, live faces with 7 expressions, eyes follow the ball), each with a super power:
  بركان fire · صقيع freeze · شرارة lightning · ريشة tornado · نيزك meteor · شبح ghost ball · الأسطى quake · طوبة brick wall.
- **Skins:** 7 shoes, 5 hats (incl. طربوش), 4 glasses — bought once, worn by any character you own.
- **Upgrades:** speed / jump / shot / super-power charge, 5 levels each per character.
- **Economy:** start with 1000 coins; a match costs 100 and each side puts in 100 —
  win takes the 200 pot, draw refunds your 100, loss gets nothing. Daily gift 300, free training (+25 per win).
  Saved in the browser (localStorage).
- **Controls:** ◀ ▶, one action button (header if the ball is at the head, kick if it is at the foot), jump.
  The super power is a round button in the top corner (opposite pause) that fills while it charges, glows when ready,
  and shows the character's power icon.
  Keyboard: ← → / A D move, ↑ / W jump, Space / S action, Shift / Q super. Local 2-player on one phone.
- Opponent AI scales with your results (starts easy); matches are 90 s.
- Home screen: your profile name (tap to edit) and trophies, your character on the pitch, play button bottom-right, tiles for players, skins, training, 2 players and the daily gift.

## Files
- `js/art.js` — character/skin vector generator, raster cache, live faces.
- `js/game.js` — stadium, physics, animation rig, powers, AI, HUD, audio.
- `js/ui.js` — menus, character/skin shop, upgrades, coins, touch controls.
- `art/` — first character drafts and the character sheet. `lab/` — animation test page.
- `legacy/v1.html` — the first prototype.
