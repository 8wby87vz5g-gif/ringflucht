# Creates QR codes and QR promo graphics (free, local: Python qrcode + Pillow).
# Usage: python tools/make-qr-promos.py
import os
import qrcode
from PIL import Image, ImageDraw, ImageFont

ROOT = os.getcwd()
OUT = os.path.join(ROOT, 'marketing', 'qr')
os.makedirs(OUT, exist_ok=True)

APK_URL = 'https://ringflucht.muray-d.de/downloads/ringflucht.apk'
PWA_URL = 'https://ringflucht.muray-d.de/'
FONT_BD = r'C:/Windows/Fonts/arialbd.ttf'
FONT_RG = r'C:/Windows/Fonts/arial.ttf'

BG = (4, 6, 13)
CYAN = (34, 211, 238)
PURPLE = (168, 85, 247)
GOLD = (255, 210, 63)
WHITE = (255, 255, 255)


def font(path, size):
    try:
        return ImageFont.truetype(path, size)
    except Exception:
        return ImageFont.load_default()


def qr_image(url, box=560):
    q = qrcode.QRCode(version=None, error_correction=qrcode.constants.ERROR_CORRECT_H, box_size=20, border=2)
    q.add_data(url)
    q.make(fit=True)
    img = q.make_image(fill_color='black', back_color='white').convert('RGB')
    return img.resize((box, box), Image.Resampling.NEAREST)


def center_text(d, y, text, f, fill, width):
    bbox = d.textbbox((0, 0), text, font=f)
    d.text(((width - (bbox[2] - bbox[0])) / 2, y), text, font=f, fill=fill)


def base(width, height):
    img = Image.new('RGB', (width, height), BG)
    d = ImageDraw.Draw(img)
    # neon ring decoration
    for i, col in enumerate([CYAN, PURPLE, GOLD]):
        r = width * 0.62 - i * 42
        d.ellipse([width / 2 - r, height * 0.12 - r, width / 2 + r, height * 0.12 + r], outline=col, width=10)
    # darken center so text stays readable
    overlay = Image.new('RGBA', (width, height), (4, 6, 13, 150))
    img = Image.alpha_composite(img.convert('RGBA'), overlay).convert('RGB')
    return img, ImageDraw.Draw(img)


def promo(width, height, line1, line2, small, url, box, out_name):
    img, d = base(width, height)
    y0 = int(height * 0.16)
    center_text(d, y0, 'RINGFLUCHT', font(FONT_BD, int(width * 0.11)), WHITE, width)
    center_text(d, y0 + int(width * 0.14), line1, font(FONT_BD, int(width * 0.062)), CYAN, width)
    center_text(d, y0 + int(width * 0.23), line2, font(FONT_BD, int(width * 0.062)), GOLD, width)
    qr = qr_image(url, box)
    qx, qy = (width - box) // 2, int(height * 0.47)
    d.rectangle([qx - 22, qy - 22, qx + box + 22, qy + box + 22], fill=WHITE)
    img.paste(qr, (qx, qy))
    center_text(d, qy + box + 48, small, font(FONT_BD, int(width * 0.048)), WHITE, width)
    center_text(d, qy + box + 118, 'ringflucht.muray-d.de', font(FONT_RG, int(width * 0.042)), CYAN, width)
    img.save(os.path.join(OUT, out_name), 'PNG')
    print('saved', out_name, img.size)


# Plain QR codes
qr_image(APK_URL, 1024).save(os.path.join(OUT, 'qr-apk-download.png'))
qr_image(PWA_URL, 1024).save(os.path.join(OUT, 'qr-pwa-play.png'))
print('saved plain QR codes (1024x1024)')

# Story (1080x1920)
promo(1080, 1920, 'ANDROID-APP LADEN', 'KOSTENLOS SPIELEN', 'Mit der Handy-Kamera scannen', APK_URL, 600, 'promo-qr-apk-story.png')
promo(1080, 1920, 'JETZT SPIELEN', 'OHNE DOWNLOAD', 'Mit der Handy-Kamera scannen', PWA_URL, 600, 'promo-qr-pwa-story.png')
# Square (1080x1080)
promo(1080, 1080, 'SOFORT IM BROWSER', 'KOSTENLOS', 'Scannen und spielen', PWA_URL, 420, 'promo-qr-pwa-square.png')
promo(1080, 1080, 'ANDROID-APP', 'KOSTENLOS', 'Scannen und installieren', APK_URL, 420, 'promo-qr-apk-square.png')
