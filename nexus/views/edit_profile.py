from django.shortcuts import render, redirect
from django.contrib.auth.decorators import login_required
from ..models import Profile

@login_required
def edit_profile_view(request):
    """Izmena profila (bio, profilna, banner)."""
    # get_or_create osigurava da ne pukne ako profil slučajno ne postoji
    user_profile, _ = Profile.objects.get_or_create(user=request.user)
    
    if request.method == 'POST':
        user_profile.bio = request.POST.get('bio')
        
        # Provera da li su poslati fajlovi pre nego što ih dodelimo
        if request.FILES.get('profile_pic'):
            user_profile.profile_pic = request.FILES.get('profile_pic')
            
        if request.FILES.get('banner'):
            user_profile.banner = request.FILES.get('banner')
            
        user_profile.save()
        return redirect('profile', username=request.user.username)
        
    return render(request, 'nexus/profiles/edit_profile.html', {'profile': user_profile})