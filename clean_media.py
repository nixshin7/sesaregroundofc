import os
import django
import sys

# 1. PODEŠAVANJE PUTANJA
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.append(BASE_DIR)

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings') 
django.setup()

from django.apps import apps
from django.conf import settings

def clean_orphan_files():
    print("🚀 POKREĆEM SIGURNO ČIŠĆENJE...")
    
    try:
        Slika = apps.get_model('nexus', 'Slika')
        Video = apps.get_model('nexus', 'Video')
    except LookupError:
        print("❌ Greška: Aplikacija 'nexus' nije pronađena.")
        return

    target_subfolders = ['slike_arhiva', 'video_arhiva']
    media_root = settings.MEDIA_ROOT
    
    # --- NOVI DEO: BROJAČI ---
    broj_slika_u_bazi = Slika.objects.count()
    broj_videa_u_bazi = Video.objects.count()
    
    print("-" * 30)
    print(f"✅ VALIDNE OBJAVE PRONAĐENE U BAZI:")
    print(f"📸 Slike: {broj_slika_u_bazi}")
    print(f"🎥 Video zapisi: {broj_videa_u_bazi}")
    print(f"📦 Ukupno fajlova koji su SIGURNI: {broj_slika_u_bazi + broj_videa_u_bazi}")
    print("-" * 30)

    # Sakupljanje putanja iz baze
    files_in_db = set()
    for model in [Slika, Video]:
        for obj in model.objects.all():
            if obj.fajl and hasattr(obj.fajl, 'path'):
                files_in_db.add(os.path.normpath(obj.fajl.path))

    deleted_count = 0

    # --- PROCES ČIŠĆENJA ---
    for subfolder in target_subfolders:
        full_path = os.path.normpath(os.path.join(media_root, subfolder))
        
        if not os.path.exists(full_path):
            continue

        print(f"🔍 Proveravam folder: {subfolder}...")
        
        for root, dirs, files in os.walk(full_path):
            for file in files:
                file_path = os.path.normpath(os.path.join(root, file))
                
                is_orphan = file_path not in files_in_db
                is_deleted_marked = file.endswith('.deleted')
                
                if is_orphan or is_deleted_marked:
                    try:
                        os.remove(file_path)
                        print(f"   🗑️ OBRISANO VIŠAK: {file}")
                        deleted_count += 1
                    except Exception as e:
                        print(f"   ⚠️ ZAKLJUČANO: {file}")

    print("-" * 30)
    print(f"✨ ZAVRŠENO! Ukupno uklonjeno 'smeća': {deleted_count}")
    print(f"🛡️ Tvojih {broj_slika_u_bazi + broj_videa_u_bazi} objava je ostalo netaknuto.")

if __name__ == "__main__":
    clean_orphan_files()