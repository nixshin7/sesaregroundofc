from django.http import JsonResponse
from django.template.loader import render_to_string
from django.contrib.auth.decorators import login_required
from ..models import Slika, Video
from itertools import chain

@login_required
def check_new_posts(request):
    """ AJAX provera novih, obrisanih i DOPUNA za feed. """
    # Uzimamo postojeće ID-eve i čistimo ih (tvoja važna logika)
    existing_ids = [eid for eid in request.GET.getlist('existing_ids[]') if eid]
    last_ts_raw = request.GET.get('last_timestamp')
    limit = 3  # Tvoj fiksni limit za feed

    # 1. DETEKCIJA OBRISANIH (Optimizovano: vučemo samo ID-eve, ne cele objekte)
    all_slika_ids = set(Slika.objects.values_list('id', flat=True))
    all_video_ids = set(Video.objects.values_list('id', flat=True))
    
    # Formiramo set svih UID-ova koji su trenutno u bazi
    db_uids = {f"slika_{sid}" for sid in all_slika_ids} | {f"video_{vid}" for vid in all_video_ids}
    
    # Obrisani su oni koji su na frontendu, a nema ih u bazi
    deleted_ids = [eid for eid in existing_ids if eid not in db_uids]
    
    # Koliko je realno ostalo validnih postova na ekranu nakon brisanja
    remaining_ids = [eid for eid in existing_ids if eid in db_uids]
    current_count = len(remaining_ids)

    new_posts_data = []
    last_ts_float = 0.0
    try:
        if last_ts_raw:
            last_ts_float = float(last_ts_raw)
    except (ValueError, TypeError):
        pass

    # 2. PRONAĐI NOVE ILI DOPUNSKE OBJAVE
    # Uzimamo samo najnovijih par komada, nema potrebe za .all()
    sve_slike = Slika.objects.all().order_by('-datum_objave')[:limit]
    sva_videa = Video.objects.all().order_by('-datum_objave')[:limit]
    
    # Spajamo i sortiramo hronološki (najnovije prvo)
    combined = sorted(chain(sve_slike, sva_videa), key=lambda x: x.datum_objave, reverse=True)

    for p in combined:
        prefix = 'slika' if isinstance(p, Slika) else 'video'
        uid = f"{prefix}_{p.id}"
        
        # Logika za slanje posta:
        # a) Post je noviji od onoga što frontend ima
        # b) ILI imamo manje od 3 posta na ekranu, pa nam treba dopuna
        is_new = p.datum_objave.timestamp() > (last_ts_float + 0.1)
        is_needed_as_filler = (current_count + len(new_posts_data)) < limit
        
        if (is_new or is_needed_as_filler) and uid not in remaining_ids:
            html = render_to_string('nexus/post_section/post_main_card.html', {
                'post': p, 
                'request': request
            })
            
            new_posts_data.append({
                'id': uid,
                'html': f'<div class="post-card-item h-full transition-all duration-500">{html}</div>',
                'timestamp': p.datum_objave.timestamp()
            })

    return JsonResponse({
        'new_posts': new_posts_data, 
        'deleted_ids': deleted_ids
    })


@login_required
def update_post_stats(request):
    """ Vraća lajkove i komentare za listu ID-eva (Tvoja originalna funkcija). """
    raw_ids = request.GET.getlist('ids[]')
    
    # Filtriramo validne brojeve (tvoja bitna popravka)
    post_ids = [pid for pid in raw_ids if pid and pid.isdigit()]

    if not post_ids:
        return JsonResponse({'results': []})

    results = []
    
    # Koristimo originalnu logiku pretrage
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