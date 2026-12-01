from django.conf import settings
from google import genai
from google.genai import types


client = genai.Client(
    api_key=settings.GEMINI_API_KEY
)


def generate_reply(message, history=None):

    contents = []

    for item in history or []:

        role = (
            "model"
            if item.role == "assistant"
            else "user"
        )

        contents.append(
            types.Content(
                role=role,
                parts=[
                    types.Part.from_text(
                        text=item.content
                    )
                ]
            )
        )

    contents.append(
        types.Content(
            role="user",
            parts=[
                types.Part.from_text(text=message)
            ]
        )
    )

    response = client.models.generate_content(
        model=settings.GEMINI_MODEL,
        contents=contents,
        config=types.GenerateContentConfig(
            system_instruction=(
                "You are CareerPilot AI, a helpful "
                "assistant. Provide clear and accurate "
                "answers. Help users with programming, "
                "careers, resumes and interviews."
            )
        )
    )

    if not response.text:
        raise ValueError("AI returned an empty response")

    return response.text