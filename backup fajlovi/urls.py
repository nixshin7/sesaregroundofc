from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from . import views

urlpatterns = [
    # ==========================================================
    # ADMIN PANEL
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
    path('add-post/', views.add_image, name='add_image'),
    path('delete-post/<int:post_id>/', views.delete_post_view, name='delete_post'),
    path('all-posts/', views.all_posts_view, name='all_posts'),


    path('check-new-posts/', views.check_new_posts, name='check_new_posts'),
    path('delete-comment/<int:comment_id>/', views.delete_comment, name='delete_comment'),

    # ==========================================================
    # 5. ADMIN PANEL ACTIONS (REQUESTS)
    # ==========================================================
    path('admin-panel/', views.access_requests_view, name='access_requests'),
    path('approve/<int:user_id>/', views.approve_user_view, name='approve_user'),
    path('reject/<int:user_id>/', views.reject_user_view, name='reject_user'),
    path('toggle-admin/<int:user_id>/', views.toggle_admin_view, name='toggle_admin'),

    # ==========================================================
    # 6. AJAX INTERAKCIJE (LIKE, SAVE, KOMENTARI)
    # ==========================================================
    # Putanje koje omogućavaju rad bez osvežavanja stranice
    path('like/<str:content_type>/<int:post_id>/', views.toggle_like, name='toggle_like'),
    path('save/<str:content_type>/<int:post_id>/', views.toggle_save, name='toggle_save'),
    path('comment/add/<str:content_type>/<int:post_id>/', views.add_comment, name='add_comment'),
    path('comments/get/<str:content_type>/<int:post_id>/', views.get_comments, name='get_comments'),


    path("__reload__/", include("django_browser_reload.urls")),
]

# Media setup za development
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)