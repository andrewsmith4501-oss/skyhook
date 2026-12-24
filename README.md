# Skyhook

A comic-style 3D swinging game. No build step: any static HTTPS host can serve this folder.

Play it once online, then add it to your home screen. It works offline after that.

| File | What it holds |
| --- | --- |
| `metro.js` | City plan, movement, combat, free roam crimes, Sky Race |
| `street.js` | Traffic and pedestrians |
| `district.js` | Shop signs, people, traffic lights |
| `renderer.js` | WebGL shaders, characters, weather, effects |
| `film.js` | Cutscene sets, characters, cameras |
| `sides.js` | Side stories, people, perks, casebook |
| `missions.js` | Every mission step, line of dialogue, choice and cutscene |
| `story.js` | Mission engine, bosses, suits, skills, ranks |
| `saves.js` | Three save slots |
| `audio.js` | Music and sound effects |
| `hq.js`, `main.js` | Menus, controls, HUD, game loop |

After changing files, raise the number in `sw.js` so installed copies update.
