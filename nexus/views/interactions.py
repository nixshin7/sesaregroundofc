from django.http import JsonResponse
from django.shortcuts import get_object_or_404
from django.contrib.auth.decorators import login_required

# Importujemo modele iz glavnog foldera
from ..models import Slika, Video

@login_required
def toggle_like(request, content_type, post_id):
    """Lajkovanje/uklanjanje lajka sa slike ili videa."""
    # Određivanje modela na osnovu stringa iz URL-a
    model = Slika if content_type == 'slika' else Video
    post = get_object_or_404(model, id=post_id)
    
    if request.user in post.likes.all():
        post.likes.remove(request.user)
        liked = False
    else:
        post.likes.add(request.user)
        liked = True
        
    return JsonResponse({
        'liked': liked, 
        'likes_count': post.likes.count()
    })

@login_required
def toggle_save(request, content_type, post_id):
    """Čuvanje/uklanjanje objave iz sačuvanih stavki."""
    model = Slika if content_type == 'slika' else Video
    post = get_object_or_404(model, id=post_id)
    
    if request.user in post.saves.all():
        post.saves.remove(request.user)
        saved = False
    else:
        post.saves.add(request.user)
        saved = True
        
    return JsonResponse({
        'saved': saved, 
        'status': 'success'
    })


from django.views.decorators.csrf import csrf_exempt

@login_required
@csrf_exempt
def register_view(request, content_type, post_id):
    model = Slika if content_type == 'slika' else Video
    post = get_object_or_404(model, id=post_id)

    # OPTIMIZOVANO: nema .all()
    if not post.pregledi.filter(id=request.user.id).exists():
        post.pregledi.add(request.user)

    return JsonResponse({
        'success': True,
        'views_count': post.pregledi.count()
    })



@login_required
def get_viewers(request, content_type, post_id):
    """Vraca listu korisnika koji su pogledali objavu - samo vlasnik moze pristupiti."""
    model = Slika if content_type == 'slika' else Video
    post = get_object_or_404(model, id=post_id)

    if request.user != post.autor:
        return JsonResponse({'error': 'Nemate pristup ovim podacima.'}, status=403)

    viewers_qs = post.pregledi.select_related('profile').all()
    data = [{
        'username': v.username,
        'profile_pic': v.profile.profile_pic.url if hasattr(v, 'profile') else '/static/img/default.png'
    } for v in viewers_qs]

    return JsonResponse({'viewers': data})