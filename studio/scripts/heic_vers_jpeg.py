"""Convertit une photo HEIC/HEIF d'iPhone en JPEG (orientation EXIF appliquée)."""
import sys
from PIL import Image, ImageOps
import pillow_heif

pillow_heif.register_heif_opener()
img = ImageOps.exif_transpose(Image.open(sys.argv[1])).convert("RGB")
img.save(sys.argv[2], "JPEG", quality=92)
print(f"{img.width}x{img.height}")
