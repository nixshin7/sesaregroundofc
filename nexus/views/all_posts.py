from django.shortcuts import render
from django.contrib.auth.decorators import login_required
from ..models import Slika, Video

@login_required
def all_posts_view(request):
    """Prikaz svih objava (feed) sa brojačima za tabove i filterom."""
    
    # DODATO: Hvatanje parametra iz URL-a (npr. ?filter=video)
    # Ako parametra nema, podrazumevana vrednost je 'all'
    active_filter = request.GET.get('filter', 'all')
    
    sve_slike = Slika.objects.all()
    sva_videa = Video.objects.all()
    
    # Spajanje i sortiranje
    feed = sorted(
        list(sve_slike) + list(sva_videa), 
        key=lambda x: (x.datum_objave, x.id), 
        reverse=True
    )
    
    context = {
        'feed': feed,
        'count_all': len(feed),
        'count_images': sve_slike.count(),
        'count_videos': sva_videa.count(),
        # DODATO: Šaljemo u template da bi JS znao koji tab da aktivira
        'active_filter': active_filter, 
    }
    
    return render(request, 'nexus/archive_posts/archive_posts.html', context)