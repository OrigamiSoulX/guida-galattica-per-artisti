"""Porta ogni sprite del barista a quattro braccia esatte, senza rigenerare niente.

    python quattro_braccia.py      (serve Pillow e numpy)

Legge gli sprite originali in questa cartella e scrive quelli corretti in ../assets.
La posa «ascolta» ha già le braccia giuste: la sua parte bassa (busto, banco, mano destra)
diventa il corpo comune di «riposo», «allegro» e «non so», che avevano un braccio in più
in diagonale. Niente è ridisegnato: sono pezzi dello stesso disegno, come in un burattino.
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

QUI = Path(__file__).resolve().parent
ASSETS = QUI.parent / 'assets'

# La parte alta del braccio di troppo, sopra la giuntura.
DIAGONALE = [(430, 874), (434, 903), (433, 915), (442, 930), (445, 943), (453, 949), (466, 953), (466, 990),
             (445, 1040), (425, 1018), (408, 1002), (397, 990), (400, 975), (401, 940), (402, 910), (407, 893),
             (418, 876), (424, 870)]
# In «non so» c'è anche un braccio alzato di troppo.
ALZATO = [(120, 540), (330, 540), (322, 700), (318, 735), (374, 828), (356, 838), (336, 840), (328, 856),
          (318, 870), (302, 852), (282, 792), (264, 740), (230, 726), (150, 700), (120, 680)]
# In «allegro» il moncone del braccio di troppo arriva più in alto, dietro le dita.
DIETRO_LE_DITA = [(425, 838), (466, 838), (464, 858), (446, 866), (447, 876), (458, 884), (455, 890), (448, 912),
                  (449, 922), (458, 925), (466, 918), (472, 905), (478, 910), (474, 935), (467, 953), (440, 953),
                  (428, 930), (425, 880)]
# Il boccale dello sfondo sta davanti al braccio destro: lo sprite gli gira intorno.
BOCCALE = [(721, 1033), (723, 1024), (729, 1018), (741, 1015), (768, 1014), (768, 1376), (721, 1376)]

GIUNTURA = 952   # sotto questa y si usa il corpo di «ascolta»
# posa: (tagli, da quale x in poi si usa il corpo comune; None = la posa è già giusta)
POSE = {'idle': ([DIAGONALE], 0), 'happy': ([DIAGONALE, DIETRO_LE_DITA], 0),
        'unsure': ([DIAGONALE, ALZATO], 450),   # a sinistra resta il suo braccio con la mano aperta
        'listen': ([], None), 'think': ([], None), 'care': ([], None)}


def sagoma(punti, size, margine=1):
    m = Image.new('L', size, 0)
    ImageDraw.Draw(m).polygon(punti, fill=255)
    if margine > 1:
        m = m.filter(ImageFilter.MaxFilter(margine))
    return np.asarray(m) > 0


def leggi(nome):
    return np.asarray(Image.open(QUI / f'pov-{nome}.webp').convert('RGBA')).copy()


def innesta(sopra, sotto, da_x, sfuma=16):
    """Unisce le due pose con una sfumatura verticale, così la giuntura non si vede."""
    y = np.arange(sopra.shape[0])
    peso = np.clip((y - (GIUNTURA - sfuma / 2)) / sfuma, 0, 1)[:, None, None]
    a, b = sopra.astype(float), sotto.astype(float)
    alfa = a[..., 3:] * (1 - peso) + b[..., 3:] * peso
    colore = a[..., :3] * a[..., 3:] * (1 - peso) + b[..., :3] * b[..., 3:] * peso
    uniti = np.dstack([colore / np.maximum(alfa, 1), alfa]).round().astype(np.uint8)
    uscita = sopra.copy()
    uscita[:, da_x:] = uniti[:, da_x:]
    return uscita


def correggi(nome, corpo):
    tagli, da_x = POSE[nome]
    im = leggi(nome)
    size = (im.shape[1], im.shape[0])
    for punti in tagli:
        im[sagoma(punti, size, 3)] = 0
    if da_x is not None:
        im = innesta(im, corpo, da_x)
    im[sagoma(BOCCALE, size), 3] = 0
    Image.fromarray(im).save(ASSETS / f'pov-{nome}.webp', quality=90, method=6)


if __name__ == '__main__':
    corpo = leggi('listen')
    for nome in POSE:
        correggi(nome, corpo)
    print('sprite corretti')
