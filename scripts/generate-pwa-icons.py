"""
Genera TODOS los iconos PWA con el logo oficial de la UNMRMA.
- Iconos "any": logo sobre fondo blanco circular azul
- Iconos "maskable": logo original (sin convertir) sobre fondo azul completo
"""
from PIL import Image, ImageDraw
import os

LOGO_SRC = "/home/z/my-project/public/logo-unmrma.png"
OUT = "/home/z/my-project/public/icons"
os.makedirs(OUT, exist_ok=True)

AZUL = (0, 157, 213)
BLANCO = (255, 255, 255)

SIZES = [72, 96, 128, 144, 152, 192, 384, 512]

def load_logo():
    """Carga el logo y lo convierte a RGB."""
    logo = Image.open(LOGO_SRC).convert("RGB")
    return logo

def generate_any_icon(size, logo):
    """Icono 'any': círculo azul de fondo + logo blanco dentro de círculo blanco."""
    # Fondo blanco
    img = Image.new("RGB", (size, size), BLANCO)
    draw = ImageDraw.Draw(img)

    # Círculo azul grande (cubre ~92% del icono)
    margin = int(size * 0.04)
    draw.ellipse(
        [margin, margin, size - margin, size - margin],
        fill=AZUL,
    )

    # Logo redimensionado (ocupa ~55% del icono)
    logo_size = int(size * 0.55)
    logo_resized = logo.resize((logo_size, logo_size), Image.LANCZOS)

    # Pegar el logo al centro
    offset = ((size - logo_size) // 2, (size - logo_size) // 2)
    img.paste(logo_resized, offset)

    img.save(f"{OUT}/icon-{size}x{size}.png", "PNG", optimize=True)

def generate_maskable_icon(size, logo):
    """Icono 'maskable': fondo azul + logo original (sin convertir) al centro.
    El logo debe ocupar el 'safe zone' (80% central) para adaptarse a cualquier forma."""
    # Fondo azul completo
    img = Image.new("RGB", (size, size), AZUL)

    # Logo al 60% (dentro del safe zone de maskable)
    logo_size = int(size * 0.60)
    logo_resized = logo.resize((logo_size, logo_size), Image.LANCZOS)

    offset = ((size - logo_size) // 2, (size - logo_size) // 2)
    img.paste(logo_resized, offset)

    img.save(f"{OUT}/icon-{size}x{size}-maskable.png", "PNG", optimize=True)

if __name__ == "__main__":
    print(f"Generando iconos PWA con logo UNMRMA en {OUT}...")
    print(f"Logo fuente: {LOGO_SRC}")
    print()

    logo = load_logo()
    print(f"Logo cargado: {logo.size[0]}x{logo.size[1]} (mode: {logo.mode})")
    print()

    for s in SIZES:
        generate_any_icon(s, logo)
        print(f"  ✅ icon-{s}x{s}.png ({os.path.getsize(f'{OUT}/icon-{s}x{s}.png')} bytes)")

    # Maskable solo para 192 y 512 (los que Android usa para adaptive icons)
    for s in [192, 512]:
        generate_maskable_icon(s, logo)
        print(f"  ✅ icon-{s}x{s}-maskable.png ({os.path.getsize(f'{OUT}/icon-{s}x{s}-maskable.png')} bytes)")

    print(f"\n✅ {len(SIZES) + 2} iconos generados")
