"""La coda del delfino usciva attraverso il vetro e il legno della vasca: la riporta dentro.

    python coda_delfino.py      (serve Pillow e numpy; si può rilanciare senza danni)

Ritocca ../assets/bar.webp: dove c'era la coda ridisegna il bordo in legno della vasca,
le piastrelle (seguono una griglia regolare) e l'angolo del tappeto.
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

BAR = Path(__file__).resolve().parent.parent / 'assets' / 'bar.webp'
K = 6  # si disegna sei volte più grande e poi si riduce, per avere i bordi morbidi

# Le coordinate "c" sono quelle di un ingrandimento 8x con origine (150, 1030).
c = lambda punti: [(150 + x / 8, 1030 + y / 8) for x, y in punti]

CODA = c([(360, 0), (440, 72), (470, 190), (466, 290), (444, 366), (410, 440), (378, 540), (376, 660), (408, 752),
          (462, 800), (512, 778), (538, 700), (596, 632), (676, 550), (712, 476), (764, 506), (868, 502),
          (958, 540), (958, 420), (902, 344), (800, 270), (706, 236), (700, 130), (640, 60), (560, 0)])
LEGNO = [(174, 1026.5), (185, 1031), (196, 1033.5), (206, 1033), (215, 1030), (220.5, 1031.5), (223, 1038), (221.5, 1045), (215, 1052),
         (206, 1058), (196, 1061), (178, 1061.5)]
ALTO = [(174, 1026.5), (185, 1031), (196, 1033.5), (206, 1033), (215, 1030), (220.5, 1031.5), (223, 1038)]     # bordo superiore della vasca
FASCIA = [(174, 1032), (185, 1036), (196, 1038.5), (206, 1038), (215, 1035)]
BASSO = [(178, 1055), (188, 1055.5), (198, 1054), (207, 1051), (215, 1046)]       # inizio dell'anello di metallo
FONDO = [(178, 1061.5), (196, 1061), (206, 1058), (215, 1052), (221.5, 1045), (223, 1038)]

# Griglia del pavimento: un vertice e i due lati di una piastrella.
P, U, V = np.array([176.9, 1077.5]), np.array([46.6, 27.5]), np.array([48.4, -28.4])
TAPPETO = c([(612, 444), (900, 272), (1100, 200), (1100, 760), (952, 662)])


def campione(a, x, y):
    cx, cy = int(150 + x / 8), int(1030 + y / 8)
    return tuple(int(v) for v in np.median(a[cy - 1:cy + 2, cx - 1:cx + 2].reshape(-1, 3), axis=0))


def main():
    img = Image.open(BAR).convert('RGB')
    a = np.asarray(img)
    chiaro_su, scuro = campione(a, 340, 330), campione(a, 150, 600)
    chiaro_giu, scuro_dx = campione(a, 320, 880), campione(a, 730, 640)
    rosso = campione(a, 1150, 550)
    # il legno si campiona appena a sinistra del taglio, così non si vede lo stacco
    legno, filetto, anello = (campione(a, 176, y) for y in (120, 40, 210))

    foglio = img.resize((img.width * K, img.height * K), Image.BICUBIC)
    penna = ImageDraw.Draw(foglio)
    s = lambda punti: [(x * K, y * K) for x, y in punti]
    strato = foglio.copy()
    penna = ImageDraw.Draw(strato)

    for i in range(-2, 4):
        for j in range(-3, 3):
            vertici = [P + i * U + j * V, P + (i + 1) * U + j * V, P + (i + 1) * U + (j + 1) * V, P + i * U + (j + 1) * V]
            pari = (i + j) % 2 == 0
            tinta = (chiaro_giu if i >= 1 else chiaro_su) if pari else (scuro_dx if i >= 1 else scuro)
            penna.polygon(s(vertici), fill=tinta)
    penna.polygon(s(TAPPETO), fill=rosso)
    penna.line(s([TAPPETO[-2], TAPPETO[-1], TAPPETO[0], TAPPETO[1]]), fill=(18, 14, 24), width=int(1.6 * K), joint='curve')

    penna.polygon(s(LEGNO), fill=legno)
    penna.polygon(s(ALTO[:5] + FASCIA[::-1]), fill=filetto)          # filetto chiaro
    penna.polygon(s(BASSO + FONDO[:4][::-1]), fill=anello)           # anello di metallo
    for linea, spessore in ((ALTO, 2.2), (FASCIA, 0.9), (BASSO, 1.3), (FONDO, 2.2)):
        penna.line(s(linea), fill=(16, 12, 20), width=int(spessore * K), joint='curve')

    taglio = Image.new('L', strato.size, 0)
    m = ImageDraw.Draw(taglio)
    m.polygon(s(CODA), fill=255)
    m.polygon(s(LEGNO), fill=255)
    m.line(s(ALTO), fill=255, width=int(2.4 * K))
    foglio.paste(strato, (0, 0), taglio)

    # si sostituisce solo il rettangolo toccato: il resto del disegno resta identico
    box = (146, 1018, 276, 1136)
    pezzo = foglio.crop(tuple(v * K for v in box)).resize((box[2] - box[0], box[3] - box[1]), Image.LANCZOS)
    maschera = taglio.crop(tuple(v * K for v in box)).resize(pezzo.size, Image.LANCZOS)
    img.paste(pezzo, box[:2], maschera)
    img.save(BAR, quality=92, method=6)
    print('coda dentro la vasca')


if __name__ == '__main__':
    main()
