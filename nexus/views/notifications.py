from django.shortcuts import redirect
from django.contrib.auth.decorators import login_required
from django.http import JsonResponse
from nexus.models import Notification

# ==========================================================
# 1. CONTEXT PROCESSOR (Ovo šalje podatke u dropdown)
# ==========================================================
def notifications_processor(request):
    if request.user.is_authenticated:
        # Dodajemo select_related('content_type') da bi JS mogao da pročita model
        obavestenja = Notification.objects.filter(primilac=request.user).select_related('posiljalac', 'content_type')[:10]
        unread_count = Notification.objects.filter(primilac=request.user, procitano=False).count()
        
        return {
            'obavestenja': obavestenja,
            'unread_count': unread_count
        }
    return {'obavestenja': [], 'unread_count': 0}


# ==========================================================
# 2. VIEWS (Akcije za čišćenje i čitanje)
# ==========================================================

@login_required
def mark_as_read(request):
    """Obeležava sva obaveštenja kao pročitana bez osvežavanja stranice (AJAX)."""
    if request.method == 'POST':
        Notification.objects.filter(primilac=request.user, procitano=False).update(procitano=True)
        return JsonResponse({'status': 'success'})
    return JsonResponse({'status': 'error'}, status=400)

@login_required
def clear_notifications(request):
    """Potpuno brisanje svih obaveštenja za korisnika."""
    if request.method == 'POST':
        Notification.objects.filter(primilac=request.user).delete()
        
        # Ako je zahtjev došao preko JS-a (AJAX), vrati samo potvrdu
        if request.headers.get('X-Requested-With') == 'XMLHttpRequest':
            return JsonResponse({'status': 'success'})
            
        # Ako je običan klik na link (fallback), uradi redirect
        return redirect(request.META.get('HTTP_REFERER', 'main'))
        
    return JsonResponse({'status': 'error'}, status=400)