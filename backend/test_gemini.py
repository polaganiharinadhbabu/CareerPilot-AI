import os
from pathlib import Path
from dotenv import load_dotenv
from google import genai
from google.genai import errors

load_dotenv(Path(__file__).resolve().parent / ".env")

client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY")
)

models = [
    "gemini-3.8-flash",
    "gemini-3.7-flash",
    "gemini-3.6-flash",
    "gemini-3.5-flash",
    "gemini-3.5-flash-lite"
]

for model in models:

    try:
        print(f"\nTesting: {model}")

        response = client.models.generate_content(
            model=model,
            contents="Explain Python in two simple lines."
        )

        print("Successfully connected!")
        print("Working model:", model)
        print("Response:", response.text)

        break

    except errors.APIError as e:

        if e.code in [503, 429, 404]:
            print(f"Model unavailable: {e.code}")
            print("Trying another model...")
        else:
            print("Error:", e)
            break

else:
    print("All selected models are currently unavailable.")