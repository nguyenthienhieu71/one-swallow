# One Swallow

A 3D role-playing game about saving Earth. You wake up alone on a ship, 612 times farther from home than the Sun is, and you cannot remember why. A black hole is heading for the Solar System. Physics is the only weapon you have.

**[Play now](https://nguyenthienhieu71.github.io/one-swallow/)** · Desktop and mobile · English and Vietnamese · Saves by itself

The Vietnamese title is *Một Cánh Én*, from the proverb "one swallow does not make a spring".

![A glass shore beside a giant black hole](docs/1.jpg)

## What is in it

- **Five chapters and three worlds** to walk around in: a spinning ring-shaped ship, a planet with no sun, and a shore where one hour is eight years at home.
- **Two companions:** Cò, the ship's computer, and Đóm, a creature that speaks in colours and is hiding something from you.
- **Én, your little sister,** who grows up letter by letter. Both your ages are always on screen.
- **Role-playing:** choose a past, level up, raise four traits, and learn 14 laws of physics. What you say and do along the way changes how the story closes. There are two endings.
- **Fights are accidents in space,** not monsters. Read the sign, then pick the law that fits. Fire needs oxygen, so cut the oxygen.
- **Six puzzles** built on real formulas: artificial gravity, orbit transfers, navigating by pulsars, the kick of two merging black holes, and more.
- **A notebook of 38 ideas** about the universe. Each one is labelled as tested, theory, hypothesis or fiction.

![Inside the ring-shaped ship](docs/2.jpg)
![Fighting the cold at minus 230 degrees](docs/3.jpg)

## Where the physics is real

- The Wanderer has the mass of 10 Jupiters, so its event horizon has a radius of 28 m. It moves at 100 km/s, so with 29 years to go it is 612 AU from the Sun, and a letter from home takes three and a half days.
- The ring of the ship has a radius of 24 m and must turn about 6 times a minute to feel like Earth. A ball dropped inside it drifts sideways, exactly as the Coriolis effect says.
- The final solution rests on a prediction of general relativity: when two black holes of different mass merge, they give off gravitational waves unevenly, and the new black hole recoils. The game uses Fitchett's approximate formula, which peaks at about 175 km/s.
- The sky around the black holes is bent by calculation on the graphics card, not by using pictures.

## What is not real

- Nobody has ever seen a primordial black hole, a wormhole, or a person hibernating for years. Đóm and the Gate are fiction.
- The Wanderer and the Seed are drawn far larger than they would be, so that you can see them.
- For one hour to equal eight years, the planet must sit extremely close to a giant black hole spinning almost as fast as possible. The one in the game's sky is drawn as if it did not spin.
- The recoil formula only holds for two black holes that do not spin. The path after the kick is treated as a straight line.
- Fights are a game: the numbers for strength and danger are not physical quantities.

The motif was inspired by *Interstellar* and *Project Hail Mary*. The story, characters, art and sound are this project's own.

## Code

| File | What it does |
|---|---|
| `src/story.ts` | The whole story, kept apart from the display |
| `src/battle.ts` | Laws, accidents and the rules of a fight |
| `src/physics.ts` | Formulas, in SI units |
| `src/codex.ts` | The notebook |
| `src/puzzles.ts` | The six puzzles |
| `src/world.ts`, `models.ts`, `sky.ts` | The 3D world, the characters, the sky |
| `src/sound.ts` | Music and sound effects, made in the browser |

The tests play the story from start to end 120 times with random choices to make sure there are no dead ends, and check that a player who reads the signs wins far more often than one who guesses.

## Run it locally

```bash
npm install
npm run dev      # opens at http://localhost:5173
npm test
npm run build    # writes static files to dist
```

You need Node 22.18 or newer. Every push to `main` runs the tests on GitHub Actions, builds, and deploys to GitHub Pages. To jump to a scene while testing, add `?skip=gate` (or another scene name from `src/story.ts`) to the address.

Built with [three.js](https://threejs.org) (MIT). Fonts: Anybody and Be Vietnam Pro, under the SIL Open Font License. Code: [MIT](LICENSE).
