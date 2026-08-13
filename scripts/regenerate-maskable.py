"""
Regenera ÚNICAMENTE los iconos maskable usando un enfoque simple y confiable:
fondo azul corporativo + logo blanco al centro.
"""
from PIL import Image, ImageOps
import os

LOGO_SRC = "/home/z/my-project/public/logo-unmrma.png"
OUT = "/home/z/my-project/public/icons"

AZUL = (0, 157, 213)
BLANCO = (255, 255, 255)

def generate_maskable(size):
    """Genera icono maskable: fondo azul + logo blanco al centro."""
    # Fondo azul completo
    img = Image.new("RGB", (size, size), AZUL)

    # Cargar logo y redimensionar (60% del tamaño)
    logo = Image.open(LOGO_SRC).convert("RGBA")
    logo_size = int(size * 0.60)
    logo_resized = logo.resize((logo_size, logo_size), Image.LANCZOS)

    # Convertir a blanco usando punto: cualquier píxel no transparente se vuelve blanco
    r, g, b, a = logo_resized.split()
    # Crear imagen blanca del mismo tamaño
    blanco = Image.new("RGB", (logo_size, logo_size), BLANCO)
    # Usar el alfa del logo como máscara
    blanco_con_alpha = blanco.copy()
    blanco_con_alpha.putalpha(a)

    # Pegar el blanco sobre el fondo azul usando el alfa del logo como máscara
    offset = ((size - logo_size) // 2, (size - logo_size) // 2)
    img.paste(blanco_con_alpha, offset, a)

    img.save(f"{OUT}/icon-{size}x{size}-maskable.png", "PNG", optimize=True)
    print(f"  ✅ icon-{size}x{size}-maskable.png ({os.path.getsize(f'{OUT}/icon-{size}x{size}-maskable.png')} bytes)")

if __name__ == "__main__":
    print("Regenerando iconos maskable...")
    for s in [192, 512]:
        generate_maskable(s)
    print("\n✅ Iconos maskable regenerados")
