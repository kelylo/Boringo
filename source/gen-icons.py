"""Pure-Python crisp SDF icon & splash PNG generator for Boringo V2.01."""
import math
import os
import struct
import zlib

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "boringo-upload", "icons")

def clamp(x, a=0.0, b=1.0):
    return a if x < a else b if x > b else x

def lerp(a, b, t):
    return a + (b - a) * t

def smin(a, b, k=0.095):
    h = max(k - abs(a - b), 0.0) / k
    return min(a, b) - h * h * k * 0.25

# Normalized cloud-creature lobes in [-0.5, 0.5] x [-0.5, 0.5]
LOBES = [
    (0.0, 0.01, 0.245),
    (-0.20, -0.05, 0.165),
    (0.04, -0.185, 0.172),
    (0.215, -0.09, 0.155),
    (0.23, 0.09, 0.155),
    (0.07, 0.19, 0.175),
    (-0.12, 0.165, 0.165),
    (-0.235, 0.07, 0.135),
]

def creature_sdf(nx, ny):
    d = 1e9
    for cx, cy, r in LOBES:
        cd = math.hypot(nx - cx, ny - cy) - r
        d = cd if d > 1e8 else smin(d, cd, 0.095)
    return d

def eye_sdf(nx, ny, cx, cy, rx, ry, ang_rad):
    dx, dy = nx - cx, ny - cy
    ca, sa = math.cos(ang_rad), math.sin(ang_rad)
    lx = dx * ca + dy * sa
    ly = -dx * sa + dy * ca
    px = lx / rx
    py = ly / ry
    return (math.hypot(px, py) - 1.0) * min(rx, ry)

def eyes_sdf(nx, ny):
    ang = math.radians(-11.0)
    e1 = eye_sdf(nx, ny, 0.035, -0.018, 0.048, 0.088, ang)
    e2 = eye_sdf(nx, ny, 0.175, 0.002, 0.048, 0.088, ang)
    return min(e1, e2)

def rrect_sdf(px, py, hw, hh, r):
    qx = abs(px) - (hw - r)
    qy = abs(py) - (hh - r)
    return math.hypot(max(qx, 0.0), max(qy, 0.0)) + min(max(qx, qy), 0.0) - r

def write_png(path, w, h, rows_bytes, color_type=6):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    raw = b"".join(b"\x00" + r for r in rows_bytes)
    comp = zlib.compress(raw, 6)
    def chunk(tag, data):
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)
    ihdr = struct.pack(">IIBBBBB", w, h, 8, color_type, 0, 0, 0)
    png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", comp) + chunk(b"IEND", b"")
    with open(path, "wb") as f:
        f.write(png)

def blend(dst_r, dst_g, dst_b, src_r, src_g, src_b, alpha):
    a = clamp(alpha)
    return (
        dst_r + (src_r - dst_r) * a,
        dst_g + (src_g - dst_g) * a,
        dst_b + (src_b - dst_b) * a,
    )

def sky_bg(u, v):
    t = clamp(0.55 * u + 0.55 * v)
    # #9BE2FF -> #76D1FF -> #4EBDF8
    if t < 0.5:
        k = t / 0.5
        r, g, b = lerp(155, 118, k), lerp(226, 209, k), lerp(255, 255, k)
    else:
        k = (t - 0.5) / 0.5
        r, g, b = lerp(118, 78, k), lerp(209, 189, k), lerp(255, 248, k)
    # Top-left liquid glass specular glow
    gd = math.hypot((u - 0.28) / 0.72, (v - 0.18) / 0.72)
    ga = (1.0 - clamp(gd)) ** 2 * 0.44
    return blend(r, g, b, 255, 255, 255, ga)

def render_app_icon(size, rounded=True, creature_scale=1.08, path=""):
    aa = 1.6 / size
    rows = []
    for y in range(size):
        row = bytearray(size * 4)
        v = (y + 0.5) / size
        for x in range(size):
            u = (x + 0.5) / size
            if rounded:
                rd = rrect_sdf(u - 0.5, v - 0.5, 0.5, 0.5, 0.225)
                if rd > aa:
                    continue
                alpha_out = clamp(0.5 - rd / aa)
            else:
                rd = -1.0
                alpha_out = 1.0
            r, g, b = sky_bg(u, v)
            # Soft subtle inner rim on rounded icon
            if rounded and rd > -0.022:
                rim_a = clamp(1.0 - abs(rd + 0.011) / 0.012) * 0.52
                r, g, b = blend(r, g, b, 255, 255, 255, rim_a)
            # Creature body
            nx = (u - 0.5) / creature_scale
            ny = (v - 0.515) / creature_scale
            cd = creature_sdf(nx, ny)
            if cd < aa * 1.4:
                ca = clamp(0.5 - cd / (aa / creature_scale + 1e-6))
                # Slight dark slate gradient across body
                bd = clamp(math.hypot(nx + 0.14, ny + 0.20) / 0.65)
                br = lerp(26, 5, bd)
                bg = lerp(38, 8, bd)
                bb = lerp(58, 15, bd)
                r, g, b = blend(r, g, b, br, bg, bb, ca)
                ed = eyes_sdf(nx, ny)
                if ed < aa * 1.4:
                    ea = clamp(0.5 - ed / (aa / creature_scale + 1e-6))
                    r, g, b = blend(r, g, b, 255, 255, 255, ea * ca)
            idx = x * 4
            row[idx] = int(clamp(r, 0, 255))
            row[idx + 1] = int(clamp(g, 0, 255))
            row[idx + 2] = int(clamp(b, 0, 255))
            row[idx + 3] = int(clamp(alpha_out * 255, 0, 255))
        rows.append(bytes(row))
    write_png(path, size, size, rows, 6)

def render_badge(size, path):
    aa = 1.6 / size
    sc = 1.18
    rows = []
    for y in range(size):
        row = bytearray(size * 4)
        v = (y + 0.5) / size
        for x in range(size):
            u = (x + 0.5) / size
            nx = (u - 0.5) / sc
            ny = (v - 0.5) / sc
            cd = creature_sdf(nx, ny)
            if cd > aa:
                continue
            ca = clamp(0.5 - cd / (aa / sc))
            ed = eyes_sdf(nx, ny)
            ea = clamp(0.5 - ed / (aa / sc))
            a = ca * (1.0 - ea)
            idx = x * 4
            row[idx] = 255
            row[idx + 1] = 255
            row[idx + 2] = 255
            row[idx + 3] = int(clamp(a * 255, 0, 255))
        rows.append(bytes(row))
    write_png(path, size, size, rows, 6)

def render_splash(w, h, path):
    # Precompute vertical gradient + central sky ambient glow, stamp creature tile at center.
    tile_sz = max(120, int(min(w, h) * 0.24))
    tx0 = (w - tile_sz) // 2
    ty0 = (h - tile_sz) // 2 - int(h * 0.02)
    tx1 = tx0 + tile_sz
    ty1 = ty0 + tile_sz
    aa = 1.6 / tile_sz
    # Build centered tile rows once
    tile_rows = {}
    for ty in range(tile_sz):
        v = (ty + 0.5) / tile_sz
        tr = []
        for tx in range(tile_sz):
            u = (tx + 0.5) / tile_sz
            rd = rrect_sdf(u - 0.5, v - 0.5, 0.5, 0.5, 0.225)
            if rd > aa:
                tr.append(None)
                continue
            ao = clamp(0.5 - rd / aa)
            r, g, b = sky_bg(u, v)
            if rd > -0.022:
                r, g, b = blend(r, g, b, 255, 255, 255, clamp(1.0 - abs(rd + 0.011) / 0.012) * 0.5)
            nx = (u - 0.5) / 1.08
            ny = (v - 0.515) / 1.08
            cd = creature_sdf(nx, ny)
            if cd < aa * 1.4:
                ca = clamp(0.5 - cd / (aa / 1.08))
                bd = clamp(math.hypot(nx + 0.14, ny + 0.20) / 0.65)
                r, g, b = blend(r, g, b, lerp(26, 5, bd), lerp(38, 8, bd), lerp(58, 15, bd), ca)
                ed = eyes_sdf(nx, ny)
                if ed < aa * 1.4:
                    ea = clamp(0.5 - ed / (aa / 1.08))
                    r, g, b = blend(r, g, b, 255, 255, 255, ea * ca)
            tr.append((r, g, b, ao))
        tile_rows[ty] = tr
    # Background row cache (step 1 only in center, smooth everywhere)
    rows = []
    cx = w * 0.5
    cy = h * 0.46
    rad = max(w, h) * 0.52
    for y in range(h):
        in_tile_y = ty0 <= y < ty1
        dy = (y - cy) / rad
        dy2 = dy * dy
        if not in_tile_y and y % 2 == 1 and rows:
            # reuse previous row when outside tile & minor diff for fast crisp splash
            rows.append(rows[-1])
            continue
        row = bytearray(w * 3)
        base_r = 7.0 + (y / h) * 3.0
        base_g = 11.0 + (y / h) * 4.0
        base_b = 18.0 + (y / h) * 7.0
        # Evaluate horizontal glow cleanly
        t_row = tile_rows.get(y - ty0) if in_tile_y else None
        for x in range(w):
            dx = (x - cx) / rad
            d = math.sqrt(dx * dx + dy2)
            ga = (1.0 - clamp(d)) ** 2 * 0.16
            r = base_r + (56.0 - base_r) * ga
            g = base_g + (189.0 - base_g) * ga
            b = base_b + (248.0 - base_b) * ga
            if t_row is not None and tx0 <= x < tx1:
                px = t_row[x - tx0]
                if px is not None:
                    r, g, b = blend(r, g, b, px[0], px[1], px[2], px[3])
            i = x * 3
            row[i] = int(clamp(r, 0, 255))
            row[i + 1] = int(clamp(g, 0, 255))
            row[i + 2] = int(clamp(b, 0, 255))
        rows.append(bytes(row))
    write_png(path, w, h, rows, 2)

print("Generating app icons...")
render_app_icon(192, rounded=True, creature_scale=1.08, path=os.path.join(ROOT, "icon-192.png"))
render_app_icon(512, rounded=True, creature_scale=1.08, path=os.path.join(ROOT, "icon-512.png"))
render_app_icon(192, rounded=False, creature_scale=0.82, path=os.path.join(ROOT, "maskable-192.png"))
render_app_icon(512, rounded=False, creature_scale=0.82, path=os.path.join(ROOT, "maskable-512.png"))
render_app_icon(180, rounded=False, creature_scale=1.02, path=os.path.join(ROOT, "apple-180.png"))
render_badge(96, os.path.join(ROOT, "badge-96.png"))
print("Generating splash screens...")
splashes = [
    (750, 1334), (828, 1792), (1125, 2436), (1170, 2532),
    (1179, 2556), (1206, 2622), (1242, 2688), (1290, 2796),
    (1320, 2868), (1640, 2360), (1668, 2388), (2048, 2732),
]
for sw, sh in splashes:
    render_splash(sw, sh, os.path.join(ROOT, "splash", f"{sw}x{sh}.png"))
    print(f"  splash/{sw}x{sh}.png OK")
print("ALL ICONS GENERATED")
