import os
from pathlib import Path
from dotenv import load_dotenv
import google.generativeai as genai
from .prompts import STUDENT_SYSTEM_PROMPT
from app.rag.retriever import retrieve_ncert_context
from app.core.llm_utils import safe_generate_content

# --------------------------------------------------
# Load environment variables
# --------------------------------------------------
BASE_DIR = Path(__file__).resolve().parents[2]
load_dotenv(BASE_DIR / ".env", override=True)

API_KEY = os.getenv("GEMINI_API_KEY")
if not API_KEY:
    raise RuntimeError("GEMINI_API_KEY not found in .env")

# --------------------------------------------------
# Configure Gemini
# --------------------------------------------------
# Removed global genai configuration to support multiple keys in the same process

# --------------------------------------------------
# Exam Mode Rules
# --------------------------------------------------
EXAM_MODE_RULES = {
    "normal": """
Explain the concept clearly for understanding.
Use simple and student-friendly language.
""",
    "short": """
Answer briefly in 3–5 bullet points.
Keep the answer within 80–120 words.
Suitable for 2–3 mark questions.
""",
    "long": """
Write a detailed, well-structured answer.
Use headings and sub-points.
Include important keywords.
Suitable for 5–8 mark board/NEET questions.
Add an exam tip at the end.
"""
}

# --------------------------------------------------
# LLM Function
# --------------------------------------------------
def ask_llm(
    question: str,
    student_class: int,
    exam_mode: str = "normal",
    use_rag: bool = False
) -> str:

    try:
        # Retrieve NCERT context if RAG is enabled
        context = ""
        if use_rag:
            try:
                context = retrieve_ncert_context(
                    question,
                    student_class=student_class
                )
                print(f"✅ RAG retrieved {len(context)} characters of context")
            except Exception as rag_error:
                print(f"❌ RAG ERROR: {rag_error}")
                return f"RAG Error: {str(rag_error)}. Please check if the vector database is built."
        
        mode_instruction = EXAM_MODE_RULES.get(
            exam_mode.lower(),
            EXAM_MODE_RULES["normal"]
        )

        # Prepare specific instruction based on RAG usage
        if use_rag:
            if context and context.strip():
                rag_instruction = """
STRICT RULES:
- Use ONLY the provided NCERT context to answer.
- If the answer is not in the context, say "I couldn't find specific information about this in the provided NCERT PDFs, but based on general NCERT knowledge..." and then provide a general answer.
- Follow NCERT terminology.
"""
            else:
                rag_instruction = """
NOTE: No specific context was found in the NCERT PDFs for this query. 
Please answer using your general expertise in Biotechnology/Biology, following the NCERT syllabus pattern for this class.
Mention that this is a general NCERT-based explanation.
"""
        else:
            rag_instruction = """
Answer based on the NCERT syllabus for the specified class. 
Use your general expertise in Biotechnology and Biology.
Provide a clear, pedagogical explanation.
"""

        prompt = f"""
You are an expert Biology teacher for Indian school students.

Student Class: {student_class}
Exam Mode: {exam_mode.upper()}

{rag_instruction}

NCERT CONTEXT (if available):
{context if context else "None provided."}

EXAM INSTRUCTIONS:
{mode_instruction}

Question:
{question}
"""

        response = safe_generate_content(
            prompt=prompt,
            api_key=API_KEY,
            system_instruction=STUDENT_SYSTEM_PROMPT
        )
        return response.text

    except Exception as e:
        print("❌ GEMINI ERROR:", e)
        import traceback
        traceback.print_exc()
        return f"Error: {str(e)}. Please try again."

def ask_llm_stream(
    question: str,
    student_class: int,
    exam_mode: str = "normal",
    use_rag: bool = False
):
    try:
        context = ""
        if use_rag:
            try:
                context = retrieve_ncert_context(question, student_class=student_class)
            except Exception as rag_error:
                yield f"RAG Error: {str(rag_error)}"
                return

        mode_instruction = EXAM_MODE_RULES.get(exam_mode.lower(), EXAM_MODE_RULES["normal"])
        
        if use_rag:
            if context and context.strip():
                rag_instruction = "STRICT RULES: Use ONLY the provided NCERT context."
            else:
                rag_instruction = "Answer based on general NCERT knowledge."
        else:
            rag_instruction = "Answer based on the NCERT syllabus."

        prompt = f"Classes: {student_class}\nMode: {exam_mode}\nContext: {context}\nInstructions: {mode_instruction}\n{rag_instruction}\nQuestion: {question}"

        responses = safe_generate_content(
            prompt=prompt,
            api_key=API_KEY,
            system_instruction=STUDENT_SYSTEM_PROMPT,
            stream=True
        )
        
        for response in responses:
            yield response.text

    except Exception as e:
        yield f"Error: {str(e)}"
