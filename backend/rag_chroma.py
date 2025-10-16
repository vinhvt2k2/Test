import os
import pathlib
from typing import Optional, List

from langchain_community.document_loaders import PyPDFLoader
from langchain_community.vectorstores import Chroma
from langchain_huggingface import HuggingFaceEmbeddings


BASE_DIR   = pathlib.Path(__file__).resolve().parent          
ASSETS_DIR = (BASE_DIR / "assets").resolve()
PDF_PATH   = ASSETS_DIR / os.getenv("SINGLE_PDF_NAME", "stsv.pdf")
PERSIST_DIR = ASSETS_DIR / "chroma_db"

EMBED_MODEL_NAME = os.getenv(
    "EMBEDDING_MODEL",
    "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2",
)

def build_index(force: bool = False) -> str:
    """
    Tạo (hoặc cập nhật) Chroma index từ 1 file PDF duy nhất.
    """
    PERSIST_DIR.mkdir(parents=True, exist_ok=True)
    if not force and (PERSIST_DIR / "chroma-collections.parquet").exists():
        return f"Index existed at: {PERSIST_DIR}"

    if not PDF_PATH.exists():
        raise FileNotFoundError(f"PDF not found: {PDF_PATH}")

    loader = PyPDFLoader(str(PDF_PATH))
    docs = loader.load()  # list[Document]

    embeddings = HuggingFaceEmbeddings(
        model_name=EMBED_MODEL_NAME,
    )

    vectordb = Chroma.from_documents(
        documents=docs,
        embedding=embeddings,
        persist_directory=str(PERSIST_DIR),
        collection_name="stsv",
    )
    vectordb.persist()
    return f"Built index at: {PERSIST_DIR}"

def as_retriever(k: int = 5):
    """
    Lấy retriever để truy vấn ngữ cảnh (nếu bạn muốn dùng thêm RAG).
    """
    embeddings = HuggingFaceEmbeddings(model_name=EMBED_MODEL_NAME)
    vectordb = Chroma(
        collection_name="stsv",
        embedding_function=embeddings,
        persist_directory=str(PERSIST_DIR),
    )
    return vectordb.as_retriever(search_kwargs={"k": k})

if __name__ == "__main__":
    print(build_index(force=True))
