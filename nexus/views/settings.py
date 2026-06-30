from django.shortcuts import render, redirect
from django.contrib.auth.decorators import login_required
from django.contrib.auth import update_session_auth_hash
from django.contrib.auth.forms import PasswordChangeForm
from django.contrib import messages

# Import Profile modela
from ..models import Profile

@login_required
def settings_view(request):
    """Podešavanja naloga (promena lozinke)."""
    user_profile, _ = Profile.objects.get_or_create(user=request.user)
    
    # PasswordChangeForm zahteva korisnika kao prvi argument
    form = PasswordChangeForm(request.user, request.POST or None)
    
    if request.method == 'POST' and form.is_valid():
        user = form.save()
        # Važno: Održava sesiju aktivnom nakon promene lozinke
        update_session_auth_hash(request, user)
        messages.success(request, "Lozinka je uspešno promenjena.")
        return redirect('settings')
        
    return render(request, 'nexus/profiles/settings.html', {
        'profile': user_profile, 
        'password_form': form
    })