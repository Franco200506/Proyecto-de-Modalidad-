"""
Genera iconos PWA en todos los tamaños requeridos (72, 96, 128, 144, 152, 192, 384, 512).
Crea un ícono con el logo "QR" sobre fondo azul corporativo.
"""
from PIL import Image, ImageDraw, ImageFont
import os

OUT = "/home/z/my-project/public/icons"
os.makedirs(OUT, exist_ok=True)

AZUL = (0, 157, 213)  # #009DD5
AZUL_OSCURO = (0, 123, 168)  # #007BA8
BLANCO = (255, 255, 255)

SIZES = [72, 96, 128, 144, 152, 192, 384, 512]

def generate_icon(size):
    """Genera un ícono de `size` x `size` píxeles."""
    img = Image.new("RGB", (size, size), AZUL)
    draw = ImageDraw.Draw(img)
    
    # Margen del 10%
    margin = int(size * 0.1)
    inner = size - 2 * margin
    
    # Esquinas redondeadas (simuladas con un rectángulo blanco interior)
    # En realidad pintamos el rectángulo blanco con esquinas redondeadas
    radius = int(size * 0.18)
    
    # Rectángulo blanco redondeado
    draw.rounded_rectangle(
        [margin, margin, size - margin, size - margin],
        radius=radius,
        fill=BLANCO,
    )
    
    # Cuadrado interior azul (estilo QR) con esquinas redondeadas
    inner_margin = int(size * 0.22)
    inner_size = size - 2 * inner_margin
    inner_radius = int(size * 0.08)
    
    draw.rounded_rectangle(
        [inner_margin, inner_margin, size - inner_margin, size - inner_margin],
        radius=inner_radius,
        fill=AZUL,
    )
    
    # Texto "QR" centrado
    font_size = int(size * 0.32)
    try:
        # Buscar fuente del sistema
        font_paths = [
            "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
            "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
            "/usr/share/fonts/truetype/freefont/FreeSansBold.ttf",
        ]
        font = None
        for fp in font_paths:
            if os.path.exists(fp):
                font = ImageFont.truetype(fp, font_size)
                break
        if font is None:
            font = ImageFont.load_default()
    except Exception:
        font = ImageFont.load_default()
    
    text = "QR"
    bbox = draw.textbbox((0, 0), text, font=font)
    text_w = bbox[2] - bbox[0]
    text_h = bbox[3] - bbox[1]
    text_x = (size - text_w) // 2 - bbox[0]
    text_y = (size - text_h) // 2 - bbox[1]
    
    draw.text((text_x, text_y), text, fill=BLANCO, font=font)
    
    # Decoración: 3 puntos en las esquinas (estilo QR)
    dot_size = max(4, int(size * 0.06))
    dot_margin = int(size * 0.12)
    
    # Esquina superior izquierda
    draw.rectangle(
        [dot_margin, dot_margin, dot_margin + dot_size * 2, dot_margin + dot_size * 2],
        fill=BLANCO,
    )
    # Esquina superior derecha
    draw.rectangle(
        [size - dot_margin - dot_size * 2, dot_margin, size - dot_margin, dot_margin + dot_size * 2],
        fill=BLANCO,
    )
    # Esquina inferior izquierda
    draw.rectangle(
        [dot_margin, size - dot_margin - dot_size * 2, dot_margin + dot_size * 2, size - dot_margin],
        fill=BLANCO,
    )
    
    img.save(f"{OUT}/icon-{size}x{size}.png", "PNG", optimize=True)
    print(f"  ✅ icon-{size}x{size}.png")

if __name__ == "__main__":
    print(f"Generando iconos PWA en {OUT}...")
    for s in SIZES:
        generate_icon(s)
    print(f"\n✅ {len(SIZES)} iconos generados")
