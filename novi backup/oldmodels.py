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