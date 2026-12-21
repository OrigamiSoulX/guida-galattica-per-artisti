"""Porta i disegni di Blender dentro l'app: cielo stellato, alone delle luci, ritagli delle pose
e contorni degli oggetti cliccabili (presi dalla geometria 3D, non tracciati a occhio).

    python monta.py CARTELLA_DEI_DISEGNI      (serve Pillow)
"""
import json
import random
import re
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

APP = Path(__file__).resolve().parent.parent
POSE = ['listen', 'think', 'happy', 'unsure', 'care']
BANCO = ['think', 'happy', 'unsure', 'care']


def cielo(size, seme=11):
    W, H = size
    bg = Image.new('RGB', size, (11, 13, 28))
    d = ImageDraw.Draw(bg)
    r = random.Random(seme)
    for _ in range(int(W * H / 2600)):
        x, y, k = r.uniform(0, W), r.uniform(0, H), r.random()
        v, s = int(90 + 165 * k ** 3), 0.6 + 1.6 * k ** 6
        d.ellipse((x - s, y - s, x + s, y + s), fill=(v, v, min(255, v + 25)))
    return bg


def finisci(rgba):
    base = cielo(rgba.size)
    base.paste(rgba, (0, 0), rgba)
    chiari = base.point(lambda v: max(0, v - 165) * 2.4)
    alone = chiari.filter(ImageFilter.GaussianBlur(base.width / 90))
    return ImageChops.screen(base, alone.point(lambda v: int(v * 0.55)))


def apri(cartella, nome):
    return Image.open(cartella / f'{nome}.png').convert('RGBA')


def main():
    cartella = Path(sys.argv[1])
    dati = json.loads((cartella / 'zone.json').read_text())
    if dati['problemi']:
        sys.exit(f"I controlli hanno trovato problemi, non monto niente: {dati['problemi']}")
    assets = APP / 'assets'
    sala = apri(cartella, 'sala')
    W, H = sala.size
    finisci(sala).save(assets / 'bar.webp', quality=86, method=6)

    x0, y0, x1, y1 = dati['riquadro_barista']
    box = (round(x0 * W), round(y0 * H), round(x1 * W), round(y1 * H))
    for posa in POSE:
        ritaglio = apri(cartella, f'posa-{posa}')
        intera = sala.copy()
        intera.paste(Image.new('RGBA', (box[2] - box[0], box[3] - box[1])), box[:2])
        intera.paste(ritaglio.resize((box[2] - box[0], box[3] - box[1])), box[:2])
        finito = finisci(intera).crop(box).convert('RGBA')
        maschera = Image.new('L', finito.size, 0)
        ImageDraw.Draw(maschera).rectangle((4, 4, finito.width - 4, finito.height - 4), fill=255)
        finito.putalpha(maschera.filter(ImageFilter.GaussianBlur(2)))
        finito.save(assets / f'barista-{posa}.webp', quality=88, method=6)

    finisci(apri(cartella, 'banco-idle')).save(assets / 'pov.webp', quality=84, method=6)
    for posa in BANCO:
        finisci(apri(cartella, f'banco-{posa}')).save(assets / f'pov-{posa}.webp', quality=84, method=6)

    # contorni (SVG) e zone da toccare, in percentuale sull'immagine
    html = (APP / 'index.html').read_text(encoding='utf-8')
    css = (APP / 'styles.css').read_text(encoding='utf-8')
    classi = {'books': 'books', 'history': 'board', 'you': 'panel', 'hive': 'neon', 'download': 'till', 'talk': 'barista', 'curio': 'dolphin'}
    for gruppo, punti in dati['zone'].items():
        d = 'M' + ' L'.join(f'{x * W:.0f} {y * H:.0f}' for x, y in punti) + ' Z'
        html, n = re.subn(rf'<path data-for="{gruppo}" d="[^"]*"/>', f'<path data-for="{gruppo}" d="{d}"/>', html)
        assert n == 1, gruppo
        xs, ys = [p[0] for p in punti], [p[1] for p in punti]
        regola = (f'.spot-{classi[gruppo]} {{ left: {min(xs) * 100:.1f}%; top: {min(ys) * 100:.1f}%; '
                  f'width: {(max(xs) - min(xs)) * 100:.1f}%; height: {(max(ys) - min(ys)) * 100:.1f}%; }}')
        css, n = re.subn(rf'^\.spot-{classi[gruppo]} \{{[^}}]*\}}', regola, css, flags=re.M)
        assert n == 1, gruppo
    html = re.sub(r'viewBox="0 0 \d+ \d+"', f'viewBox="0 0 {W} {H}"', html, count=1) if 'class="outlines" viewBox' in html else html
    html = re.sub(r'(class="base" src="assets/bar.webp"[^>]*?)width="\d+" height="\d+"', rf'\1width="{W}" height="{H}"', html)
    css, n = re.subn(r'(\.photo \.pose \{\s*position: absolute;\s*)left: [\d.]+%;\s*top: [\d.]+%;\s*width: [\d.]+%;\s*height: [\d.]+%;',
                     rf'\1left: {box[0] / W * 100:.4f}%;\n  top: {box[1] / H * 100:.4f}%;\n  width: {(box[2] - box[0]) / W * 100:.4f}%;\n  height: {(box[3] - box[1]) / H * 100:.4f}%;', css)
    assert n == 1, 'posa'
    (APP / 'index.html').write_text(html, encoding='utf-8')
    (APP / 'styles.css').write_text(css, encoding='utf-8')
    print('montato in', assets)


if __name__ == '__main__':
    main()
