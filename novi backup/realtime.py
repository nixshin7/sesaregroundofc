from django.http import JsonResponse
from django.template.loader import render_to_string
from django.contrib.auth.decorators import login_required
from ..models import Slika, Video

@login_required
def check_new_posts(request):
    """ AJAX provera novih i obrisanih objava. """
    existing_ids = request.GET.getlist('existing_ids[]')
    # Očistimo listu od praznih stringova da ne bi bilo problema
    existing_ids = [eid for eid in existing_ids if eid]
    
    last_ts_raw = request.GET.get('last_timestamp')
    
    # 1. Detekcija obrisanih objava
    all_db_ids = [f"slika_{s.id}" for s in Slika.objects.all()] + \
                 [f"video_{v.id}" for v in Video.objects.all()]
    deleted_ids = [eid for eid in existing_ids if eid not in all_db_ids]

    new_posts_data = []
    
    # 2. Pronalaženje novih objava
    if last_ts_raw:
        try:
            last_ts_float = float(last_ts_raw)
            # Koristimo .iterator() ili samo filter da ne učitavamo ceo set ako je ogroman
            sve_slike = Slika.objects.all()
            sva_videa = Video.objects.all()
            
            all_new = [p for p in list(sve_slike) + list(sva_videa) 
                       if p.datum_objave.timestamp() > last_ts_float + 0.1]
            
            all_new.sort(key=lambda x: x.datum_objave, reverse=True)

            for p in all_new:
                prefix = 'slika' if isinstance(p, Slika) else 'video'
                uid = f"{prefix}_{p.id}"
                
                if uid in existing_ids: 
                    continue
                
                html = render_to_string('nexus/post_section/post_main_card.html', {
                    'post': p, 
                    'request': request
                })
                
                new_posts_data.append({
                    'id': uid,
                    'html': f'<div class="post-card-item h-full transition-all duration-500">{html}</div>',
                    'timestamp': p.datum_objave.timestamp()
                })
        except (ValueError, TypeError):
            pass

    return JsonResponse({
        'new_posts': new_posts_data, 
        'deleted_ids': deleted_ids
    })


@login_required
def update_post_stats(request):
    """ Vraća lajkove i komentare za listu ID-eva. """
    raw_ids = request.GET.getlist('ids[]')
    
    # --- KRITIČNA POPRAVKA ---
    # Filtriramo samo validne brojeve. Izbacujemo prazne stringove ('') i ostalo smeće.
    post_ids = [pid for pid in raw_ids if pid and pid.isdigit()]

    # Ako nakon filtriranja nemamo nijedan ID, odmah vraćamo prazno
    if not post_ids:
        return JsonResponse({'results': []})

    results = []
    
    # Sada je bezbedno raditi filter(id__in=...)
    slike = Slika.objects.filter(id__in=post_ids)
    videa = Video.objects.filter(id__in=post_ids)
    
    for p in list(slike) + list(videa):
        results.append({
            'id': p.id,
            'likes_count': p.likes.count(),
            'comments_count': p.komentari.count(),
            'liked': p.likes.filter(id=request.user.id).exists(),
            'saved': p.saves.filter(id=request.user.id).exists(),
        })

    return JsonResponse({'results': results})