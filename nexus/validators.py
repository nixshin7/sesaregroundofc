import os
from django.core.exceptions import ValidationError

def validate_slika_size(value):
    # Limit za sliku (npr. 10MB je sasvim dovoljno pre nego što je Pillow smanji)
    limit_mb = 10
    if value.size > limit_mb * 1024 * 1024:
        raise ValidationError(f"Slika je prevelika. Maksimalna veličina je {limit_mb}MB.")

def validate_slika_extension(value):
    # Provera da li je zaista format koji BROWSER stvarno moze da prikaze.
    # HEIC/HEIF (tipican iPhone format) nije podrzan u <img> tagu u
    # Chrome/Firefox/Edge - fajl se upload-uje uspesno, ali se prikazuje
    # "broken image" ikonica jer browser ne ume da ga otvori.
    ext = os.path.splitext(value.name)[1]
    valid_extensions = ['.jpg', '.jpeg', '.png', '.webp', '.gif']
    if not ext.lower() in valid_extensions:
        raise ValidationError('Nedozvoljen format. Podržani su: .jpg, .jpeg, .png, .webp, .gif')

def validate_video_size(value):
    # Limit za video (npr. 100MB za 1080p klipove je razumna granica)
    limit_mb = 100
    if value.size > limit_mb * 1024 * 1024:
        raise ValidationError(f"Video je prevelik. Maksimalna veličina je {limit_mb}MB.")

def validate_video_extension(value):
    # Provera da li je zaista video format koji BROWSER stvarno moze da prikaze.
    # .avi i .mkv su uklonjeni - to su kontejneri koje Chrome/Firefox/Edge
    # ne mogu da dekodiraju nativno u <video> tagu (fajl se upload-uje
    # uspesno, ali se prikazuje "broken" ikonica jer browser ne ume da ga otvori).
    ext = os.path.splitext(value.name)[1]
    valid_extensions = ['.mp4', '.mov', '.webm']
    if not ext.lower() in valid_extensions:
        raise ValidationError('Nedozvoljen format. Podržani su: .mp4, .mov, .webm')