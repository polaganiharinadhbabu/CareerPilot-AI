from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import (
    chat,
    ConversationViewSet,
    message_detail,
    regenerate
)


router = DefaultRouter()

router.register(
    "chats",
    ConversationViewSet,
    basename="conversation"
)


urlpatterns = [

    path("chat/", chat),

    path("", include(router.urls)),

    path(
        "messages/<int:pk>/",
        message_detail
    ),

    path(
        "messages/<int:pk>/regenerate/",
        regenerate
    ),
]