<div align="center">

![Cosmic Generative Art running in a browser](docs/studio.png)

[![Live](https://img.shields.io/badge/Live_app-GitHub_Pages-ff4fa8?style=flat-square&labelColor=0a0620)](https://bigo47025.github.io/cosmic-generative-art/)
[![No server](https://img.shields.io/badge/Runs-in_your_browser-4fe3ff?style=flat-square&labelColor=0a0620)](#privacy)
[![License](https://img.shields.io/badge/License-MIT-lightgrey?style=flat-square&labelColor=0a0620)](LICENSE)

</div>

# Cosmic Generative Art

Seeded generative art with a cosmic cowboy feel: starfields, flying saucers, ringed planets, desert mesas, saguaro cacti and a lonesome hat on a fence post, all under neon skies. One seed always makes the same picture, so you can share a seed and everyone sees the same sky.

**[Open the live app](https://bigo47025.github.io/cosmic-generative-art/)**

## What you can do

- Press **New seed** (or hit the space bar) for a fresh scene
- Type any seed you like, such as `my-first-sky`, and get the same picture every time
- Pick a size: square 1200 × 1200, wide 1600 × 900, or tall 1080 × 1350
- Pick one of **six palettes** (Neon dusk, Desert midnight, Teal aurora, Sunrise rodeo, Synth sun, Cactus candy), or let the seed choose
- Turn layers on or off: nebula, stars, shooting stars, flying saucers, cacti, hat on a post, film grain
- **Download PNG**, or **Copy link**: the link holds the seed, size and palette, so it opens the exact same picture
- Jump back to any of your last ten seeds from the thumbnail strip

## Gallery

Nine pictures from the app, each reproducible with the seed under it. Click one to see it full size.

| | | |
| :---: | :---: | :---: |
| <a href="gallery/01-dusty-comet-101.jpg"><img src="gallery/01-dusty-comet-101.jpg" width="260" alt="Generative art, seed dusty-comet-101"></a><br><sub><code>dusty-comet-101</code></sub> | <a href="gallery/02-neon-mesa-202.jpg"><img src="gallery/02-neon-mesa-202.jpg" width="260" alt="Generative art, seed neon-mesa-202"></a><br><sub><code>neon-mesa-202</code></sub> | <a href="gallery/03-lonesome-saucer-303.jpg"><img src="gallery/03-lonesome-saucer-303.jpg" width="260" alt="Generative art, seed lonesome-saucer-303"></a><br><sub><code>lonesome-saucer-303</code></sub> |
| <a href="gallery/04-electric-moon-404.jpg"><img src="gallery/04-electric-moon-404.jpg" width="260" alt="Generative art, seed electric-moon-404"></a><br><sub><code>electric-moon-404</code></sub> | <a href="gallery/05-silver-canyon-505.jpg"><img src="gallery/05-silver-canyon-505.jpg" width="260" alt="Generative art, seed silver-canyon-505"></a><br><sub><code>silver-canyon-505</code></sub> | <a href="gallery/06-howdy-nebula-606.jpg"><img src="gallery/06-howdy-nebula-606.jpg" width="260" alt="Generative art, seed howdy-nebula-606"></a><br><sub><code>howdy-nebula-606</code></sub> |
| <a href="gallery/07-midnight-coyote-707.jpg"><img src="gallery/07-midnight-coyote-707.jpg" width="260" alt="Generative art, seed midnight-coyote-707"></a><br><sub><code>midnight-coyote-707</code></sub> | <a href="gallery/08-wild-horizon-808.jpg"><img src="gallery/08-wild-horizon-808.jpg" width="260" alt="Generative art, seed wild-horizon-808"></a><br><sub><code>wild-horizon-808</code></sub> | <a href="gallery/09-golden-rodeo-909.jpg"><img src="gallery/09-golden-rodeo-909.jpg" width="260" alt="Generative art, seed golden-rodeo-909"></a><br><sub><code>golden-rodeo-909</code></sub> |

A wide one:

<img src="gallery/wide-howdy-nebula-606.jpg" width="640" alt="Wide generative artwork, seed howdy-nebula-606">

## How it works

Each picture is drawn in layers, back to front:

1. A sky gradient in the palette's colors
2. Soft nebula clouds, blended with the `screen` mode
3. Stars, a few four-point sparkles, and shooting stars
4. A moon with craters, a ringed or banded planet, or a retro striped sun
5. Far mesas, then flying saucers with glowing lights and a tractor beam
6. Nearer mesas and rolling dunes
7. Cacti, and a cowboy hat on a fence post
8. A vignette and film grain

Randomness comes from a seeded generator (`mulberry32`, started from a hash of your seed text), so a seed always draws the same thing. Each layer gets its own generator derived from the seed, so **switching a layer off never changes the rest of the picture**.

```js
// art.js: the same seed text always gives the same numbers
var next = mulberry32(xmur3(String(seed))());
```

## Privacy

Everything is drawn on your device with the browser's canvas. No images are loaded and nothing is uploaded.

## Run it yourself

```bash
git clone https://github.com/Bigo47025/cosmic-generative-art
cd cosmic-generative-art
python3 -m http.server 8000     # then open http://localhost:8000
```

To draw one picture from your own page:

```html
<canvas id="c"></canvas>
<script src="art.js"></script>
<script>CosmicArt.render(document.getElementById("c"), "my-first-sky", { size: "wide", ufos: false });</script>
```

## Files

| File | What it is |
| --- | --- |
| `index.html` | The page |
| `app.js` | Buttons, seed history, links and PNG download |
| `art.js` | The artwork code: palettes, random numbers, every layer |
| `styles.css` | The look |
| `gallery/` | Rendered examples from the README |
| `docs/` | Screenshot of the app |

## License

MIT. See [LICENSE](LICENSE).
