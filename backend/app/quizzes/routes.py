from fastapi import APIRouter
from pydantic import BaseModel
from .engine import generate_quiz_code
from .ai_engine import generate_ai_question, explain_ai_answer, generate_ai_quiz_batch

router = APIRouter(prefix="/quizzes", tags=["Quizzes"])

QUIZZES = {}

class QuizCreate(BaseModel):
    content: str

class AIGenerateRequest(BaseModel):
    module_id: str
    class_level: int
    module_title: str
    count: int = 10

class AIExplainRequest(BaseModel):
    question: str
    selected_option: str
    correct_option: str
    options: dict

@router.post("/create")
def create_quiz(data: QuizCreate):
    code = generate_quiz_code()
    QUIZZES[code] = data.dict()
    return {"quiz_code": code}

@router.get("/attempt/{quiz_code}")
def attempt_quiz(quiz_code: str):
    quiz = QUIZZES.get(quiz_code)
    if not quiz:
        return {"error": "Invalid quiz code"}
    return quiz

@router.post("/ai-generate")
def ai_generate(data: AIGenerateRequest):
    return generate_ai_question(data.module_id, data.class_level, data.module_title)

@router.post("/ai-generate-batch")
def ai_generate_batch(data: AIGenerateRequest):
    return generate_ai_quiz_batch(data.module_id, data.class_level, data.module_title, data.count)

@router.post("/ai-explain")
def ai_explain(data: AIExplainRequest):
    explanation = explain_ai_answer(
        data.question, 
        data.selected_option, 
        data.correct_option, 
        data.options
    )
    return {"explanation": explanation}
