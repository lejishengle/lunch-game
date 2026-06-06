"""Generate 6 tab-bar icons as minimal PNG files (stdlib only)."""
import struct, zlib, math, os

def create_png(w, h, pixels):
    sig = b'\x89PNG\r\n\x1a\n'
    ihdr_data = struct.pack('>IIBBBBB', w, h, 8, 6, 0, 0, 0)
    ihdr = struct.pack('>I', 13) + b'IHDR' + ihdr_data + struct.pack('>I', zlib.crc32(b'IHDR'+ihdr_data) & 0xffffffff)
    raw = b''
    for y in range(h):
        raw += b'\x00'
        for x in range(w):
            raw += struct.pack('BBBB', *pixels[y*w+x])
    compressed = zlib.compress(raw)
    idat = struct.pack('>I', len(compressed)) + b'IDAT' + compressed + struct.pack('>I', zlib.crc32(b'IDAT'+compressed) & 0xffffffff)
    iend = struct.pack('>I', 0) + b'IEND' + struct.pack('>I', zlib.crc32(b'IEND') & 0xffffffff)
    return sig + ihdr + idat + iend

def solid(w, h, r, g, b, a=255):
    return [(r,g,b,a)] * (w*h)

def circle(px, w, h, cx, cy, r, col):
    for y in range(h):
        for x in range(w):
            if (x-cx)**2 + (y-cy)**2 <= r*r:
                px[y*w+x] = col

def rect(px, w, h, rx, ry, rw, rh, col):
    for y in range(max(0,ry), min(h,ry+rh)):
        for x in range(max(0,rx), min(w,rx+rw)):
            px[y*w+x] = col

def triangle(px, w, h, x1,y1,x2,y2,x3,y3, col):
    mnx = max(0, min(x1,x2,x3)); mxx = min(w-1, max(x1,x2,x3))
    mny = max(0, min(y1,y2,y3)); mxy = min(h-1, max(y1,y2,y3))
    for y in range(mny, mxy+1):
        for x in range(mnx, mxx+1):
            d1 = (x-x2)*(y1-y2) - (x1-x2)*(y-y2)
            d2 = (x-x3)*(y2-y3) - (x2-x3)*(y-y3)
            d3 = (x-x1)*(y3-y1) - (x3-x1)*(y-y1)
            neg = d1<0 or d2<0 or d3<0; pos = d1>0 or d2>0 or d3>0
            if not (neg and pos):
                px[y*w+x] = col

SZ = 81
W = (255,255,255,255)
BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/images'

configs = [
    ('tab-home.png',         (0x99,0x99,0x99), 'home'),
    ('tab-home-active.png',  (0xFF,0x6B,0x35), 'home'),
    ('tab-manage.png',       (0x99,0x99,0x99), 'manage'),
    ('tab-manage-active.png',(0xFF,0x6B,0x35), 'manage'),
    ('tab-history.png',      (0x99,0x99,0x99), 'history'),
    ('tab-history-active.png',(0xFF,0x6B,0x35), 'history'),
]

for fname, bg, kind in configs:
    px = solid(SZ, SZ, bg[0], bg[1], bg[2], 255)

    if kind == 'home':
        triangle(px, SZ, SZ, 40,8, 8,42, 72,42, W)
        rect(px, SZ, SZ, 14,40, 52,34, W)
        rect(px, SZ, SZ, 32,50, 16,24, bg+(255,))

    elif kind == 'manage':
        cx = cy = 40
        for y in range(SZ):
            for x in range(SZ):
                d = ((x-cx)**2+(y-cy)**2)**0.5
                if 26 < d < 32:
                    px[y*SZ+x] = W
        circle(px, SZ, SZ, cx, cy, 7, W)
        for ang in range(0, 360, 72):
            rad = math.radians(ang - 90)
            dx = int(19 * math.cos(rad)); dy = int(19 * math.sin(rad))
            circle(px, SZ, SZ, cx+dx, cy+dy, 6, W)

    elif kind == 'history':
        circle(px, SZ, SZ, 40, 40, 30, W)
        circle(px, SZ, SZ, 40, 40, 25, bg+(255,))
        rect(px, SZ, SZ, 38, 16, 4, 26, W)
        rect(px, SZ, SZ, 40, 34, 24, 4, W)
        circle(px, SZ, SZ, 40, 40, 4, W)

    path = f'{BASE}/{fname}'
    with open(path, 'wb') as f:
        f.write(create_png(SZ, SZ, px))
    print(f'OK {fname}')

print('Done!')
