from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.admin.views.decorators import staff_member_required
from django.contrib.auth.models import User

@staff_member_required
def access_requests_view(request):
    """Pregled zahteva za pristup (pending, aktivni, admini)."""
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
    """Odobravanje korisnika (aktivacija naloga)."""
    u = get_object_or_404(User, id=user_id)
    u.is_active = True
    u.save()
    return redirect('access_requests')

@staff_member_required
def reject_user_view(request, user_id):
    """Odbijanje korisnika (brisanje naloga)."""
    get_object_or_404(User, id=user_id).delete()
    return redirect('access_requests')

@staff_member_required
def toggle_admin_view(request, user_id):
    """Promena statusa korisnika (admin ↔ običan korisnik)."""
    u = get_object_or_404(User, id=user_id)
    if u != request.user:
        u.is_staff = not u.is_staff
        u.save()
    return redirect('access_requests')