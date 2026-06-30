import requests

def search_tracks(query):
    url = f"https://api.deezer.com/search?q={query}&limit=5"
    
    try:
        response = requests.get(url)
        data = response.json()
        
        tracks = []
        if 'data' in data:
            for item in data['data']:
                tracks.append({
                    'id': str(item['id']),
                    'name': f"{item['artist']['name']} - {item['title']}",
                    'image': item['album']['cover_medium'],
                    'preview': item.get('preview')   # 🔥 OVO JE KLJUČ
                })
        return tracks
    except Exception as e:
        print(f"DEBUG: Greška sa Deezer API-jem: {e}")
        return []
    

# DODAJ OVO:
def get_track_by_id(track_id):
    url = f"https://api.deezer.com/track/{track_id}"
    try:
        response = requests.get(url, timeout=5)
        data = response.json()
        return data  # Vraćamo ceo objekat, pa u view-u uzmemo 'preview'
    except Exception as e:
        print(f"DEBUG: Greška sa Deezer API-jem: {e}")
        return None