
from django.shortcuts import get_object_or_404
from django.db import transaction
from django.conf import settings

from rest_framework import viewsets
from rest_framework.decorators import api_view, action
from rest_framework.response import Response

from google.genai import errors

from .models import Conversation, Message

from .serializers import (
    ConversationSerializer,
    ConversationDetailSerializer,
    MessageSerializer,
    ChatInputSerializer
)

from .services import generate_reply


# Common Gemini error handler
def handle_ai_error(error):

    print(
        f"Gemini Error Type: {type(error).__name__}",
        flush=True
    )

    print(
        f"Gemini Error Code: {getattr(error, 'code', 'N/A')}",
        flush=True
    )

    print(
        f"Gemini Error Status: {getattr(error, 'status', 'N/A')}",
        flush=True
    )

    print(
        f"Gemini Model: {settings.GEMINI_MODEL}",
        flush=True
    )

    print(
        f"API Key Configured: {bool(settings.GEMINI_API_KEY)}",
        flush=True
    )

    return Response({
        "error": "AI service temporarily unavailable"
    }, status=503)


# Basic chatbot API
@api_view(["POST"])
def chat(request):

    serializer = ChatInputSerializer(
        data=request.data
    )

    serializer.is_valid(raise_exception=True)

    message = serializer.validated_data["message"]

    try:

        reply = generate_reply(message)

        return Response({
            "message": message,
            "reply": reply
        })

    except (errors.APIError, ValueError) as e:

        return handle_ai_error(e)


# Conversation CRUD
class ConversationViewSet(viewsets.ModelViewSet):

    def get_queryset(self):

        return Conversation.objects.filter(
            user=self.request.user
        ).order_by("-updated_at")


    def get_serializer_class(self):

        if self.action == "retrieve":

            return ConversationDetailSerializer

        return ConversationSerializer


    def perform_create(self, serializer):

        serializer.save(user=self.request.user)


    # Send and save message
    @action(
        detail=True,
        methods=["post"],
        url_path="messages"
    )
    def send_message(self, request, pk=None):

        conversation = self.get_object()

        serializer = ChatInputSerializer(
            data=request.data
        )

        serializer.is_valid(raise_exception=True)

        message = serializer.validated_data["message"]

        history = list(
            conversation.messages.all()
        )[-20:]

        try:

            reply = generate_reply(message, history)

        except (errors.APIError, ValueError) as e:

            return handle_ai_error(e)

        with transaction.atomic():

            user_message = Message.objects.create(
                conversation=conversation,
                role="user",
                content=message
            )

            ai_message = Message.objects.create(
                conversation=conversation,
                role="assistant",
                content=reply
            )

            if conversation.title == "New Chat":

                conversation.title = message[:60]

            conversation.save()

        return Response({

            "user_message":
                MessageSerializer(user_message).data,

            "assistant_message":
                MessageSerializer(ai_message).data

        }, status=201)


# Edit or delete a message
@api_view(["PATCH", "DELETE"])
def message_detail(request, pk):

    message = get_object_or_404(
        Message,
        id=pk,
        conversation__user=request.user
    )

    conversation = message.conversation

    if request.method == "DELETE":

        with transaction.atomic():

            conversation.messages.filter(
                id__gte=message.id
            ).delete()

            conversation.save()

        return Response(status=204)


    if message.role != "user":

        return Response({
            "error": "Only user messages can be edited"
        }, status=400)


    serializer = ChatInputSerializer(
        data=request.data
    )

    serializer.is_valid(raise_exception=True)

    new_content = serializer.validated_data["message"]

    history = list(
        conversation.messages.filter(
            id__lt=message.id
        )
    )[-20:]

    try:

        reply = generate_reply(
            new_content,
            history
        )

    except (errors.APIError, ValueError) as e:

        return handle_ai_error(e)


    with transaction.atomic():

        message.content = new_content

        message.save()

        conversation.messages.filter(
            id__gt=message.id
        ).delete()

        ai_message = Message.objects.create(
            conversation=conversation,
            role="assistant",
            content=reply
        )

        conversation.save()


    return Response({

        "user_message":
            MessageSerializer(message).data,

        "assistant_message":
            MessageSerializer(ai_message).data

    })


# Regenerate AI response
@api_view(["POST"])
def regenerate(request, pk):

    message = get_object_or_404(
        Message,
        id=pk,
        conversation__user=request.user,
        role="assistant"
    )

    conversation = message.conversation

    user_message = conversation.messages.filter(
        id__lt=message.id,
        role="user"
    ).order_by("-id").first()

    if not user_message:

        return Response({
            "error": "User message not found"
        }, status=400)

    history = list(
        conversation.messages.filter(
            id__lt=user_message.id
        )
    )[-20:]

    try:

        reply = generate_reply(
            user_message.content,
            history
        )

    except (errors.APIError, ValueError) as e:

        return handle_ai_error(e)

    with transaction.atomic():

        message.content = reply

        message.save()

        conversation.messages.filter(
            id__gt=message.id
        ).delete()

        conversation.save()

    return Response(
        MessageSerializer(message).data
    )
