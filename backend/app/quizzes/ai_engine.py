import os
import json
import google.generativeai as genai
from pathlib import Path
from dotenv import load_dotenv
from app.core.llm_utils import safe_generate_content

# Load environment variables
BASE_DIR = Path(__file__).resolve().parents[2]
load_dotenv(BASE_DIR / ".env", override=True)

# Strict usage: Quiz engine must use QUIZ_AI_API_KEY
API_KEY = os.getenv("QUIZ_AI_API_KEY")

if not API_KEY:
    raise RuntimeError("QUIZ_AI_API_KEY not found in .env. Please add it specifically for the quiz generation feature.")

# --------------------------------------------------
# AI Quiz Engine Logic
# --------------------------------------------------
# Note: We configure genai inside each function to allow 
# multiple API keys in the same process without conflicts.

def generate_ai_quiz_batch(module_id: str, class_level: int, module_title: str, count: int = 10):
    prompt = f"""
    You are an expert Biotechnology teacher for Indian students (Class {class_level}).
    Generate a quiz with {count} high-quality Multiple Choice Questions (MCQs) for the module: "{module_title}".
    
    Rules:
    1. Each question should be challenging and conceptually sound.
    2. Provide 4 unique options (A, B, C, D) for each.
    3. Clearly indicate the correct answer for each.
    4. Provide a brief conceptual explanation for each.
    5. Return the response in STRICT JSON format as a list of question objects.

    JSON Format Example:
    [
        {{
            "question": "What is the primary goal of bioremediation?",
            "options": {{
                "A": "To increase pollution",
                "B": "To use biological systems to remove pollutants",
                "C": "To create new species",
                "D": "To study cell organelles"
            }},
            "correct": "B",
            "explanation": "Bioremediation is an environmental biotechnology that uses microorganisms, fungi, green plants or their enzymes to return the natural environment altered by contaminants to its original condition."
        }},
        ... (repeat for {count} questions)
    ]
    """
    
    try:
        response = safe_generate_content(
            prompt=prompt,
            api_key=API_KEY
        )
        text = response.text.strip()
        if text.startswith("```json"):
            text = text[7:-3].strip()
        elif text.startswith("```"):
            text = text[3:-3].strip()
            
        questions = json.loads(text)
        if isinstance(questions, list):
            return questions
        return {"error": "Invalid format returned from AI"}
    except Exception as e:
        error_msg = str(e)
        user_message = "Failed to generate quiz batch. Please try again."
        
        if "429" in error_msg or "RATE_LIMIT_EXCEEDED" in error_msg:
            user_message = "AI Rate limit reached. Please wait a minute before trying again."
        elif "quota" in error_msg.lower():
            user_message = "AI Quota exceeded. Please check your Gemini API billing or usage limits."

        print(f"Error generating AI quiz batch: {e}")
        return {
            "error": user_message,
            "details": error_msg
        }

def generate_ai_question(module_id: str, class_level: int, module_title: str):
    prompt = f"""
    You are an expert Biotechnology teacher for Indian students (Class {class_level}).
    Generate a high-quality Multiple Choice Question (MCQ) for the module: "{module_title}".
    
    Rules:
    1. The question should be challenging and conceptually sound.
    2. Provide 4 options (A, B, C, D).
    3. Clearly indicate the correct answer.
    4. Provide a brief conceptual explanation.
    5. Return the response in STICT JSON format.

    JSON Format Example:
    {{
        "question": "What is the primary goal of bioremediation?",
        "options": {{
            "A": "To increase pollution",
            "B": "To use biological systems to remove pollutants",
            "C": "To create new species",
            "D": "To study cell organelles"
        }},
        "correct": "B",
        "explanation": "Bioremediation is an environmental biotechnology that uses microorganisms, fungi, green plants or their enzymes to return the natural environment altered by contaminants to its original condition."
    }}
    """
    
    try:
        response = safe_generate_content(
            prompt=prompt,
            api_key=API_KEY
        )
        # Clean response text if it contains markdown code blocks
        text = response.text.strip()
        if text.startswith("```json"):
            text = text[7:-3].strip()
        elif text.startswith("```"):
            text = text[3:-3].strip()
            
        return json.loads(text)
    except Exception as e:
        error_msg = str(e)
        user_message = "Failed to generate question. Please try again."
        
        if "429" in error_msg or "RATE_LIMIT_EXCEEDED" in error_msg:
            user_message = "AI Rate limit reached. Please wait a minute before trying again."
        elif "quota" in error_msg.lower():
            user_message = "AI Quota exceeded. Please check your Gemini API billing or usage limits."

        print(f"Error generating AI question: {e}")
        return {
            "error": user_message,
            "details": error_msg
        }

def explain_ai_answer(question: str, selected_option: str, correct_option: str, options: dict):
    selected_text = options.get(selected_option, "Unknown")
    correct_text = options.get(correct_option, "Unknown")
    
    prompt = f"""
    You are an expert Biotechnology teacher.
    A student answered a question: "{question}"
    The options were: {json.dumps(options)}
    The student selected: "{selected_option}: {selected_text}"
    The correct answer is: "{correct_option}: {correct_text}"

    Provide a short, encouraging, and clear explanation of why the correct answer is right and why the student's answer was right or wrong.
    Focus on the biological concept. Use simple language for Class 9-12 students.
    """
    
    try:
        response = safe_generate_content(
            prompt=prompt,
            api_key=API_KEY
        )
        return response.text.strip()
    except Exception as e:
        error_msg = str(e)
        print(f"Error explaining AI answer: {e}")
        
        if "429" in error_msg or "RATE_LIMIT_EXCEEDED" in error_msg:
            return f"The AI is a bit busy right now (Rate Limit Reached). The correct answer is {correct_option}: {correct_text}. Please try again in a minute for a full explanation!"
        
        return f"Sorry, I couldn't generate an explanation right now. The correct answer is {correct_option}: {correct_text}."
