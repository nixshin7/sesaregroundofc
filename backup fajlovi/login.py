from django.shortcuts import render, redirect
from django.contrib.auth import authenticate, login
from django.contrib.auth.models import User
from django.contrib import messages

# Nastavi pisanje ispod access_view koji smo već dodali

def login_view(request):
    """Login korisnika."""
    if request.method == 'POST':
        # Uzimanje podataka iz forme
        u_input = request.POST.get('username', '').strip().lower()
        p_input = request.POST.get('password', '').strip().lower()

        # Provera kredencijala
        user = authenticate(request, username=u_input, password=p_input)

        if user:
            if user.is_active:
                login(request, user)
                return redirect('main')
            else:
                # Korisnik postoji, ali is_active je False (čeka admina)
                messages.error(request, "Nalog čeka na odobrenje.", extra_tags='login_msg')
        else:
            # Pogrešno ime ili lozinka
            messages.error(request, "Korisnik ne postoji ili je lozinka pogrešna.", extra_tags='login_msg')

    return render(request, 'nexus/accounts/login.html')