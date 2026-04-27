from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from .schemas import StudentChatRequest
from app.llm.llm_engine import ask_llm, ask_llm_stream

router = APIRouter(prefix="/users/student", tags=["Student"])

@router.post("/chat")
def student_chat(data: StudentChatRequest):
    answer = ask_llm(
        question=data.question,
        student_class=data.student_class,
        exam_mode=data.exam_mode,
        use_rag=data.use_rag
    )
    return {"answer": answer}
@router.post("/chat-stream")
def student_chat_stream(data: StudentChatRequest):
    return StreamingResponse(
        ask_llm_stream(
            question=data.question,
            student_class=data.student_class,
            exam_mode=data.exam_mode,
            use_rag=data.use_rag
        ),
        media_type="text/event-stream"
    )
