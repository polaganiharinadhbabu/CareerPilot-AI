from django.contrib import admin
from django.urls import path, include
from django.http import JsonResponse


def home(request):
    return JsonResponse({
        "project": "CareerPilot AI",
        "service": "Django Chatbot Backend",
        "status": "Running",
        "version": "1.0.0",
        "endpoints": {
            "register": "/api/register/",
            "login": "/api/login/",
            "profile": "/api/profile/",
            "chatbot": "/api/chat/",
            "admin": "/admin/"
        }
    })


urlpatterns = [
    path("", home),
    path("admin/", admin.site.urls),
    path("api/", include("accounts.urls")),
    path("api/", include("chatbot.urls")),
]