import os
from django.shortcuts import render, redirect, get_object_or_404, HttpResponse
from django.contrib.auth import authenticate, login, logout, update_session_auth_hash
from django.contrib.auth.models import User
from django.contrib.auth.decorators import login_required
from django.contrib.admin.views.decorators import staff_member_required
from django.contrib.auth.forms import PasswordChangeForm
from django.contrib import messages
from django.http import JsonResponse
from django.core.mail import send_mail
from django.conf import settings
from django.views.decorators.csrf import csrf_exempt
from django.contrib.contenttypes.models import ContentType
from django.template.loader import render_to_string
from django.http import JsonResponse

from .models import Profile, Slika, Video, Comment


# ==========================================================
# 1. OSNOVNI VIEWS
# ==========================================================
def home_view(request):
    """Prikaz početne stranice."""
    return render(request, 'nexus/home.html')


from datetime import datetime

@login_required(login_url='login')
def main_view(request):
    """Glavni prikaz sajta."""
    sve_slike = Slika.objects.all()
    sva_videa = Video.objects.all()
    feed = sorted(list(sve_slike) + list(sva_videa), key=lambda x: x.datum_objave, reverse=True)
    
    # Marker za JS (sekunde)
    latest_ts = feed[0].datum_objave.timestamp() if feed else datetime.now().timestamp()
    active_users_count = User.objects.filter(is_active=True).count()
    active_users_list = User.objects.filter(is_active=True).order_by('-date_joined')[:4]
    total_posts = len(feed)


    context = {
        'feed': feed,
        'latest_timestamp': latest_ts,
        'active_users_count': active_users_count,
        'active_users_list': active_users_list,
        'total_posts': total_posts,
    }
    return render(request, 'nexus/main.html', context)

# ==========================================================
# 2. AUTENTIFIKACIJA
# ==========================================================
def access_view(request):
    """Registracija novog korisnika (nalog ide na odobrenje)."""
    if request.method == 'POST':
        u = request.POST.get('username', '').strip().lower()
        e = request.POST.get('email', '').strip().lower()
        p = request.POST.get('password', '').strip().lower()
        fn = request.POST.get('first_name', '').strip()
        ln = request.POST.get('last_name', '').strip()

        if not u or not e or not p:
            messages.error(request, "Sva polja su obavezna.", extra_tags='access_msg')
            return render(request, 'nexus/accounts/access.html')

        if User.objects.filter(username=u).exists():
            messages.error(request, "Korisničko ime je već zauzeto.", extra_tags='access_msg')
            return render(request, 'nexus/accounts/access.html')

        if User.objects.filter(email=e).exists():
            messages.error(request, "Email adresa je već u upotrebi.", extra_tags='access_msg')
            return render(request, 'nexus/accounts/access.html')

        try:
            new_user = User.objects.create_user(
                username=u, email=e, password=p,
                first_name=fn, last_name=ln
            )
            new_user.is_active = False
            new_user.save()

            try:
                send_mail('Nexus - Zahtev za pristup',
                          f'Zdravo {fn}, tvoj zahtev je primljen.',
                          settings.EMAIL_HOST_USER, [e])
            except:
                pass

            return render(request, 'nexus/accounts/pending.html')
        except Exception as err:
            messages.error(request, f"Greška: {err}", extra_tags='access_msg')
            return render(request, 'nexus/accounts/access.html')

    return render(request, 'nexus/accounts/access.html')


def login_view(request):
    """Login korisnika."""
    if request.method == 'POST':
        u_input = request.POST.get('username', '').strip().lower()
        p_input = request.POST.get('password', '').strip().lower()

        user = authenticate(request, username=u_input, password=p_input)

        if user:
            if user.is_active:
                login(request, user)
                return redirect('main')
            else:
                messages.error(request, "Nalog čeka na odobrenje.", extra_tags='login_msg')
        else:
            messages.error(request, "Korisnik ne postoji ili je lozinka pogrešna.", extra_tags='login_msg')

    return render(request, 'nexus/accounts/login.html')


def logout_view(request):
    """Logout korisnika."""
    logout(request)
    return redirect('home')


# ==========================================================
# 3. PROFILI I PODEŠAVANJA
# ==========================================================
@login_required
def profile_view(request, username):
    """Prikaz profila korisnika i njegovih objava."""
    viewed_user = get_object_or_404(User, username__iexact=username)
    user_profile, _ = Profile.objects.get_or_create(user=viewed_user)

    if request.method == 'POST' and request.user == viewed_user:
        fajl, naslov = request.FILES.get('fajl'), request.POST.get('naslov')
        if fajl:
            if fajl.content_type.startswith('video'):
                Video.objects.create(autor=request.user, fajl=fajl, naslov=naslov)
            else:
                Slika.objects.create(autor=request.user, fajl=fajl, naslov=naslov)
            return redirect('profile', username=viewed_user.username)

    user_posts = Slika.objects.filter(autor=viewed_user).order_by('-datum_objave')
    user_posts_video = Video.objects.filter(autor=viewed_user).order_by('-datum_objave')

    saved_slike = Slika.objects.filter(saves=viewed_user)
    saved_videa = Video.objects.filter(saves=viewed_user)

    saved_posts = sorted(list(saved_slike) + list(saved_videa),
                         key=lambda x: x.datum_objave,
                         reverse=True)

    return render(request, 'nexus/profiles/profile.html', {
        'viewed_user': viewed_user,
        'profile': user_profile,
        'user_posts': user_posts,
        'user_posts_video': user_posts_video,
        'saved_posts': saved_posts,
        'posts_count': user_posts.count() + user_posts_video.count(),
        'logged_user': request.user,
        'logged_profile': request.user.profile if request.user.is_authenticated else None,
    })


@login_required
def edit_profile_view(request):
    """Izmena profila (bio, profilna, banner)."""
    user_profile, _ = Profile.objects.get_or_create(user=request.user)
    if request.method == 'POST':
        user_profile.bio = request.POST.get('bio')
        if request.FILES.get('profile_pic'):
            user_profile.profile_pic = request.FILES.get('profile_pic')
        if request.FILES.get('banner'):
            user_profile.banner = request.FILES.get('banner')
        user_profile.save()
        return redirect('profile', username=request.user.username)
    return render(request, 'nexus/profiles/edit_profile.html', {'profile': user_profile})


@login_required
def settings_view(request):
    """Podešavanja naloga (promena lozinke)."""
    user_profile, _ = Profile.objects.get_or_create(user=request.user)
    form = PasswordChangeForm(request.user, request.POST or None)
    if request.method == 'POST' and form.is_valid():
        user = form.save()
        update_session_auth_hash(request, user)
        messages.success(request, "Lozinka je uspešno promenjena.")
        return redirect('settings')
    return render(request, 'nexus/profiles/settings.html', {'profile': user_profile, 'password_form': form})


@login_required
def delete_account_view(request):
    """Brisanje naloga korisnika."""
    if request.method == 'POST':
        user = request.user
        logout(request)
        user.delete()
        return redirect('home')
    return redirect('settings')


# ==========================================================
# 4. POSTOVI (OBJAVE)
# ==========================================================
@login_required
def add_image(request):
    """Dodavanje nove slike ili videa."""
    if request.method == 'POST':
        fajl, naslov = request.FILES.get('fajl'), request.POST.get('naslov')
        if fajl:
            if fajl.content_type.startswith('video') or fajl.name.lower().endswith(('.mp4', '.mov', '.avi', '.mkv')):
                Video.objects.create(autor=request.user, fajl=fajl, naslov=naslov)
            else:
                Slika.objects.create(autor=request.user, fajl=fajl, naslov=naslov)
        return redirect('profile', username=request.user.username)
    return redirect('main')


@login_required
def delete_post_view(request, post_id):
    """Brisanje objave (slike ili videa)."""
    if request.method == 'POST':
        obrisano = Slika.objects.filter(id=post_id, autor=request.user).delete()
        if obrisano[0] == 0:
            Video.objects.filter(id=post_id, autor=request.user).delete()
        return JsonResponse({'status': 'deleted', 'post_id': post_id})
    return JsonResponse({'status': 'error', 'message': 'Objava nije pronađena'}, status=400)



@login_required
def all_posts_view(request):
    """Prikaz svih objava (feed) sa brojačima za tabove."""
    sve_slike = Slika.objects.all()
    sva_videa = Video.objects.all()
    
    # Spajanje i sortiranje (kao u main_view)
    feed = sorted(list(sve_slike) + list(sva_videa), 
                  key=lambda x: (x.datum_objave, x.id), 
                  reverse=True)
    
    # Izračunavanje brojeva za tabove
    count_all = len(feed)
    count_images = sve_slike.count()
    count_videos = sva_videa.count()

    context = {
        'feed': feed,
        'count_all': count_all,
        'count_images': count_images,
        'count_videos': count_videos,
    }
    
    return render(request, 'nexus/archive_posts/archive_posts.html', context)



# ==========================================================
# 5. ADMIN ACTIONS
# ==========================================================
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


@staff_member_required
def access_requests_view(request):
    """Pregled zahteva za pristup (pending, aktivni, admini)."""
    pending = User.objects.filter(is_active=False).order_by('-date_joined')
    active = User.objects.filter(is_active=True, is_staff=False).order_by('-date_joined')
    admins = User.objects.filter(is_active=True, is_staff=True).order_by('-date_joined')
    return render(request, 'nexus/admin/requests_list.html', {
        'pending_users': pending,
        'active_users': active,
        'admin_users': admins,
        'p_count': pending.count(),
        'a_count': active.count(),
        'adm_count': admins.count()
    })


# ==========================================================
# 6. AJAX INTERAKCIJE (LIKES, SAVES, KOMENTARI, NOVI POSTOVI)
# ==========================================================
@login_required
def toggle_like(request, content_type, post_id):
    model = Slika if content_type == 'slika' else Video
    post = get_object_or_404(model, id=post_id)
    
    if request.user in post.likes.all():
        post.likes.remove(request.user)
        liked = False
    else:
        post.likes.add(request.user)
        liked = True
        
    return JsonResponse({'liked': liked, 'likes_count': post.likes.count()})


@login_required
def toggle_save(request, content_type, post_id):
    model = Slika if content_type == 'slika' else Video
    post = get_object_or_404(model, id=post_id)
    if request.user in post.saves.all():
        post.saves.remove(request.user)
        saved = False
    else:
        post.saves.add(request.user)
        saved = True
    return JsonResponse({'saved': saved, 'status': 'success'})


@login_required
def add_comment(request, content_type, post_id):
    if request.method == "POST":
        text = request.POST.get("text")
        parent_id = request.POST.get("parent_id") # Uzimamo parent_id iz POST zahteva
        
        if not text:
            return JsonResponse({"success": False, "error": "Empty text"})

        if content_type in ["slika", "image"]:
            model = Slika
        elif content_type == "video":
            model = Video
        else:
            return JsonResponse({"success": False, "error": "Unknown type"})

        obj = get_object_or_404(model, id=post_id)

        # Logika za povezivanje roditeljskog komentara
        parent_obj = None
        if parent_id:
            try:
                parent_obj = Comment.objects.get(id=parent_id)
            except Comment.DoesNotExist:
                parent_obj = None

        comment = Comment.objects.create(
            author=request.user,
            text=text,
            content_type=ContentType.objects.get_for_model(model),
            object_id=obj.id,
            parent=parent_obj  # DODATO: Pretpostavljamo da tvoj model ima polje 'parent'
        )

        return JsonResponse({
            "success": True,
            "id": comment.id,
            "user": request.user.username,
            "text": comment.text,
            "user_pic": request.user.profile.profile_pic.url if request.user.profile.profile_pic else '/media/default_profile_image/default_profile_image.jpg',
            "is_owner": True,
            "date": comment.created_at.strftime("%d.%m.%Y %H:%M"),
            "parent_id": parent_id # Vraćamo parent_id da JS zna gde da ga ugradi
        })

    return JsonResponse({"success": False})


@login_required
def get_comments(request, content_type, post_id):
    if content_type in ["slika", "image"]:
        model = Slika
    elif content_type == "video":
        model = Video
    else:
        return HttpResponse(status=400)

    post = get_object_or_404(model, id=post_id)
    # Uzimamo samo glavne komentare, a replies ćemo dobiti preko related_name u template-u
    komentari = post.komentari.filter(parent=None).order_by('-created_at')

    # Putanja do tvog novog fajla
    return render(request, 'nexus/includes/post_card/comments_list.html', {
        'komentari': komentari,
    })



@login_required
@csrf_exempt
def delete_comment(request, comment_id):
    """Brisanje komentara (dozvoljeno samo autoru)."""
    if request.method == "POST":
        comment = get_object_or_404(Comment, id=comment_id)
        if request.user == comment.author:
            comment.delete()
            return JsonResponse({'status': 'deleted'})
        else:
            return JsonResponse({'status': 'forbidden'}, status=403)
    return JsonResponse({'status': 'error'}, status=400)



@login_required
def check_new_posts(request):
    """AJAX provera koja se pokreće svakih 5s."""
    existing_ids = request.GET.getlist('existing_ids[]')
    last_ts_raw = request.GET.get('last_timestamp')
    
    # 1. Provera šta je obrisano u bazi
    all_db_ids = [f"slika_{s.id}" for s in Slika.objects.all()] + \
                 [f"video_{v.id}" for v in Video.objects.all()]
    deleted_ids = [eid for eid in existing_ids if eid not in all_db_ids]

    new_posts_data = []
    if last_ts_raw:
        try:
            last_ts_float = float(last_ts_raw)
            # Uzimamo sve i filtriramo po timestamp-u (otporno na vremenske zone)
            sve_slike = Slika.objects.all()
            sva_videa = Video.objects.all()
            all_new = [p for p in list(sve_slike) + list(sva_videa) 
                       if p.datum_objave.timestamp() > last_ts_float + 0.1]
            
            all_new.sort(key=lambda x: x.datum_objave, reverse=True)

            for p in all_new:
                uid = f"{'slika' if isinstance(p, Slika) else 'video'}_{p.id}"
                if uid in existing_ids: continue
                
                # Renderujemo HTML kartice
                html = render_to_string('nexus/includes/post_main_card.html', {'post': p, 'request': request})
                new_posts_data.append({
                    'id': uid,
                    'html': f'<div class="post-card-item h-full transition-all duration-500">{html}</div>',
                    'timestamp': p.datum_objave.timestamp()
                })
        except: pass

    return JsonResponse({'new_posts': new_posts_data, 'deleted_ids': deleted_ids})




# ==========================================================
# NOVO: LIVE OSVEŽAVANJE BROJEVA (LAJKOVI I KOMENTARI)
# ==========================================================
@login_required
def update_post_stats(request):
    """
    Prima listu ID-eva sa frontenda i vraća najnovije brojeve 
    lajkova i komentara bez osvežavanja stranice.
    """
    post_ids = request.GET.getlist('ids[]')
    if not post_ids:
        return JsonResponse({'results': []})

    results = []
    
    # Proveravamo i u slikama i u videima
    slike = Slika.objects.filter(id__in=post_ids)
    videa = Video.objects.filter(id__in=post_ids)
    
    for p in list(slike) + list(videa):
        results.append({
            'id': p.id,
            'likes_count': p.likes.count(),
            'comments_count': p.komentari.count(),
            'liked': p.likes.filter(id=request.user.id).exists(),
            'saved': p.saves.filter(id=request.user.id).exists(),
        })

    return JsonResponse({'results': results})