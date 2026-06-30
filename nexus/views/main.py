from django.shortcuts import render
from django.contrib.auth.decorators import login_required
from django.contrib.auth.models import User
from datetime import datetime

# Importujemo modele koristeći .. jer smo sada u podfolderu 'views'
from ..models import Slika, Video, Profile, Comment

@login_required(login_url='login')
def main_view(request):
    """Glavni prikaz sajta."""
    sve_slike = Slika.objects.all()
    sva_videa = Video.objects.all()
    
    # Spajanje i sortiranje feed-a
    feed = sorted(list(sve_slike) + list(sva_videa), key=lambda x: x.datum_objave, reverse=True)
    
    # Marker za JS (sekunde)
    latest_ts = feed[0].datum_objave.timestamp() if feed else datetime.now().timestamp()
    
    # Statistika korisnika
    active_users_count = User.objects.filter(is_active=True).count()
    active_users_list = User.objects.filter(is_active=True).order_by('-last_login') # Promenio sam na last_login jer je logičnije za 'active'
    total_posts = len(feed)

    context = {
        'feed': feed,
        'latest_timestamp': latest_ts,
        'active_users_count': active_users_count,
        'active_users_list': active_users_list,
        'total_posts': total_posts,
    }
    return render(request, 'nexus/main.html', context)