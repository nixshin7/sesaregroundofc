from django.shortcuts import redirect
from django.contrib.auth import logout
from django.contrib.auth.decorators import login_required

@login_required
def delete_account_view(request):
    """Brisanje naloga korisnika."""
    if request.method == 'POST':
        user = request.user
        # Prvo odjavljujemo korisnika da bi sesija bila čista
        logout(request)
        # Zatim brišemo korisnika iz baze podataka
        user.delete()
        return redirect('home')
    
    # Ako neko pokuša da pristupi preko GET metode, samo ga vrati na settings
    return redirect('settings')