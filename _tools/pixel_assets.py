# /// script
# requires-python = ">=3.9"
# dependencies = ["pillow"]
# ///
"""Pixel-art assets for the skin (_sass/_skin.scss). Run from the repo root:

    uv run _tools/pixel_assets.py footer    # images/skin/sky-*.png and noise.png
    uv run _tools/pixel_assets.py icons     # prints the $sk-icons map to paste into _sass/_skin.scss
    uv run _tools/pixel_assets.py sprites   # prints the $sk-sprites map, likewise
"""
import random
import sys
from PIL import Image

OUT = "images/skin"


# ---- footer skyline: alpha masks, tinted in CSS; drawn at 1x, saved at 2x ------------------
W, H = 496, 48
G = H - 2  # top row of the 2px ground


def new(w=W):
    return Image.new("L", (w, H), 0)


def rect(im, x0, y0, x1, y1, v=255):
    for y in range(max(0, y0), min(H, y1)):
        for x in range(x0, x1):
            im.putpixel((x % im.width, y), v)


def save_mask(im, name, scale=2):
    a = im.resize((im.width * scale, im.height * scale), Image.NEAREST)
    out = Image.new("LA", a.size, 0)
    out.putalpha(a)
    out.save(f"{OUT}/{name}.png", optimize=True)


def footer():
    # far ruins (tiles horizontally)
    rnd = random.Random(11)
    far = new()
    x = 0
    while x < W - 16:
        w = rnd.choice([18, 22, 26, 30, 38, 46])
        h = rnd.randint(10, 30)
        if x + w > W - 4:
            break
        top = G - h
        rect(far, x, top, x + w, G)
        cx = x
        while cx < x + w:  # broken roof line
            cw = rnd.choice([2, 3, 4, 6])
            cut = rnd.choice([0, 0, 1, 2, 3, 5, 8]) if rnd.random() < 0.55 else 0
            rect(far, cx, top, min(cx + cw, x + w), top + cut, 0)
            cx += cw
        for wy in range(top + 9, G - 4, 6):  # windows
            for wx in range(x + 3, x + w - 3, 5):
                if rnd.random() < 0.6:
                    rect(far, wx, wy, wx + 2, wy + 3, 0)
        x += w + rnd.choice([3, 6, 10, 16, 24])
    save_mask(far, "sky-far")

    # near clutter (tiles horizontally): ground, rubble, pines, poles and cables
    rnd = random.Random(5)
    near = new()
    rect(near, 0, G, W, H)

    def rubble(cx, w, h):
        for i in range(w):
            t = abs(i - w / 2) / (w / 2)
            hh = max(1, round(h * (1 - t ** 1.6)) + rnd.choice([-1, 0, 0, 1]))
            rect(near, cx + i, G - hh, cx + i + 1, G)

    def pine(cx, h):
        for i in range(h):
            half = 1 + (i * 3) // h if i % 3 else max(0, (i * 3) // h - 1)
            rect(near, cx - half, G - h + i, cx + half + 1, G - h + i + 1)
        rect(near, cx, G - 1, cx + 1, G)

    def pole(cx, h, lean):
        for i in range(h):
            rect(near, cx + (i * lean) // h, G - 1 - i, cx + (i * lean) // h + 1, G - i)
        rect(near, cx + lean - 3, G - h, cx + lean + 4, G - h + 1)
        return cx + lean, G - h

    def cable(a, b, sag):
        (x0, y0), (x1, y1) = a, b
        for i in range(x1 - x0 + 1):
            t = i / (x1 - x0)
            near.putpixel(((x0 + i) % W, min(round(y0 + (y1 - y0) * t + sag * 4 * t * (1 - t)), G - 1)), 255)

    rubble(6, 30, 6); rubble(40, 12, 3); rubble(284, 18, 4); rubble(408, 34, 7); rubble(472, 16, 4)
    pine(70, 9); pine(77, 6); pine(322, 10); pine(330, 6); pine(396, 7)
    p1 = pole(96, 20, 2); p2 = pole(134, 15, -3)
    cable(p1, p2, 4)
    p3 = pole(300, 13, 3); p4 = pole(346, 19, -2); p5 = pole(388, 16, 3)
    cable(p3, p4, 4); cable(p4, p5, 5)
    q = pole(452, 19, -2)
    for i in range(14):  # a snapped cable
        near.putpixel((q[0] + 1 + i // 2, min(G - 1, q[1] + 1 + i)), 255)
    # x 146..272 stays clear: the relay scene (120px wide) is laid there, at x = 150
    save_mask(near, "sky-near")

    # the relay scene (not repeated): station, mast and dish, the unit and its terminal
    scene, light = new(120), new(120)
    sx = 44
    rect(scene, sx, G - 18, sx + 62, G)
    rect(scene, sx - 3, G - 21, sx + 66, G - 18)
    for i, hgt in enumerate([2, 3, 4, 4, 3, 4, 5, 4, 3, 2, 3, 2]):  # overgrowth on the roof
        rect(scene, sx + 2 + i * 3, G - 21 - hgt, sx + 5 + i * 3, G - 21)
    rect(scene, sx + 24, G - 12, sx + 33, G, 0)
    rect(scene, sx + 25, G - 11, sx + 32, G)  # door
    rect(scene, sx + 5, G - 14, sx + 11, G - 12, 0)
    rect(scene, sx + 14, G - 14, sx + 20, G - 12, 0)
    for vy in (G - 13, G - 11, G - 9):
        rect(scene, sx + 44, vy, sx + 56, vy + 1, 0)
    mx = sx + 52
    rect(scene, mx, 3, mx + 3, G - 21)
    rect(scene, mx - 2, 9, mx + 5, 10)
    rect(scene, mx - 1, 15, mx + 4, 16)
    for i, (a, b) in enumerate([(4, 9), (2, 10), (1, 10), (1, 9), (2, 7)]):  # dish
        rect(scene, mx - 14 + a, 17 + i, mx - 14 + b + 3, 18 + i)
    rect(scene, mx - 3, 19, mx, 20)
    rect(light, mx, 0, mx + 3, 2)  # beacon
    unit = ["...#......", "...#......", "..######..", ".########.", ".##...###.", ".##...###.", ".########.",
            ".########.", ".########.", ".########.", "..######..", "..##..##.."]
    for y, row in enumerate(unit):
        for x, c in enumerate(row):
            if c == "#":
                scene.putpixel((8 + x, G - len(unit) + y), 255)
    rect(light, 11, G - 8, 14, G - 6)  # visor
    tx = 26
    rect(scene, tx, G - 11, tx + 10, G - 5)
    rect(scene, tx + 1, G - 10, tx + 9, G - 6, 0)
    rect(scene, tx + 4, G - 5, tx + 6, G - 1)
    rect(scene, tx + 2, G - 1, tx + 8, G)
    rect(light, tx + 1, G - 10, tx + 9, G - 6)  # terminal screen
    save_mask(scene, "sky-scene")
    save_mask(light, "sky-light")

    # static for the 404 page
    rnd = random.Random(404)
    noise = Image.new("L", (64, 64), 0)
    for y in range(64):
        for x in range(64):
            if rnd.random() < 0.42:
                noise.putpixel((x, y), 255)
    save_mask(noise, "noise")


# ---- icons: 9x9 bitmaps -> SVG data URIs used as CSS masks --------------------------------
ICONS = {
    "fa-map-marker-alt": "..#####..|.#######.|.##...##.|.##...##.|.##...##.|.#######.|..#####..|...###...|....#....",
    "fa-envelope": ".........|#########|##.....##|#.#...#.#|#..#.#..#|#...#...#|#.......#|#########|.........",
    "fa-users": ".........|.##...##.|.##...##.|.........|####.####|####.####|####.####|.........|.........",
    "fa-moon": "...####..|..###....|.###.....|.###.....|.###.....|.####...#|..#######|...#####.|.........",
    "fa-sun": "....#....|.#.....#.|...###...|..#####..|#.#####.#|..#####..|...###...|.#.....#.|....#....",
}
GLYPH = {"R": "####.|#...#|#...#|####.|#.#..|#..#.|#...#", "G": ".###.|#...#|#....|#.###|#...#|#...#|.###.",
         "D": "##.|#.#|#.#|#.#|##.", "d": "..#|..#|.##|#.#|.##", "b": "#..|#..|##.|#.#|##.",
         "i": "#|.|#|#|#", "n": "...|...|##.|#.#|#.#"}
# letters cut out of a square, as (glyph, x, y)
TILES = {"fa-researchgate": [("R", 2, 1)], "fa-linkedin": [("i", 2, 2), ("n", 4, 2)],
         "ai-dblp": [("d", 1, 2), ("b", 5, 2)], "fa-graduation-cap": [("G", 2, 1)],
         "ai-orcid-square": [("i", 2, 2), ("D", 4, 2)]}


def runs(rows, on):
    """SVG path data: one 1px-high rectangle per horizontal run of set cells."""
    d = ""
    for y, row in enumerate(rows):
        x = 0
        while x < len(row):
            if row[x] == on:
                x1 = x
                while x1 < len(row) and row[x1] == on:
                    x1 += 1
                d += f"M{x} {y}h{x1 - x}v1h-{x1 - x}z"
                x = x1
            else:
                x += 1
    return d


def icons():
    rows = {k: v.split("|") for k, v in ICONS.items()}
    for name, letters in TILES.items():
        g = [["#"] * 9 for _ in range(9)]
        for glyph, x0, y0 in letters:
            for y, row in enumerate(GLYPH[glyph].split("|")):
                for x, c in enumerate(row):
                    if c == "#":
                        g[y0 + y][x0 + x] = "."
        rows[name] = ["".join(r) for r in g]
    print("$sk-icons: (")
    for name, bitmap in rows.items():
        print(f"  {name}: \"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 9 9' "
              f"shape-rendering='crispEdges'%3E%3Cpath d='{runs(bitmap, '#')}'/%3E%3C/svg%3E\",")
    print(");")


# ---- sprites: 12px-tall silhouettes that stand on the section bars ---------------------------
def sprites():
    H = 12

    def canvas(w):
        return [[0] * w for _ in range(H)]

    def r(c, x0, y0, x1, y1, v=1):
        for y in range(max(0, y0), min(H, y1)):
            for x in range(max(0, x0), min(len(c[0]), x1)):
                c[y][x] = v

    def art(c, x0, y0, rows):
        for y, row in enumerate(rows):
            for x, ch in enumerate(row):
                if ch == "#":
                    c[y0 + y][x0 + x] = 1

    def pole(c, x, h, lean):
        for i in range(h):
            r(c, x + (i * lean) // h, H - 1 - i, x + (i * lean) // h + 1, H - i)
        r(c, x + lean - 2, H - h, x + lean + 3, H - h + 1)
        return x + lean, H - h

    def cable(c, a, b, sag):
        (x0, y0), (x1, y1) = a, b
        for i in range(x1 - x0 + 1):
            t = i / (x1 - x0)
            c[min(H - 1, round(y0 + (y1 - y0) * t + sag * 4 * t * (1 - t)))][x0 + i] = 1

    def pine(c, cx, h):
        for i in range(h):
            half = 1 + (i * 3) // h if i % 3 else max(0, (i * 3) // h - 1)
            r(c, cx - half, H - h + i, cx + half + 1, H - h + i + 1)

    S = {}
    c = canvas(24)   # relay: a guyed mast and its cabinet
    r(c, 11, 0, 13, 12); r(c, 8, 2, 16, 3); r(c, 9, 5, 15, 6)
    for i in range(8): c[4 + i][10 - i] = 1; c[4 + i][13 + i] = 1
    r(c, 15, 8, 21, 12); r(c, 16, 9, 18, 10, 0)
    S['relay'] = c
    c = canvas(30)   # tower: a gutted block and its rubble
    r(c, 3, 1, 19, 12)
    for x, cut in [(3, 3), (5, 2), (7, 0), (9, 1), (11, 4), (13, 5), (15, 2), (17, 4)]: r(c, x, 1, x + 2, 1 + cut, 0)
    for wy in (6, 9):
        for wx in (5, 9, 13, 16): r(c, wx, wy, wx + 2, wy + 2, 0)
    r(c, 9, 6, 11, 8)  # one window bricked up
    for i, hh in enumerate([1, 2, 2, 3, 3, 2, 3, 2, 1, 1]): r(c, 19 + i, H - hh, 20 + i, H)
    S['tower'] = c
    c = canvas(30)   # pines and a rock
    pine(c, 5, 11); pine(c, 13, 7); pine(c, 21, 9)
    for i, hh in enumerate([1, 2, 3, 3, 2]): r(c, 25 + i, H - hh, 26 + i, H)
    S['pines'] = c
    c = canvas(22)   # tank: a water tower
    r(c, 6, 0, 16, 1); r(c, 4, 1, 18, 6); r(c, 5, 6, 17, 7)
    r(c, 5, 7, 6, 12); r(c, 16, 7, 17, 12); r(c, 10, 7, 12, 12)
    for i in range(4): c[7 + i][6 + i] = 1; c[7 + i][15 - i] = 1
    r(c, 3, 11, 8, 12); r(c, 14, 11, 19, 12)
    S['tank'] = c
    c = canvas(46)   # poles: a line with one span down
    a = pole(c, 4, 11, 1); b = pole(c, 22, 9, -2); d = pole(c, 41, 11, 2)
    cable(c, a, b, 2)
    for i in range(8): c[min(H - 1, b[1] + 1 + i)][b[0] + 1 + i // 2] = 1
    S['poles'] = c
    c = canvas(28)   # unit: the maintenance unit at its terminal
    art(c, 2, 0, ['...#......', '...#......', '..######..', '.########.', '.##...###.', '.##...###.', '.########.',
                  '.########.', '.########.', '.########.', '..######..', '..##..##..'])
    r(c, 15, 2, 26, 8); r(c, 16, 3, 25, 7, 0); r(c, 17, 4, 22, 5); r(c, 17, 6, 20, 7)
    r(c, 20, 8, 22, 11); r(c, 17, 11, 25, 12)
    S['unit'] = c
    c = canvas(28)   # dish: a ground station and a crate
    for i, (a, b) in enumerate([(2, 5), (2, 8), (3, 11), (4, 13), (5, 15), (7, 16), (9, 16), (11, 15)]): r(c, a, 0 + i, b + 1, 1 + i)
    r(c, 12, 2, 13, 3); r(c, 13, 1, 14, 2); r(c, 14, 0, 16, 1)   # feed arm
    r(c, 10, 8, 13, 12); r(c, 7, 11, 16, 12)
    r(c, 21, 8, 27, 12); r(c, 22, 9, 26, 10, 0)
    S['dish'] = c

    print("$sk-sprites: (")
    for name, c in S.items():
        print(f"  {name}: ({len(c[0])}, \"{runs(c, 1)}\"),")
    print(");")


if __name__ == "__main__":
    {"footer": footer, "icons": icons, "sprites": sprites}[sys.argv[1]]()
