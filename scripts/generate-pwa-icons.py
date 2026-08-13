"""
Genera iconos PWA con el logo oficial de la UNMRMA.
CORRECCIÓN: mantiene la proporción original del escudo (213x304, vertical) sin deformarlo.
- Iconos "any": fondo blanco circular azul + escudo centrado sin deformar
- Iconos "maskable": fondo azul completo + escudo centrado sin deformar
"""
from PIL import Image, ImageDraw
import os

LOGO_SRC = "/home/z/my-project/public/logo-unmrma.png"
OUT = "/home/z/my-project/public/icons"
os.makedirs(OUT, exist_ok=True)

AZUL = (0, 157, 213)        # #009DD5
BLANCO = (255, 255, 255)

SIZES = [72, 96, 128, 144, 152, 192, 384, 512]

def load_logo():
    """Carga el logo y lo convierte a RGB."""
    return Image.open(LOGO_SRC).convert("RGB")

def resize_logo_keep_aspect(logo, max_size):
    """Redimensiona el logo manteniendo su proporción original (sin deformar).
    El logo original es 213x304 (vertical), así que el resultado será más alto que ancho."""
    # Calcular el tamaño máximo manteniendo la proporción
    # max_size es el límite para el lado más grande (altura en este caso vertical)
    aspect = logo.width / logo.height  # 213/304 ≈ 0.70
    new_h = max_size
    new_w = int(max_size * aspect)
    return logo.resize((new_w, new_h), Image.LANCZOS)

def generate_any_icon(size, logo):
    """Icono 'any': círculo azul de fondo + escudo centrado sin deformar."""
    # Fondo blanco
    img = Image.new("RGB", (size, size), BLANCO)
    draw = ImageDraw.Draw(img)

    # Círculo azul grande (cubre ~92% del icono)
    margin = int(size * 0.04)
    draw.ellipse(
        [margin, margin, size - margin, size - margin],
        fill=AZUL,
    )

    # Logo redimensionado manteniendo proporción (50% de la altura del icono)
    # El logo será más alto que ancho, lo cual es natural para un escudo
    logo_max_dim = int(size * 0.55)
    logo_resized = resize_logo_keep_aspect(logo, logo_max_dim)

    # Centrar el logo en el icono
    offset = ((size - logo_resized.width) // 2, (size - logo_resized.height) // 2)
    img.paste(logo_resized, offset)

    img.save(f"{OUT}/icon-{size}x{size}.png", "PNG", optimize=True)

def generate_maskable_icon(size, logo):
    """Icono 'maskable': fondo azul completo + escudo centrado sin deformar.
    El logo se coloca dentro del safe zone (80% central) para adaptarse a cualquier forma."""
    # Fondo azul completo
    img = Image.new("RGB", (size, size), AZUL)

    # Para maskable, el safe zone es el 80% central, así que el logo debe ser más pequeño
    # Usamos 50% de la altura del icono para que el escudo quepa completo en el safe zone
    logo_max_dim = int(size * 0.50)
    logo_resized = resize_logo_keep_aspect(logo, logo_max_dim)

    # Centrar
    offset = ((size - logo_resized.width) // 2, (size - logo_resized.height) // 2)
    img.paste(logo_resized, offset)

    img.save(f"{OUT}/icon-{size}x{size}-maskable.png", "PNG", optimize=True)

if __name__ == "__main__":
    print(f"Generando iconos PWA con logo UNMRMA (sin deformar) en {OUT}...")
    print(f"Logo fuente: {LOGO_SRC}")

    logo = load_logo()
    print(f"Logo cargado: {logo.size[0]}x{logo.size[1]} (relación: {logo.size[0]/logo.size[1]:.2f})")
    print()

    for s in SIZES:
        generate_any_icon(s, logo)
        size_bytes = os.path.getsize(f"{OUT}/icon-{s}x{s}.png")
        print(f"  ✅ icon-{s}x{s}.png ({size_bytes} bytes)")

    for s in [192, 512]:
        generate_maskable_icon(s, logo)
        size_bytes = os.path.getsize(f"{OUT}/icon-{s}x{s}-maskable.png")
        print(f"  ✅ icon-{s}x{s}-maskable.png ({size_bytes} bytes)")

    print(f"\n✅ {len(SIZES) + 2} iconos generados (logo sin deformar)")
