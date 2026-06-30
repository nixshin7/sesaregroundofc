from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from . import views
from .views.search_spotify import search_spotify_view, get_track_preview_view


urlpatterns = [
    # ==========================================================
    # ADMIN PANEL (Django default)
    # ==========================================================
    path('admin/', admin.site.urls),


    # ==========================================================
    # 1. OSNOVNI VIEWS
    # ==========================================================
    path('', views.home_view, name='home'),
    path('glavna-stranica/', views.main_view, name='main'),


    # ==========================================================
    # 2. AUTENTIFIKACIJA
    # ==========================================================
    path('registracija/', views.access_view, name='access'),
    path('prijava/', views.login_view, name='login'),
    path('odjava/', views.logout_view, name='logout'),


    # ==========================================================
    # 3. PROFILI KORISNIKA
    # ==========================================================
    path('profil/izmeni/', views.edit_profile_view, name='edit_profile'),
    path('profil/podesavanja/', views.settings_view, name='settings'),
    path('profil/obrisi/', views.delete_account_view, name='delete_account'),
    path('profil-korisnika/<str:username>/', views.profile_view, name='profile'),


    # ==========================================================
    # 4. POSTOVI (SLIKE/VIDEO)
    # ==========================================================
    path('add-post/', views.add_post_view, name='add_image'),
    path('delete-post/<int:post_id>/', views.delete_post_view, name='delete_post'),
    path('all-posts/', views.all_posts_view, name='all_posts'),

    # Ajax check novih postova
    path('check-new-posts/', views.check_new_posts, name='check_new_posts'),


    #Ajax check live osvezavanje brojeva(lajkovi i komentari)
    path('update-stats/', views.update_post_stats, name='update_stats'),


    # ==========================================================
    # 5. KOMENTARI
    # ==========================================================
    path('comments/add/<str:content_type>/<int:post_id>/', views.add_comment, name='add_comment'),
    path('comments/get/<str:content_type>/<int:post_id>/', views.get_comments, name='get_comments'),
    path('delete-comment/<int:comment_id>/', views.delete_comment, name='delete_comment'),



    # ==========================================================
    # 6. ADMIN PANEL ACTIONS (REQUESTS)
    # ==========================================================
    path('admin-panel/', views.access_requests_view, name='access_requests'),
    path('approve/<int:user_id>/', views.approve_user_view, name='approve_user'),
    path('reject/<int:user_id>/', views.reject_user_view, name='reject_user'),
    path('toggle-admin/<int:user_id>/', views.toggle_admin_view, name='toggle_admin'),


    # ==========================================================
    # 7. AJAX INTERAKCIJE (LIKE & SAVE)
    # ==========================================================
    path('like/<str:content_type>/<int:post_id>/', views.toggle_like, name='toggle_like'),
    path('save/<str:content_type>/<int:post_id>/', views.toggle_save, name='toggle_save'),
    path('view/<str:content_type>/<int:post_id>/', views.register_view, name='register_view'),
    path('viewers/<str:content_type>/<int:post_id>/', views.get_viewers, name='get_viewers'),
    path('search-spotify/', views.search_spotify_view, name='search_spotify'),
    path('get-track-preview/<str:track_id>/', get_track_preview_view, name='get_track_preview'),


    # ==========================================================
    # 8. OBAVEŠTENJA (NOTIFICATIONS) - NOVO!
    # ==========================================================
    path('notifications/read/', views.notifications.mark_as_read, name='mark_notifications_read'),
    path('notifications/clear/', views.notifications.clear_notifications, name='clear_notifications'),


    # ==========================================================
    # 9. DJANGO BROWSER RELOAD (DEV ONLY)
    # ==========================================================
    path("__reload__/", include("django_browser_reload.urls")),
]


# ==========================================================
# MEDIA SETUP ZA DEVELOPMENT
# ==========================================================
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)