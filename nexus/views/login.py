from django.shortcuts import render, redirect
from django.contrib.auth import authenticate, login
from django.contrib.auth.models import User
from django.contrib import messages

def login_view(request):
    """
    Login korisnika sa preciznom proverom statusa, 
    usmeravanjem ulogovanih korisnika i namenskim porukama.
    """
    
    # Ako je korisnik već ulogovan, odmah ga preusmeri na main stranicu
    if request.user.is_authenticated:
        return redirect('main')

    if request.method == 'POST':
        # Uzimanje podataka iz forme uz čišćenje i pretvaranje u mala slova
        u_input = request.POST.get('username', '').strip().lower()
        p_input = request.POST.get('password', '').strip().lower()

        # Pronalazak korisnika u bazi podataka
        user_target = User.objects.filter(username=u_input).first()

        if user_target:
            # 1. Provera da li je nalog odobren (is_active)
            if not user_target.is_active:
                # Koristimo .warning kako bi u HTML-u dobio plavu boju (blue-500)
                messages.warning(
                    request, 
                    f"Nalog '{user_target.username}' je pronađen, ali još uvek čeka na odobrenje administratora.", 
                    extra_tags='login_msg'
                )
                return render(request, 'nexus/accounts/login.html')

            # 2. Provera kredencijala (autentifikacija)
            user = authenticate(request, username=u_input, password=p_input)
            
            if user:
                login(request, user)
                return redirect('main')
            else:
                # Korisnik postoji, ali lozinka nije ispravna
                messages.error(
                    request, 
                    f"Lozinka za korisnika '{u_input}' nije ispravna. Molimo pokušajte ponovo.", 
                    extra_tags='login_msg'
                )
        else:
            # 3. Korisnik sa tim imenom uopšte ne postoji
            messages.error(
                request, 
                f"Korisnik pod imenom '{u_input}' nije registrovan.", 
                extra_tags='login_msg'
            )

    return render(request, 'nexus/accounts/login.html')