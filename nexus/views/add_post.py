from django.shortcuts import redirect
from django.contrib.auth.decorators import login_required
from django.contrib import messages

from ..models import Slika, Video


@login_required
def add_post_view(request):
    """Dodavanje nove slike ili videa sa sigurnom validacijom."""

    if request.method != 'POST':
        return redirect('main')

    print("\n====== POST DEBUG ======")
    print(request.POST)
    print("========================\n")

    fajl = request.FILES.get('fajl')

    # 🔥 KLJUČNA ZAŠTITA (OVO TI JE PUCALO)
    if not fajl:
        messages.error(request, "Niste izabrali fajl.")
        return redirect('main')

    # sigurni access (da ne pukne .name)
    fajl_name = getattr(fajl, "name", "unknown")
    fajl_type = getattr(fajl, "content_type", "unknown")
    fajl_size = getattr(fajl, "size", 0)

    print("IME:", fajl_name)
    print("TYPE:", fajl_type)
    print("SIZE:", fajl_size)

    naslov = request.POST.get('naslov', '')

    muzika_id = request.POST.get('spotify_id_pesme')
    muzika_naziv = request.POST.get('spotify_naziv_pesme')

    muzika_id = muzika_id.strip() if muzika_id else None
    muzika_naziv = muzika_naziv.strip() if muzika_naziv else None

    ukloni_original_zvuk = request.POST.get('ukloni_original_zvuk') == 'on'

    try:
        is_video = (
            fajl_type.startswith('video')
            or fajl_name.lower().endswith(('.mp4', '.mov', '.avi', '.mkv'))
        )

        if is_video:
            Video.objects.create(
                autor=request.user,
                fajl=fajl,
                naslov=naslov,
                deezer_id_pesme=muzika_id,
                deezer_naziv_pesme=muzika_naziv,
                ukloni_original_zvuk=ukloni_original_zvuk,
            )
        else:
            Slika.objects.create(
                autor=request.user,
                fajl=fajl,
                naslov=naslov,
                deezer_id_pesme=muzika_id,
                deezer_naziv_pesme=muzika_naziv,
            )

        messages.success(request, "Objava je uspešno dodata!")
        return redirect('profile', username=request.user.username)

    except Exception as e:
        print(f"\n❌ GREŠKA PRI ČUVANJU: {e}\n")
        messages.error(request, f"Greška: {str(e)}")
        return redirect('main')