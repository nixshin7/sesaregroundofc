from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required
from django.contrib.auth.models import User

# Importujemo modele iz glavnog foldera aplikacije
from ..models import Profile, Slika, Video

@login_required
def profile_view(request, username):
    """Prikaz profila korisnika i njegovih objava."""
    viewed_user = get_object_or_404(User, username__iexact=username)
    user_profile, _ = Profile.objects.get_or_create(user=viewed_user)

    # Logika za upload sa profila
    if request.method == 'POST' and request.user == viewed_user:
        fajl = request.FILES.get('fajl')
        naslov = request.POST.get('naslov')
        
        if fajl:
            if fajl.content_type.startswith('video'):
                Video.objects.create(autor=request.user, fajl=fajl, naslov=naslov)
            else:
                Slika.objects.create(autor=request.user, fajl=fajl, naslov=naslov)
            return redirect('profile', username=viewed_user.username)

    # Dohvatanje objava korisnika
    user_posts = Slika.objects.filter(autor=viewed_user).order_by('-datum_objave')
    user_posts_video = Video.objects.filter(autor=viewed_user).order_by('-datum_objave')

    # Sačuvane objave (Saves)
    saved_slike = Slika.objects.filter(saves=viewed_user)
    saved_videa = Video.objects.filter(saves=viewed_user)

    saved_posts = sorted(
        list(saved_slike) + list(saved_videa),
        key=lambda x: x.datum_objave,
        reverse=True
    )

    context = {
        'viewed_user': viewed_user,
        'profile': user_profile,
        'user_posts': user_posts,
        'user_posts_video': user_posts_video,
        'saved_posts': saved_posts,
        'posts_count': user_posts.count() + user_posts_video.count(),
        'logged_user': request.user,
        'logged_profile': request.user.profile if request.user.is_authenticated else None,
    }

    return render(request, 'nexus/profiles/profile.html', context)