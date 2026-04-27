from fastapi import APIRouter
from app.llm.llm_engine import ask_llm

router = APIRouter()

@router.post("/ask")
def public_question(question: str):
    answer = ask_llm(question, student_class=12)
    return {"answer": answer}
