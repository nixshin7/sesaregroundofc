from django.http import JsonResponse
from django.contrib.auth.decorators import login_required
import time
import gc

# Importujemo modele
from ..models import Slika, Video

@login_required
def delete_post_view(request, post_id):
    """Brisanje objave (slike ili videa) preko AJAX-a."""
    if request.method == 'POST':
        # 1. POKUŠAJ BRISANJA SLIKE
        slika = Slika.objects.filter(id=post_id, autor=request.user).first()
        if slika:
            try:
                if slika.fajl:
                    slika.fajl.close()
                slika.delete()
            except Exception:
                # Ako ne uspe brisanje fajla, objekat u bazi je verovatno vec obrisan ili ce biti
                pass
            return JsonResponse({'status': 'deleted', 'post_id': post_id})
        
        # 2. POKUŠAJ BRISANJA VIDEA
        video = Video.objects.filter(id=post_id, autor=request.user).first()
        if video:
            if video.fajl:
                video.fajl.close()
            
            gc.collect()
            time.sleep(0.2)
            
            try:
                # Pokušavamo regularno brisanje (baza + fajl)
                video.delete()
                return JsonResponse({'status': 'deleted', 'post_id': post_id})
            except Exception:
                # KLJUČNA IZMENA:
                # Ako Windows blokira fizičko brisanje fajla, rucno brisemo samo zapis iz baze.
                # Tako korisnik ne dobija ERROR, a Scheduler će obrisati fajl u 00:00/13:00.
                if Video.objects.filter(id=post_id).exists():
                    Video.objects.filter(id=post_id).delete()
                
                return JsonResponse({
                    'status': 'deleted', 
                    'post_id': post_id,
                    'note': 'Fajl je zakljucan, bice uklonjen automatski.'
                })
            
        return JsonResponse({'status': 'error', 'message': 'Objava nije pronadjena'}, status=404)
    
    return JsonResponse({'status': 'error', 'message': 'Nevalidan zahtev'}, status=400)