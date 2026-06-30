from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.admin.views.decorators import staff_member_required
from django.contrib.auth.models import User
from django.core.mail import send_mail
from django.conf import settings
from django.template.loader import render_to_string
from django.utils.html import strip_tags
# DODAJ OVO (uvezi svoj model za notifikacije):
from nexus.models import Notification 

@staff_member_required
def access_requests_view(request):
    """PREGLED ZAHTEVA ZA PRISTUP."""
    pending = User.objects.filter(is_active=False).order_by('-date_joined')
    active = User.objects.filter(is_active=True, is_staff=False).order_by('-date_joined')
    admins = User.objects.filter(is_active=True, is_staff=True).order_by('-date_joined')
    
    context = {
        'pending_users': pending,
        'active_users': active,
        'admin_users': admins,
        'p_count': pending.count(),
        'a_count': active.count(),
        'adm_count': admins.count()
    }
    return render(request, 'nexus/admin/requests_list.html', context)

@staff_member_required
def approve_user_view(request, user_id):
    """ODOBRAVANJE KORISNIKA SA HTML ŠABLONOM IZ EMAILS FOLDERA."""
    u = get_object_or_404(User, id=user_id)
    u.is_active = True
    u.save()

    # --- POPRAVLJENO: primilac (sa i) umesto primalac ---
    Notification.objects.create(
        primilac=u,
        posiljalac=request.user,
        tekst="Vaš zahtev za pristup je odobren. Dobrodošli!",
        tip='sistem'
    )

    context = {
        'first_name': u.first_name.upper(),
        'username': u.username.upper(),
        'login_url': request.build_absolute_uri("/login/")
    }

    # Putanja do tvog novog foldera
    html_msg = render_to_string('nexus/emails/admin_approve_email.html', context)
    plain_msg = strip_tags(html_msg)

    try:
        send_mail(
            'SESAREGROUNDOFC | PRISTUP ODOBREN',
            plain_msg,
            settings.EMAIL_HOST_USER,
            [u.email],
            html_message=html_msg,
            fail_silently=True
        )
    except Exception as e:
        print(f"Greška pri slanju mejla: {e}")

    return redirect('access_requests')

@staff_member_required
def reject_user_view(request, user_id):
    """PAMETNO ODBIJANJE ILI UKLANJANJE KORISNIKA."""
    u = get_object_or_404(User, id=user_id)
    user_email = u.email
    
    # PROVERA STATUSA: Ako je is_active True, šaljemo email za uklanjanje, ako je False, šaljemo za odbijanje
    if u.is_active:
        template_name = 'nexus/emails/user_removed_email.html'
        subject = 'SESAREGROUNDOFC | NALOG UKLONJEN'
    else:
        template_name = 'nexus/emails/admin_denied_email.html'
        subject = 'SESAREGROUNDOFC | INFORMACIJA O ZAHTEVU'
    
    context = {
        'first_name': u.first_name.upper(),
    }

    html_msg = render_to_string(template_name, context)
    plain_msg = strip_tags(html_msg)

    try:
        send_mail(
            subject,
            plain_msg,
            settings.EMAIL_HOST_USER,
            [user_email],
            html_message=html_msg,
            fail_silently=True
        )
    except Exception as e:
        print(f"Greška pri slanju mejla: {e}")

    u.delete()
    return redirect('access_requests')

@staff_member_required
def toggle_admin_view(request, user_id):
    """PROMENA STATUSA KORISNIKA."""
    u = get_object_or_404(User, id=user_id)
    if u != request.user:
        u.is_staff = not u.is_staff
        u.save()
        
        # --- POPRAVLJENO: primilac (sa i) umesto primalac ---
        Notification.objects.create(
            primilac=u,
            posiljalac=request.user,
            tekst=f"Vaš status je promenjen u {'Administrator' if u.is_staff else 'Korisnik'}.",
            tip='sistem'
        )
        
    return redirect('access_requests')