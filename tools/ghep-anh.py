# Ghép ảnh sản phẩm từ tài nguyên có sẵn: móc khóa tròn (5 ảnh) và 2 bộ combo couple, sinh nhật (hộp đóng / mở).
# Chạy trong thư mục momora-shop:  python tools/ghep-anh.py
# Vị trí các món trong hộp lấy giống CSS .giftset ở trang Giới thiệu để 2 nơi trông như nhau.
from PIL import Image, ImageDraw, ImageFilter

SILVER = (185, 193, 204, 255)
OUT_DIR = 'assets/san-pham/'


def keychain(photo_path):
    """Móc khóa tròn: khoen lớn, khoen nhỏ, tai xỏ, đĩa viền trắng, ảnh tròn, vệt bóng. Vẽ gấp đôi rồi thu nhỏ cho mịn."""
    W, H, cx, cy, R, r = 1200, 1560, 600, 960, 540, 478
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    shadow = Image.new('L', (W, H), 0)
    ImageDraw.Draw(shadow).ellipse((cx - R, cy - R + 40, cx + R, cy + R + 40), fill=110)
    im.paste((60, 30, 10, 255), (0, 0), shadow.filter(ImageFilter.GaussianBlur(40)))
    d = ImageDraw.Draw(im)
    d.ellipse((cx - 135, 15, cx + 135, 285), outline=SILVER, width=32)          # khoen lớn
    d.arc((cx - 120, 30, cx + 120, 270), 200, 280, fill=(255, 255, 255, 230), width=8)
    d.ellipse((cx - 38, 250, cx + 38, 420), outline=SILVER, width=20)            # khoen nhỏ
    d.rounded_rectangle((cx - 85, 360, cx + 85, 470), radius=40, fill=(238, 242, 247, 255), outline=(213, 221, 231, 255), width=6)  # tai xỏ
    d.ellipse((cx - R, cy - R, cx + R, cy + R), fill=(244, 247, 251, 255), outline=(213, 221, 231, 255), width=6)  # đĩa
    photo = Image.open(photo_path).convert('RGB').resize((2 * r, 2 * r), Image.LANCZOS)
    mask = Image.new('L', (2 * r, 2 * r), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, 2 * r - 1, 2 * r - 1), fill=255)
    im.paste(photo, (cx - r, cy - r), mask)
    d.ellipse((cx - r, cy - r, cx + r, cy + r), outline=(255, 255, 255, 255), width=6)
    gloss = Image.new('L', (W, H), 0)
    ImageDraw.Draw(gloss).ellipse((cx - R + 90, cy - R + 70, cx + 40, cy - 60), fill=70)
    disc = Image.new('L', (W, H), 0)
    ImageDraw.Draw(disc).ellipse((cx - R, cy - R, cx + R, cy + R), fill=255)
    gloss = Image.composite(gloss.filter(ImageFilter.GaussianBlur(45)), Image.new('L', (W, H), 0), disc)
    im.paste((255, 255, 255, 255), (0, 0), gloss)
    return im.resize((W // 2, H // 2), Image.LANCZOS)


def with_shadow(item):
    """Bóng đổ giống CSS drop-shadow(0 8px 10px rgba(60,30,10,.3))."""
    pad = 40
    out = Image.new('RGBA', (item.width + 2 * pad, item.height + 2 * pad), (0, 0, 0, 0))
    a = item.getchannel('A').point(lambda v: v * 0.3)
    sh = Image.new('L', out.size, 0)
    sh.paste(a, (pad, pad + 10))
    out.paste((60, 30, 10, 255), (0, 0), sh.filter(ImageFilter.GaussianBlur(9)))
    out.alpha_composite(item, (pad, pad))
    return out


def place(canvas, item, box, left, top, width, tx=0, ty=0, rot=0, scale=1.0):
    """Đặt món như CSS: left/top/width theo % khung hộp, rồi translate (% kích thước món), rotate, scale quanh tâm."""
    bx, by, bw, bh = box
    w = int(width * bw)
    h = int(w * item.height / item.width)
    it = item.resize((max(1, int(w * scale)), max(1, int(h * scale))), Image.LANCZOS)
    it = with_shadow(it.rotate(-rot, resample=Image.BICUBIC, expand=True))
    cx = bx + left * bw + w / 2 + tx * w
    cy = by + top * bh + h / 2 + ty * h
    canvas.alpha_composite(it, (int(cx - it.width / 2), int(cy - it.height / 2)))


def giftset(opened, items):
    """items: (ảnh, left, top, width, góc khi đóng, (tx, ty, góc, scale) khi mở), theo % khung hộp như CSS."""
    box = Image.open('assets/hop-rong.webp').convert('RGBA')
    S = 1000
    bh = 800
    bw = int(box.width * bh / box.height)
    boxr = box.resize((bw, bh), Image.LANCZOS)
    rect = ((S - bw) // 2, S - bh - 20, bw, bh)
    canvas = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    canvas.alpha_composite(boxr, rect[:2])
    for img, left, top, width, rot, fly in items:
        if opened:
            tx, ty, r, sc = fly
            place(canvas, img, rect, left, top, width, tx, ty, r, sc)
        else:
            place(canvas, img, rect, left, top, width, rot=rot)
    if not opened:
        # thành trước của hộp đè lên các món (từ 87.5% chiều cao hộp trở xuống)
        cut = int(bh * 0.875)
        canvas.alpha_composite(boxr.crop((0, cut, bw, bh)), (rect[0], rect[1] + cut))
        # hộp đóng không cần chỗ trống phía trên cho các món bay ra: cắt sát quanh hộp
        m = 40
        canvas = canvas.crop((rect[0] - m, rect[1] - m, rect[0] + bw + m, rect[1] + bh + m))
    return canvas


def save_combo(name, items):
    closed = giftset(False, items)
    closed.resize((800, round(800 * closed.height / closed.width)), Image.LANCZOS).save(f'{OUT_DIR}{name}-1.webp', 'WEBP', quality=86, method=6)
    giftset(True, items).resize((800, 800), Image.LANCZOS).save(f'{OUT_DIR}{name}-2.webp', 'WEBP', quality=86, method=6)


# móc khóa trong CSS rộng 17% tính theo đĩa; ảnh ghép có đĩa chiếm 90% bề ngang nên nới ra
KW = 0.17 / 0.9

if __name__ == '__main__':
    import sys
    sys.stdout.reconfigure(encoding='utf-8')  # cửa sổ lệnh Windows mặc định không in được tiếng Việt
    open_img = lambda f: Image.open(f).convert('RGBA')
    for i in range(1, 6):
        keychain(f'assets/moc-khoa/{i}.webp').save(f'{OUT_DIR}moc-khoa-{i}.webp', 'WEBP', quality=86, method=6)
    key = keychain('assets/moc-khoa/4.webp')
    save_combo('combo-couple', [
        (open_img('assets/so-mau/01.webp'), 0.11, 0.50, 0.38, -6, (-0.28, -0.60, -12, 1.04)),
        (open_img('assets/thiep/mat-truoc.webp'), 0.48, 0.60, 0.44, 5, (0.30, -0.78, 10, 1.04)),
        (key, 0.56, 0.47, KW, -8, (-0.40, -1.75, -16, 1)),
        (key, 0.73, 0.47, KW, 10, (0.35, -1.60, 14, 1)),
    ])
    # thiệp sinh nhật gập dọc nên mặt trước là khổ đứng, đặt đứng cạnh sổ; để nhỏ hơn sổ rõ rệt cho khỏi nhìn nhầm thành 2 quyển sổ
    save_combo('combo-sinh-nhat', [
        (open_img('assets/so-sinh-nhat/01.webp'), 0.10, 0.50, 0.38, -6, (-0.25, -0.60, -12, 1.04)),
        (open_img('assets/thiep-sinh-nhat/mat-truoc.webp'), 0.50, 0.56, 0.24, 5, (0.30, -0.95, 10, 1.04)),
        (keychain('assets/moc-khoa/5.webp'), 0.75, 0.62, KW, 9, (-1.85, -3.40, 12, 1)),
    ])
    print('Đã ghép 5 ảnh móc khóa, 2 ảnh combo couple và 2 ảnh combo sinh nhật')
