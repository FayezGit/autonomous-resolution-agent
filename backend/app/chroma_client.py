"""
ChromaDB client for vector storage and retrieval of policy clauses.
"""
import chromadb
from chromadb.config import Settings as ChromaSettings
from typing import List, Dict, Optional, Tuple
import numpy as np
from app.config import settings
from app.embedding_service import embedding_service


class ChromaClient:
    """Client for interacting with ChromaDB for policy vector search."""
    
    _instance = None
    _client = None
    _collection = None
    
    def __new__(cls):
        """Singleton pattern."""
        if cls._instance is None:
            cls._instance = super(ChromaClient, cls).__new__(cls)
        return cls._instance
    
    def __init__(self):
        """Initialize ChromaDB client and collection."""
        if ChromaClient._client is None:
            # Initialize ChromaDB client with persistent storage
            ChromaClient._client = chromadb.PersistentClient(
                path=settings.chroma_persist_dir,
                settings=ChromaSettings(anonymized_telemetry=False)
            )
            print(f"ChromaDB client initialized at {settings.chroma_persist_dir}")
        
        # Get or create collection
        if ChromaClient._collection is None:
            try:
                ChromaClient._collection = ChromaClient._client.get_collection(
                    name=settings.policy_collection_name
                )
                print(f"Loaded existing collection: {settings.policy_collection_name}")
            except Exception:
                # Collection doesn't exist, create it
                # Use cosine distance for normalized embeddings
                ChromaClient._collection = ChromaClient._client.create_collection(
                    name=settings.policy_collection_name,
                    metadata={"description": "Returns policy clauses for RAG"},
                    # Configure to use cosine distance for normalized embeddings
                    # Note: ChromaDB uses distance functions, cosine is best for normalized embeddings
                )
                print(f"Created new collection: {settings.policy_collection_name}")
    
    @property
    def collection(self):
        """Get the ChromaDB collection."""
        return ChromaClient._collection
    
    def add_policy(
        self,
        policy_id: str,
        policy_text: str,
        metadata: Optional[Dict] = None
    ) -> None:
        """
        Add a policy clause to ChromaDB.
        
        Args:
            policy_id: Unique identifier for the policy (links to SQLite)
            policy_text: The policy clause text to embed
            metadata: Optional metadata dict (e.g., product_category, title)
        """
        # Generate embedding
        embedding = embedding_service.embed_text(policy_text)
        
        # Prepare metadata
        meta = metadata or {}
        meta["policy_id"] = policy_id
        
        # Add to collection
        self.collection.add(
            ids=[policy_id],
            embeddings=[embedding],
            documents=[policy_text],
            metadatas=[meta]
        )
    
    def query_policies(
        self,
        query_text: str,
        product_category: Optional[str] = None,
        n_results: int = 5
    ) -> List[Dict]:
        """
        Query policies using semantic search.
        
        Args:
            query_text: The query text (e.g., defect description)
            product_category: Optional category filter
            n_results: Number of results to return
            
        Returns:
            List of dicts with keys: policy_id, text, score, metadata
        """
        # Generate query embedding
        query_embedding = embedding_service.embed_text(query_text)
        
        # Build where clause for category filter
        where = None
        if product_category:
            where = {"product_category": product_category}
        
        # Query collection
        # Include embeddings to compute cosine similarity manually
        results = self.collection.query(
            query_embeddings=[query_embedding],
            n_results=n_results,
            where=where if where else None,
            include=["documents", "metadatas", "distances", "embeddings"]
        )
        
        # Format results and compute cosine similarity manually
        # Since we use normalized embeddings, cosine similarity = dot product
        formatted_results = []
        if results["ids"] and len(results["ids"][0]) > 0:
            query_vec = np.array(query_embedding)
            for i in range(len(results["ids"][0])):
                policy_id = results["ids"][0][i]
                text = results["documents"][0][i]
                
                # Compute cosine similarity manually if embeddings are available
                if "embeddings" in results and results["embeddings"]:
                    policy_vec = np.array(results["embeddings"][0][i])
                    # Cosine similarity = dot product of normalized vectors
                    cosine_sim = float(np.dot(query_vec, policy_vec))
                    # Convert to distance for consistency (distance = 1 - similarity)
                    distance = 1.0 - cosine_sim
                else:
                    # Fallback: use ChromaDB distance
                    distance = results["distances"][0][i] if "distances" in results and results["distances"] else 1.0
                
                formatted_results.append({
                    "policy_id": policy_id,
                    "text": text,
                    "score": distance,
                    "metadata": results["metadatas"][0][i] if results["metadatas"] else {}
                })
        else:
            print(f"Warning: No policies found for category '{product_category}'")
        
        return formatted_results
    
    def get_cosine_similarity_scores(
        self,
        query_text: str,
        product_category: Optional[str] = None,
        n_results: int = 5
    ) -> List[Tuple[str, float]]:
        """
        Get policy matches with cosine similarity scores.
        
        Note: ChromaDB returns distances (lower is better). For cosine similarity
        with normalized embeddings, we convert: similarity = 1 - distance.
        
        Args:
            query_text: Query text
            product_category: Optional category filter
            n_results: Number of results
            
        Returns:
            List of tuples: (policy_id, cosine_similarity_score)
        """
        results = self.query_policies(query_text, product_category, n_results)
        
        # Convert distances to cosine similarities
        # ChromaDB uses cosine distance = 1 - cosine_similarity for normalized embeddings
        # However, ChromaDB may return distances in [0, 2] range for cosine distance
        # For normalized embeddings, cosine similarity is in [-1, 1], but typically [0, 1] for semantic similarity
        scores = []
        for result in results:
            distance = result.get("score", 1.0)
            # Convert distance to similarity: similarity = 1 - distance
            # Clamp to ensure valid range [0, 1]
            cosine_similarity = max(0.0, min(1.0, 1.0 - distance))
            scores.append((result["policy_id"], cosine_similarity))
        
        print(f"Converted {len(scores)} distances to similarities: {[s[1] for s in scores]}")
        return scores
    
    def delete_policy(self, policy_id: str) -> None:
        """Delete a policy from ChromaDB."""
        self.collection.delete(ids=[policy_id])
    
    def get_all_policies(self) -> List[Dict]:
        """Get all policies from ChromaDB (for debugging)."""
        results = self.collection.get()
        policies = []
        for i in range(len(results["ids"])):
            policies.append({
                "policy_id": results["ids"][i],
                "text": results["documents"][i],
                "metadata": results["metadatas"][i] if results["metadatas"] else {}
            })
        return policies


# Global instance
chroma_client = ChromaClient()

