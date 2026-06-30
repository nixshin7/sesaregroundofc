from django.shortcuts import redirect
from django.contrib.auth import logout

def logout_view(request):
    """Logout korisnika."""
    logout(request)
    return redirect('home')