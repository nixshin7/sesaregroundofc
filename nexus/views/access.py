from django.shortcuts import render, redirect
from django.contrib.auth.models import User
from django.contrib import messages
from django.core.mail import send_mail
from django.conf import settings
from django.template.loader import render_to_string
from django.utils.html import strip_tags
# DODAJ IMPORT TVOG MODELA (promeni 'nexus' u ime tvoje aplikacije ako je drugačije)
from nexus.models import Notification 

def access_view(request):
    """Registracija novog korisnika i slanje HTML Gmail potvrda."""
    if request.method == 'POST':
        # Prikupljanje podataka
        u = request.POST.get('username', '').strip().lower()
        e = request.POST.get('email', '').strip().lower()
        p = request.POST.get('password', '').strip().lower()
        fn = request.POST.get('first_name', '').strip()
        ln = request.POST.get('last_name', '').strip()

        # Osnovna validacija praznih polja
        if not all([u, e, p, fn, ln]):
            messages.error(request, "SVA POLJA MORAJU BITI POPUNJENA.", extra_tags='access_msg')
            return render(request, 'nexus/accounts/access.html')

        # Provera da li su username ili email zauzeti
        if User.objects.filter(username=u).exists():
            messages.error(request, f"KORISNIČKO IME '{u}' JE VEĆ ZAUZETO.", extra_tags='access_msg')
            return render(request, 'nexus/accounts/access.html')

        if User.objects.filter(email=e).exists():
            messages.error(request, "OVA EMAIL ADRESA JE VEĆ REGISTROVANA.", extra_tags='access_msg')
            return render(request, 'nexus/accounts/access.html')

        try:
            # 1. Kreiranje neaktivnog korisnika
            new_user = User.objects.create_user(
                username=u, 
                email=e, 
                password=p,
                first_name=fn, 
                last_name=ln
            )
            new_user.is_active = False
            new_user.save()

            # --- NOVO: KREIRANJE NOTIFIKACIJE ZA ADMINA U BAZI ---
            # Pronalazimo sve superusere (tebe) da im stigne obaveštenje u dropdown
            admini = User.objects.filter(is_superuser=True)
            for admin in admini:
                Notification.objects.create(
                    primilac=admin,
                    posiljalac=new_user,
                    tip='sistem',
                    tekst=f"Korisnik @{u} traži pristup grupi."
                )
            # ----------------------------------------------------

            # 2. Slanje HTML obaveštenja putem Email-a
            try:
                context = {
                    'first_name': fn.upper(),
                    'last_name': ln.upper(),
                    'username': u.upper(),
                    'email': e
                }

                user_html = render_to_string('nexus/emails/user_request_received.html', context)
                admin_html = render_to_string('nexus/emails/admin_new_request_notification.html', context)

                # Slanje korisniku
                send_mail(
                    'SESAREGROUNDOFC | ZAHTEV PRIMLJEN',
                    strip_tags(user_html),
                    settings.EMAIL_HOST_USER,
                    [e],
                    html_message=user_html,
                    fail_silently=True
                )

                # Slanje adminu (tebi)
                send_mail(
                    'NOVI ZAHTEV ZA PRISTUP - SESAREGROUNDOFC',
                    strip_tags(admin_html),
                    settings.EMAIL_HOST_USER,
                    [settings.EMAIL_HOST_USER],
                    html_message=admin_html,
                    fail_silently=True
                )

            except Exception as mail_err:
                print(f"DEBUG GREŠKA KOD SLANJA: {mail_err}")
                pass

            # 3. Preusmeravanje na pending stranicu
            return render(request, 'nexus/accounts/pending.html')
            
        except Exception as err:
            messages.error(request, f"SISTEMSKA GREŠKA: {err}", extra_tags='access_msg')
            return render(request, 'nexus/accounts/access.html')

    return render(request, 'nexus/accounts/access.html')