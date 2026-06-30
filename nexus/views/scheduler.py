from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.cron import CronTrigger
import subprocess
import os
import sys
from django.conf import settings

def pokreni_clean_media_skriptu():
    skripta_path = os.path.join(settings.BASE_DIR, 'clean_media.py')
    python_path = sys.executable

    print(f"\n--- Zapocinjem planirano ciscenje: {skripta_path} ---")

    try:
        # DODAJEMO env VARIJABLU DA SPREČIMO REKURZIJU (beskonačnu petlju)
        # I force-ujemo UTF-8 za ispis da ne puca zbog slova č, ć
        env = os.environ.copy()
        env['SKIP_SCHEDULER'] = 'true'
        env['PYTHONIOENCODING'] = 'utf-8'

        result = subprocess.run(
            [python_path, skripta_path],
            capture_output=True,
            text=True,
            env=env,
            encoding='utf-8' # Force utf-8
        )
        
        if result.stdout:
            print(f"REZULTAT:\n{result.stdout}")
        if result.stderr:
            print(f"GRESKE:\n{result.stderr}")
            
    except Exception as e:
        print(f"Greska pri pokretanju skripte: {e}")

def start_scheduler():
    # Ako je skriptu pokrenuo sam scheduler, ne pali ga opet (sprečava error)
    if os.environ.get('SKIP_SCHEDULER') == 'true':
        return

    scheduler = BackgroundScheduler()
    # Postavljamo da se pokrece u 00:00 i u 13:00
    # Mozes dodati koliko god sati zelis, npr. '0,6,12,18' za svaka 6 sati
    trigger = CronTrigger(hour='0,8,16', minute=0)
    
    scheduler.add_job(
        pokreni_clean_media_skriptu,
        trigger=trigger,
        id='ponocno_ciscenje',
        replace_existing=True
    )
    
    scheduler.start()
    # Izbacio sam ć i č iz printa da Windows ne pravi problem
    print("--- SCHEDULER: Ciscenje zakazano ---")