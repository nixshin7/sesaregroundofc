from django.shortcuts import render, get_object_or_404, HttpResponse
from django.http import JsonResponse
from django.contrib.auth.decorators import login_required
from django.views.decorators.csrf import csrf_exempt
from django.contrib.contenttypes.models import ContentType

# Importujemo modele
from ..models import Slika, Video, Comment

@login_required
def add_comment(request, content_type, post_id):
    """Dodavanje novog komentara ili odgovora na komentar."""
    if request.method == "POST":
        text = request.POST.get("text")
        parent_id = request.POST.get("parent_id")
        
        if not text:
            return JsonResponse({"success": False, "error": "Empty text"})

        # Mapiranje tipa sadržaja na model
        if content_type in ["slika", "image"]:
            model = Slika
        elif content_type == "video":
            model = Video
        else:
            return JsonResponse({"success": False, "error": "Unknown type"})

        obj = get_object_or_404(model, id=post_id)

        # Logika za povezivanje roditeljskog komentara (replies)
        parent_obj = None
        if parent_id:
            try:
                parent_obj = Comment.objects.get(id=parent_id)
            except Comment.DoesNotExist:
                parent_obj = None

        # Kreiranje komentara pomoću ContentType (Generic Foreign Key)
        comment = Comment.objects.create(
            author=request.user,
            text=text,
            content_type=ContentType.objects.get_for_model(model),
            object_id=obj.id,
            parent=parent_obj
        )

        return JsonResponse({
            "success": True,
            "id": comment.id,
            "user": request.user.username,
            "text": comment.text,
            "user_pic": request.user.profile.profile_pic.url if request.user.profile.profile_pic else '/media/default_profile_image/default_profile_image.jpg',
            "is_owner": True,
            "date": comment.created_at.strftime("%d.%m.%Y %H:%M"),
            "parent_id": parent_id
        })

    return JsonResponse({"success": False})

@login_required
def get_comments(request, content_type, post_id):
    """Vraća listu komentara za određenu objavu."""
    if content_type in ["slika", "image"]:
        model = Slika
    elif content_type == "video":
        model = Video
    else:
        return HttpResponse(status=400)

    post = get_object_or_404(model, id=post_id)
    # Filtriramo samo glavne komentare (parent=None), replies se vuku u template-u
    komentari = post.komentari.filter(parent=None).order_by('-created_at')

    return render(request, 'nexus/post_section/includes/comments_list.html', {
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