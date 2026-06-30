from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required
from django.contrib.auth.models import User
from django.db.models import Count

# Importujemo modele koristeći tvoju putanju
from ..models import Profile, Slika, Video

@login_required
def profile_view(request, username):
    """Prikaz profila korisnika i njegovih objava."""
    
    # 1. Pronalaženje korisnika (case-insensitive)
    viewed_user = get_object_or_404(User, username__iexact=username)
    
    # 2. Osiguravamo da profil postoji (get_or_create)
    user_profile, created = Profile.objects.get_or_create(user=viewed_user)

    # 3. Logika za upload direktno sa profila (Samo ako vlasnik profila šalje)
    if request.method == 'POST' and request.user == viewed_user:
        fajl = request.FILES.get('fajl')
        naslov = request.POST.get('naslov', '')
        
        if fajl:
            if fajl.content_type.startswith('video'):
                Video.objects.create(autor=request.user, fajl=fajl, naslov=naslov)
            else:
                Slika.objects.create(autor=request.user, fajl=fajl, naslov=naslov)
            return redirect('profile', username=viewed_user.username)

    # 4. Dohvatanje objava korisnika (Slike i Video odvojeno za tabove)
    slike = Slika.objects.filter(autor=viewed_user).order_by('-datum_objave')
    videi = Video.objects.filter(autor=viewed_user).order_by('-datum_objave')

    # 5. Sačuvane objave (Saves)
    # Dohvatamo sve slike i videe gde se viewed_user nalazi u 'saves' ManyToMany polju
    saved_slike = Slika.objects.filter(saves=viewed_user)
    saved_videi = Video.objects.filter(saves=viewed_user)

    # Spajamo ih u jednu listu i sortiramo po datumu
    sacuvano = sorted(
        list(saved_slike) + list(saved_videi),
        key=lambda x: x.datum_objave,
        reverse=True
    )

    # 6. Priprema konteksta (Varijable nazvane onako kako ih tvoji Include fajlovi traže)
    context = {
        'viewed_user': viewed_user,
        'profile': user_profile,
        'slike': slike,               # Odgovara {% for post in slike %}
        'videi': videi,               # Odgovara {% for post in videi %}
        'sacuvano': sacuvano,         # Odgovara {% for post in sacuvano %}
        'posts_count': slike.count() + videi.count(),
        
        # Pomoćne varijable za Navbar i UI
        'logged_user': request.user,
    }

    return render(request, 'nexus/profiles/profile.html', context)