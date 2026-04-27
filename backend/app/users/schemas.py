from pydantic import BaseModel
from typing import Optional

class StudentChatRequest(BaseModel):
    question: str
    student_class: int
    exam_mode: str = "normal"
    use_rag: bool = False  # normal | short | long
