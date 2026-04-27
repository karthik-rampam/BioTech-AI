import os
from app.rag.loader import load_pdf
from app.rag.vector_store import get_vector_store

BASE_DATA_DIR = "app/rag/data"

all_docs = []

for class_folder in os.listdir(BASE_DATA_DIR):
    class_path = os.path.join(BASE_DATA_DIR, class_folder)

    if not os.path.isdir(class_path):
        continue

    print(f"\n📘 Processing {class_folder} PDFs...")

    for file in os.listdir(class_path):
        if file.endswith(".pdf"):
            pdf_path = os.path.join(class_path, file)
            print(f"  → Indexing {file}")
            all_docs.extend(load_pdf(pdf_path, student_class=class_folder))

print(f"\n📊 Total chunks created: {len(all_docs)}")

get_vector_store(all_docs)

print("\n✅ NCERT Biotech RAG index built successfully")
