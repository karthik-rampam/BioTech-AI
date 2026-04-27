import os
import google.generativeai as genai
from dotenv import load_dotenv
from pathlib import Path

# Load env
BASE_DIR = Path(__file__).resolve().parents[0]
load_dotenv(BASE_DIR / ".env", override=True)

api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    print("❌ No GEMINI_API_KEY found in .env")
else:
    print(f"🔑 Using API Key: {api_key[:10]}...")
    try:
        genai.configure(api_key=api_key)
        print("🔍 Listing available models...")
        available_models = []
        for m in genai.list_models():
            if 'generateContent' in m.supported_generation_methods:
                available_models.append(m.name)
                print(f"✅ {m.name}")
        
        if not available_models:
            print("⚠️ No models found with 'generateContent' support.")
        else:
            print("\nSuggesting these for FALLBACK_MODELS:")
            for m in available_models:
                # Remove 'models/' prefix for the list
                name = m.replace('models/', '')
                print(f'"{name}",')
                
    except Exception as e:
        print(f"❌ Error listing models: {e}")
