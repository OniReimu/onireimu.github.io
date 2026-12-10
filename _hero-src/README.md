# Hero banner source: "the last nodes"

Source of the pixel-art loop at the top of the homepage (`images/hero/last-nodes-{dark,light}.{mp4,png}`,
shown by `_includes/hero-banner.html`, styled at the end of `_sass/_skin.scss`). Jekyll does not publish
this folder (its name starts with `_`).

The scene is rendered with [pixelcore](https://github.com/xikhar/pixelcore) (MIT; built against commit
`d6ed15e`, v0.2.0). `main.js` started from pixelcore's `assets/pages/loop.js` page. The engine itself is
not kept here.

| file | what it is |
|---|---|
| `brief.json` | the night scene: shapes, tones, light, movers (496x135, fractions of the frame) |
| `make-light.py` | derives `brief-light.json` (the day scene) from `brief.json` |
| `patch-plan.mjs` | sets the two sky ramps after a plan is generated |
| `main.js` | the page: details, the unit's head, stars, mist, beacons, terminal text; `?light` = day |
| `DECISIONS.md`, `LOG.md` | the brief and the look rounds |

## Re-render

```sh
git clone https://github.com/xikhar/pixelcore .work/pixelcore        # .work/ is ignored locally
S=$PWD/.work/pixelcore/skills/pixelcore; export PX_PORT=8471
node $S/scripts/new-project.mjs .work/hero --kind loop --size 496x135
cp _hero-src/{main.js,brief.json,make-light.py,patch-plan.mjs,DECISIONS.md} .work/hero/ && cd .work/hero
node $S/scripts/serve.mjs --port 8471 --detach
node $S/scripts/refkit.mjs plan --brief brief.json --out plan.json && node patch-plan.mjs
python3 make-light.py && node $S/scripts/refkit.mjs plan --brief brief-light.json --out plan-light.json && node patch-plan.mjs plan-light.json
for v in dark light; do u=index.html; [ $v = light ] && u="index.html?light"
  node $S/scripts/record.mjs "$u" --out out/$v.mp4 --seconds 8 --fps 30 --twice --frames out/$v
  ffmpeg -y -framerate 30 -i out/$v/f_%05d.png -vf "scale=iw*4:ih*4:flags=neighbor" -c:v libx264 -profile:v high \
    -pix_fmt yuv420p -crf 20 -preset veryslow -tune animation -g 240 -movflags +faststart -an ../../images/hero/last-nodes-$v.mp4
  ffmpeg -y -i out/$v/f_00000.png -vf "scale=iw*2:ih*2:flags=neighbor" ../../images/hero/last-nodes-$v.png
done
```

Every motion is a function of `t mod 8 s`; `record.mjs <url> --out chk.mp4 --seconds 8 --check` confirms the seam.
The night palette is full (255 of 256 colours): a new lit material there needs room freed first.
