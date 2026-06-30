import os
import shutil  # Potrebno za brisanje celih direktorijuma
from django.db import models
from django.contrib.auth.models import User
from django.db.models.signals import post_save, post_delete, pre_save
from django.dispatch import receiver
from django.conf import settings
# Novo za polimorfne komentare (povezivanje sa Slika i Video)
from django.contrib.contenttypes.fields import GenericForeignKey, GenericRelation
from django.contrib.contenttypes.models import ContentType

# ==========================================================
# 0. FUNKCIJE ZA DINAMIČKE PUTANJE
# ==========================================================

def user_profile_image_path(instance, filename):
    return f'profile_image/{instance.user.username}/profile_image/{filename}'

def user_banner_image_path(instance, filename):
    return f'profile_background_image/{instance.user.username}/profile_background_image/{filename}'

def user_slika_path(instance, filename):
    return f'slike_arhiva/{instance.autor.username}/{filename}'

def user_video_path(instance, filename):
    return f'video_arhiva/{instance.autor.username}/{filename}'


# ==========================================================
# 1. MODEL PROFILA
# ==========================================================
class Profile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    bio = models.CharField(max_length=255, default="Opis Profila")
    
    profile_pic = models.ImageField(
        upload_to=user_profile_image_path, 
        default='default_profile_image/default_profile_image.jpg'
    )
    banner = models.ImageField(
        upload_to=user_banner_image_path, 
        default='default_background_image/default_background_image.jpg'
    )

    def __str__(self):
        return f'{self.user.username} Profile'

# ==========================================================
# 2. MODEL ZA KOMENTARE
# ==========================================================
class Komentar(models.Model):
    autor = models.ForeignKey(User, on_delete=models.CASCADE)
    tekst = models.TextField()
    datum_objave = models.DateTimeField(auto_now_add=True)
    
    # Generic Foreign Key sistem
    content_type = models.ForeignKey(ContentType, on_delete=models.CASCADE)
    object_id = models.PositiveIntegerField()
    content_object = GenericForeignKey('content_type', 'object_id')

    class Meta:
        verbose_name_plural = "Komentari"

    def __str__(self):
        return f"Komentar @{self.autor.username} na {self.content_object}"


class Slika(models.Model):
    autor = models.ForeignKey(User, on_delete=models.CASCADE)
    naslov = models.CharField(max_length=100, blank=True, null=True)
    fajl = models.ImageField(upload_to=user_slika_path)
    datum_objave = models.DateTimeField(auto_now_add=True)
    likes = models.ManyToManyField(User, related_name='slika_likes', blank=True)
    saves = models.ManyToManyField(User, related_name='slika_saves', blank=True)
    komentari = GenericRelation(Komentar)

    @property
    def tip(self):
        return "slika"


class Video(models.Model):
    autor = models.ForeignKey(User, on_delete=models.CASCADE)
    naslov = models.CharField(max_length=100, blank=True, null=True)
    fajl = models.FileField(upload_to=user_video_path)
    datum_objave = models.DateTimeField(auto_now_add=True)
    likes = models.ManyToManyField(User, related_name='video_likes', blank=True)
    saves = models.ManyToManyField(User, related_name='video_saves', blank=True)
    komentari = GenericRelation(Komentar)

    @property
    def tip(self):
        return "video"



# ==========================================================
# 5. SIGNALI ZA AUTOMATIZACIJU
# ==========================================================

@receiver(post_save, sender=User)
def create_or_save_user_profile(sender, instance, created, **kwargs):
    if created:
        Profile.objects.get_or_create(user=instance)
    instance.profile.save()

@receiver(post_delete, sender=Slika)
@receiver(post_delete, sender=Video)
@receiver(post_delete, sender=Profile)
def auto_delete_file_on_delete(sender, instance, **kwargs):
    # Brisanje konkretnog fajla
    if hasattr(instance, 'fajl') and instance.fajl:
        if os.path.isfile(instance.fajl.path):
            os.remove(instance.fajl.path)
    
    # Ako se briše ceo profil, brišemo sve njegove foldere (tvoja logika)
    if isinstance(instance, Profile):
        username = instance.user.username
        media_path = settings.MEDIA_ROOT
        folders_to_clean = [
            os.path.join(media_path, 'profile_image', username),
            os.path.join(media_path, 'profile_background_image', username),
            os.path.join(media_path, 'slike_arhiva', username),
            os.path.join(media_path, 'video_arhiva', username),
        ]
        for folder in folders_to_clean:
            if os.path.exists(folder):
                shutil.rmtree(folder)

@receiver(pre_save, sender=Profile)
def auto_delete_old_profile_files_on_change(sender, instance, **kwargs):
    if not instance.pk:
        return False
    try:
        old_profile = Profile.objects.get(pk=instance.pk)
    except Profile.DoesNotExist:
        return False

    # Brisanje stare profilne slike ako je promenjena
    if old_profile.profile_pic != instance.profile_pic:
        if 'default_profile_image' not in old_profile.profile_pic.name:
            if os.path.isfile(old_profile.profile_pic.path):
                os.remove(old_profile.profile_pic.path)

    # Brisanje starog bannera ako je promenjen
    if old_profile.banner != instance.banner:
        if 'default_background_image' not in old_profile.banner.name:
            if os.path.isfile(old_profile.banner.path):
                os.remove(old_profile.banner.path)