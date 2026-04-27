from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from pypdf import PdfReader
import os

# Disable strict decompression limits
PdfReader.strict = False

def load_pdf(pdf_path: str, student_class: str):
    try:
        loader = PyPDFLoader(pdf_path)
        docs = loader.load()

        # Add metadata
        for doc in docs:
            doc.metadata["class"] = student_class
            doc.metadata["source"] = os.path.basename(pdf_path)

        splitter = RecursiveCharacterTextSplitter(
            chunk_size=800,
            chunk_overlap=150
        )

        return splitter.split_documents(docs)

    except Exception as e:
        print(f"⚠️ Skipping {os.path.basename(pdf_path)} → {e}")
        return []
