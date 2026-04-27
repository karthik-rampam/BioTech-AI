from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.users.routes import router as user_router
from app.quizzes.routes import router as quiz_router
from app.virtual_labs.routes import router as lab_router
from app.public.routes import router as public_router

app = FastAPI(title="AI Learning Platform for Class 9–12 Biotechnology")

# 🔥 CORS — FINAL FIX
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(user_router)
app.include_router(quiz_router)
app.include_router(lab_router)
app.include_router(public_router)

@app.get("/")
def root():
    return {"message": "BioTech AI Platform Backend Running"}
