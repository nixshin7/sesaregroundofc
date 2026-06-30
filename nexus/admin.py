from django.contrib import admin
from .models import Profile, Slika, Video, Comment, Notification

admin.site.register(Profile)
admin.site.register(Slika)
admin.site.register(Video)
admin.site.register(Comment)
admin.site.register(Notification)