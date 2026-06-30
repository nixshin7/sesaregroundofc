import os
import shutil
from django.db import models
from django.contrib.auth.models import User
from django.db.models.signals import post_save, post_delete, pre_save, m2m_changed
from django.dispatch import receiver
from django.conf import settings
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


class Comment(models.Model):
    author = models.ForeignKey(User, on_delete=models.CASCADE)
    text = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    
    # DODAJ OVO POLJE:
    parent = models.ForeignKey('self', on_delete=models.CASCADE, null=True, blank=True, related_name='replies')

    content_type = models.ForeignKey(ContentType, on_delete=models.CASCADE)
    object_id = models.PositiveIntegerField()
    content_object = GenericForeignKey('content_type', 'object_id')

    class Meta:
        verbose_name_plural = "Comments"

    def __str__(self):
        return f"Comment by @{self.author.username}"



# ==========================================================
# 3. MODEL ZA SLIKE
# ==========================================================
class Slika(models.Model):
    autor = models.ForeignKey(User, on_delete=models.CASCADE)
    naslov = models.CharField(max_length=100, blank=True, null=True)
    fajl = models.ImageField(upload_to=user_slika_path)
    datum_objave = models.DateTimeField(auto_now_add=True)

    likes = models.ManyToManyField(User, related_name='slika_likes', blank=True)
    saves = models.ManyToManyField(User, related_name='slika_saves', blank=True)

    komentari = GenericRelation(Comment)

    @property
    def tip(self):
        return "slika"

    def __str__(self):
        return f"Slika {self.id} od {self.autor.username}"


# ==========================================================
# 4. MODEL ZA VIDEO
# ==========================================================
class Video(models.Model):
    autor = models.ForeignKey(User, on_delete=models.CASCADE)
    naslov = models.CharField(max_length=100, blank=True, null=True)
    fajl = models.FileField(upload_to=user_video_path)
    datum_objave = models.DateTimeField(auto_now_add=True)

    likes = models.ManyToManyField(User, related_name='video_likes', blank=True)
    saves = models.ManyToManyField(User, related_name='video_saves', blank=True)

    komentari = GenericRelation(Comment)

    @property
    def tip(self):
        return "video"

    def __str__(self):
        return f"Video {self.id} od {self.autor.username}"


# ==========================================================
# 5. SIGNALI ZA AUTOMATIZACIJU
# ==========================================================
@receiver(post_save, sender=User)
def create_or_save_user_profile(sender, instance, created, **kwargs):
    """
    Automatski kreira profil kada se napravi novi User.
    """
    if created:
        Profile.objects.get_or_create(user=instance)
    instance.profile.save()


@receiver(post_delete, sender=Slika)
@receiver(post_delete, sender=Video)
@receiver(post_delete, sender=Profile)
def auto_delete_file_on_delete(sender, instance, **kwargs):
    """
    Briše fajl ili ceo folder kada se obriše Slika, Video ili Profil.
    """
    # Brisanje konkretnog fajla
    if hasattr(instance, 'fajl') and instance.fajl:
        if os.path.isfile(instance.fajl.path):
            os.remove(instance.fajl.path)

    # Ako se briše ceo profil, brišemo sve njegove foldere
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
    """
    Briše stare fajlove (profilna slika, banner) kada se zamene novim.
    """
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




# ==========================================================
# 6. MODEL ZA OBAVEŠTENJA (NOTIFICATIONS)
# ==========================================================
class Notification(models.Model):
    NOTIFICATION_TYPES = (
        ('sistem', 'Sistem'),
        ('lajk', 'Lajk'),
        ('komentar', 'Komentar'),
        ('zahtev', 'Zahtev za pristup'), # Dodato za nove korisnike
    )

    primilac = models.ForeignKey(User, on_delete=models.CASCADE, related_name='notifications')
    posiljalac = models.ForeignKey(User, on_delete=models.CASCADE, related_name='sent_notifications', null=True, blank=True)
    tip = models.CharField(max_length=20, choices=NOTIFICATION_TYPES)
    tekst = models.TextField()
    procitano = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    content_type = models.ForeignKey(ContentType, on_delete=models.CASCADE, null=True, blank=True)
    object_id = models.PositiveIntegerField(null=True, blank=True)
    content_object = GenericForeignKey('content_type', 'object_id')

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Notifikacija za {self.primilac.username} - {self.tip}"


# ==========================================================
# 7. SIGNALI ZA NOTIFIKACIJE (Lajkovi i Komentari)
# ==========================================================

@receiver(m2m_changed, sender=Slika.likes.through)
@receiver(m2m_changed, sender=Video.likes.through)
def notify_like(sender, instance, action, pk_set, **kwargs):
    if action == "post_add":
        for pk in pk_set:
            user_who_liked = User.objects.get(pk=pk)
            if user_who_liked != instance.autor:
                Notification.objects.create(
                    primilac=instance.autor,
                    posiljalac=user_who_liked,
                    tip='lajk',
                    tekst=f"@{user_who_liked.username} je lajkovao tvoju objavu.",
                    content_object=instance
                )

@receiver(post_save, sender=Comment)
def notify_comment(sender, instance, created, **kwargs):
    if created:
        korisnik_koji_pise = instance.author 
        objava = instance.content_object
        
        if objava and hasattr(objava, 'autor'):
            autor_objave = objava.autor

            if korisnik_koji_pise != autor_objave:
                Notification.objects.create(
                    primilac=autor_objave,
                    posiljalac=korisnik_koji_pise,
                    tip='komentar',
                    tekst=f"@{korisnik_koji_pise.username} je komentarisao: {instance.text[:40]}...",
                    content_object=objava
                )

# ==========================================================
# 8. SIGNAL ZA ZAHTEVE ZA PRISTUP (ADMIN NOTIFIKACIJE)
# ==========================================================
@receiver(post_save, sender=User)
def notify_admin_of_new_request(sender, instance, created, **kwargs):
    """
    Kada se novi korisnik registruje i is_active je False, 
    svi admini dobijaju notifikaciju o zahtevu.
    """
    if created and not instance.is_active:
        # Pronalazimo sve administratore
        admins = User.objects.filter(is_staff=True)
        for admin in admins:
            Notification.objects.create(
                primilac=admin,          # Tvoj model koristi 'primilac' sa 'i'
                posiljalac=instance,     # Korisnik koji se registrovao
                tip='zahtev',            # Tip koji smo dodali u NOTIFICATION_TYPES
                tekst="traži pristup grupi." # Čist tekst, HTML će dodati ostalo
            )