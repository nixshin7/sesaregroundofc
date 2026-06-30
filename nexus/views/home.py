from django.shortcuts import render

def home_view(request):
    """Prikaz početne stranice."""
    return render(request, 'nexus/home.html')