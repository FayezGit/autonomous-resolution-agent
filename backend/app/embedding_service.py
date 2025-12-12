"""
Embedding service using SentenceTransformers for generating text embeddings.
"""
from typing import List
import numpy as np
from sentence_transformers import SentenceTransformer
from app.config import settings


class EmbeddingService:
    """Service for generating text embeddings using SentenceTransformers."""
    
    _instance = None
    _model = None
    
    def __new__(cls):
        """Singleton pattern to load model only once."""
        if cls._instance is None:
            cls._instance = super(EmbeddingService, cls).__new__(cls)
        return cls._instance
    
    def __init__(self):
        """Initialize the embedding model."""
        if EmbeddingService._model is None:
            print(f"Loading embedding model: {settings.embedding_model_name}")
            EmbeddingService._model = SentenceTransformer(settings.embedding_model_name)
            print("Embedding model loaded successfully")
    
    @property
    def model(self) -> SentenceTransformer:
        """Get the loaded model."""
        return EmbeddingService._model
    
    def embed_text(self, text: str) -> List[float]:
        """
        Generate embedding for a single text string.
        
        Args:
            text: Input text to embed
            
        Returns:
            List of floats representing the embedding vector
        """
        if not text or not text.strip():
            raise ValueError("Text cannot be empty")
        
        embedding = self.model.encode(text, normalize_embeddings=True)
        return embedding.tolist()
    
    def embed_batch(self, texts: List[str]) -> List[List[float]]:
        """
        Generate embeddings for a batch of texts.
        
        Args:
            texts: List of input texts to embed
            
        Returns:
            List of embedding vectors
        """
        if not texts:
            return []
        
        embeddings = self.model.encode(texts, normalize_embeddings=True)
        return embeddings.tolist()
    
    def cosine_similarity(self, embedding1: List[float], embedding2: List[float]) -> float:
        """
        Compute cosine similarity between two embeddings.
        
        Args:
            embedding1: First embedding vector
            embedding2: Second embedding vector
            
        Returns:
            Cosine similarity score (typically -1 to 1, but with normalized embeddings should be 0 to 1)
        """
        vec1 = np.array(embedding1)
        vec2 = np.array(embedding2)
        
        # Cosine similarity: dot product of normalized vectors
        dot_product = np.dot(vec1, vec2)
        # Since embeddings are normalized, this is already cosine similarity
        return float(dot_product)
    
    def normalize_confidence(self, cosine_score: float) -> float:
        """
        Normalize cosine similarity to a confidence score in [0, 1].
        
        Since we use normalized embeddings, cosine similarity is already in [-1, 1].
        We map it to [0, 1] for confidence scoring.
        
        Args:
            cosine_score: Raw cosine similarity score
            
        Returns:
            Confidence score in [0, 1]
        """
        # Map [-1, 1] to [0, 1]
        # For normalized embeddings, cosine is typically in [0, 1] already, but we clamp to be safe
        confidence = (cosine_score + 1) / 2
        return max(0.0, min(1.0, confidence))


# Global instance
embedding_service = EmbeddingService()

