# nexus/views/search_spotify.py
from django.http import JsonResponse
from .music_spotify_service import search_tracks, get_track_by_id

def search_spotify_view(request): # <--- Ime funkcije mora da se poklapa sa urls.py
    query = request.GET.get('q', '')
    if not query:
        return JsonResponse({'results': []})
    
    results = search_tracks(query)
    return JsonResponse({'results': results})


def get_track_preview_view(request, track_id):
    track_data = get_track_by_id(track_id)
    if track_data and 'preview' in track_data:
        return JsonResponse({'preview': track_data['preview']})
    return JsonResponse({'preview': None}, status=404)