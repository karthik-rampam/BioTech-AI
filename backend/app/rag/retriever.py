import os
from pathlib import Path
from dotenv import load_dotenv
from langchain_community.vectorstores import Chroma
from langchain_google_genai import GoogleGenerativeAIEmbeddings

load_dotenv()

# Get absolute path to vector_db directory
BASE_DIR = Path(__file__).resolve().parents[2]  # Go up to backend/
VECTOR_DB_PATH = str(BASE_DIR / "vector_db")

# Cache for embeddings and vector DB
_embeddings = None
_vectordb = None

def get_vectordb():
    global _embeddings, _vectordb
    if _vectordb is None:
        api_key = os.getenv("GEMINI_API_KEY")
        if not api_key:
            raise RuntimeError("GEMINI_API_KEY not found for embeddings")
        
        _embeddings = GoogleGenerativeAIEmbeddings(
            model="models/gemini-embedding-001",
            google_api_key=api_key
        )
        _vectordb = Chroma(
            persist_directory=VECTOR_DB_PATH,
            embedding_function=_embeddings
        )
    return _vectordb

def retrieve_ncert_context(query: str, student_class: int, k: int = 4):
    try:
        vectordb = get_vectordb()
        docs = vectordb.similarity_search(
            query,
            k=k,
            filter={"class": f"class{student_class}"}
        )
        return "\n".join([doc.page_content for doc in docs])
    except Exception as e:
        print(f"Error in RAG retrieval: {e}")
        return ""
