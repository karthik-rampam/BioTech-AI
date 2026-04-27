import os
import time
import google.generativeai as genai
from typing import List, Generator, Any

# Recommended fallback models for Gemini API (Free Tier)
# Verified fallback models available for this API Key
FALLBACK_MODELS = [
    "gemini-2.5-pro",
    "gemini-2.5-flash",
    "gemini-2.5-flash-lite",
    "gemini-2.0-flash",
    "gemini-2.0-flash-lite",
    "gemini-flash-latest",
    "gemini-pro-latest",
    "gemma-3-27b-it",
    "gemma-3-12b-it",
    "gemma-3-4b-it",
    "gemma-3-1b-it"
]

def safe_generate_content(
    prompt: str,
    api_key: str,
    system_instruction: str = None,
    stream: bool = False,
    **kwargs
) -> Any:
    """
    Attempts to generate content using a list of fallback models.
    """
    last_error = None
    
    for model_name in FALLBACK_MODELS:
        try:
            print(f"🔄 Attempting with model: {model_name}")
            genai.configure(api_key=api_key)
            model = genai.GenerativeModel(
                model_name=model_name,
                system_instruction=system_instruction
            )
            
            response = model.generate_content(prompt, stream=stream, **kwargs)
            
            # If streaming, we return the generator immediately
            if stream:
                return response
            
            # Otherwise, check if response is valid
            if response and response.text:
                print(f"✅ Success with model: {model_name}")
                return response
                
        except Exception as e:
            error_msg = str(e).lower()
            last_error = e
            print(f"⚠️ Model {model_name} failed: {e}")
            
            # If it's a quota, rate limit, or "not found" error, try the next model
            if any(x in error_msg for x in ["quota", "429", "rate_limit", "not found", "404"]):
                continue
            else:
                # If it's a structural error (e.g. invalid prompt), don't bother retrying
                raise e
                
    # If all models fail
    raise last_error
