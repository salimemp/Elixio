"""
Product Recommendation Model
Implements collaborative filtering and content-based recommendation systems
"""

import numpy as np
import pandas as pd
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.preprocessing import StandardScaler
from typing import List, Dict, Tuple
import joblib
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class CollaborativeFilteringModel:
    """Collaborative Filtering Recommendation Model"""

    def __init__(self, n_factors: int = 50):
        """
        Initialize collaborative filtering model

        Args:
            n_factors: Number of latent factors for matrix factorization
        """
        self.n_factors = n_factors
        self.user_factors = None
        self.product_factors = None
        self.user_map = {}
        self.product_map = {}
        self.reverse_user_map = {}
        self.reverse_product_map = {}

    def fit(self, interactions: pd.DataFrame, epochs: int = 10, learning_rate: float = 0.01):
        """
        Train collaborative filtering model using SGD

        Args:
            interactions: DataFrame with columns [user_id, product_id, rating]
            epochs: Number of training epochs
            learning_rate: Learning rate for SGD
        """
        logger.info(f"Training collaborative filtering model with {len(interactions)} interactions")

        # Create user and product mappings
        unique_users = interactions["user_id"].unique()
        unique_products = interactions["product_id"].unique()

        self.user_map = {uid: idx for idx, uid in enumerate(unique_users)}
        self.product_map = {pid: idx for idx, pid in enumerate(unique_products)}
        self.reverse_user_map = {idx: uid for uid, idx in self.user_map.items()}
        self.reverse_product_map = {idx: pid for pid, idx in self.product_map.items()}

        n_users = len(unique_users)
        n_products = len(unique_products)

        # Initialize factors
        self.user_factors = np.random.normal(0, 0.1, (n_users, self.n_factors))
        self.product_factors = np.random.normal(0, 0.1, (n_products, self.n_factors))

        # Training loop
        for epoch in range(epochs):
            total_loss = 0
            for _, row in interactions.iterrows():
                user_idx = self.user_map[row["user_id"]]
                product_idx = self.product_map[row["product_id"]]
                rating = row["rating"]

                # Compute prediction
                pred = np.dot(self.user_factors[user_idx], self.product_factors[product_idx])
                error = rating - pred

                # Update factors
                self.user_factors[user_idx] += learning_rate * error * self.product_factors[product_idx]
                self.product_factors[product_idx] += learning_rate * error * self.user_factors[user_idx]

                total_loss += error**2

            logger.info(f"Epoch {epoch + 1}/{epochs}, Loss: {total_loss / len(interactions):.4f}")

    def predict(self, user_id: str, n_recommendations: int = 10) -> List[Tuple[str, float]]:
        """
        Get product recommendations for a user

        Args:
            user_id: User ID
            n_recommendations: Number of recommendations to return

        Returns:
            List of (product_id, score) tuples
        """
        if user_id not in self.user_map:
            logger.warning(f"User {user_id} not in training data")
            return []

        user_idx = self.user_map[user_id]
        user_factor = self.user_factors[user_idx]

        # Compute scores for all products
        scores = np.dot(self.product_factors, user_factor)

        # Get top N products
        top_indices = np.argsort(scores)[::-1][:n_recommendations]

        recommendations = [
            (self.reverse_product_map[idx], float(scores[idx])) for idx in top_indices
        ]

        return recommendations

    def save(self, path: str):
        """Save model to disk"""
        joblib.dump(
            {
                "user_factors": self.user_factors,
                "product_factors": self.product_factors,
                "user_map": self.user_map,
                "product_map": self.product_map,
                "reverse_user_map": self.reverse_user_map,
                "reverse_product_map": self.reverse_product_map,
                "n_factors": self.n_factors,
            },
            path,
        )
        logger.info(f"Model saved to {path}")

    def load(self, path: str):
        """Load model from disk"""
        data = joblib.load(path)
        self.user_factors = data["user_factors"]
        self.product_factors = data["product_factors"]
        self.user_map = data["user_map"]
        self.product_map = data["product_map"]
        self.reverse_user_map = data["reverse_user_map"]
        self.reverse_product_map = data["reverse_product_map"]
        self.n_factors = data["n_factors"]
        logger.info(f"Model loaded from {path}")


class ContentBasedModel:
    """Content-Based Recommendation Model"""

    def __init__(self):
        """Initialize content-based model"""
        self.product_features = None
        self.scaler = StandardScaler()
        self.product_ids = None

    def fit(self, products: pd.DataFrame, feature_columns: List[str]):
        """
        Train content-based model

        Args:
            products: DataFrame with product data
            feature_columns: Columns to use as features
        """
        logger.info(f"Training content-based model with {len(products)} products")

        self.product_ids = products["id"].values
        features = products[feature_columns].values

        # Normalize features
        self.product_features = self.scaler.fit_transform(features)

    def predict(self, product_id: str, n_recommendations: int = 10) -> List[Tuple[str, float]]:
        """
        Get similar products

        Args:
            product_id: Product ID
            n_recommendations: Number of recommendations

        Returns:
            List of (product_id, similarity_score) tuples
        """
        if product_id not in self.product_ids:
            logger.warning(f"Product {product_id} not in training data")
            return []

        product_idx = np.where(self.product_ids == product_id)[0][0]
        product_vector = self.product_features[product_idx].reshape(1, -1)

        # Compute similarity
        similarities = cosine_similarity(product_vector, self.product_features)[0]

        # Get top N similar products (excluding the product itself)
        top_indices = np.argsort(similarities)[::-1][1 : n_recommendations + 1]

        recommendations = [
            (self.product_ids[idx], float(similarities[idx])) for idx in top_indices
        ]

        return recommendations

    def save(self, path: str):
        """Save model to disk"""
        joblib.dump(
            {
                "product_features": self.product_features,
                "product_ids": self.product_ids,
                "scaler": self.scaler,
            },
            path,
        )
        logger.info(f"Model saved to {path}")

    def load(self, path: str):
        """Load model from disk"""
        data = joblib.load(path)
        self.product_features = data["product_features"]
        self.product_ids = data["product_ids"]
        self.scaler = data["scaler"]
        logger.info(f"Model loaded from {path}")


class HybridRecommendationModel:
    """Hybrid Recommendation Model combining collaborative and content-based approaches"""

    def __init__(self, cf_weight: float = 0.6, cb_weight: float = 0.4):
        """
        Initialize hybrid model

        Args:
            cf_weight: Weight for collaborative filtering
            cb_weight: Weight for content-based filtering
        """
        self.cf_model = CollaborativeFilteringModel()
        self.cb_model = ContentBasedModel()
        self.cf_weight = cf_weight
        self.cb_weight = cb_weight

    def fit(
        self,
        interactions: pd.DataFrame,
        products: pd.DataFrame,
        feature_columns: List[str],
    ):
        """
        Train hybrid model

        Args:
            interactions: User-product interactions
            products: Product data
            feature_columns: Features for content-based model
        """
        logger.info("Training hybrid recommendation model")
        self.cf_model.fit(interactions)
        self.cb_model.fit(products, feature_columns)

    def predict(self, user_id: str, n_recommendations: int = 10) -> List[Tuple[str, float]]:
        """
        Get hybrid recommendations

        Args:
            user_id: User ID
            n_recommendations: Number of recommendations

        Returns:
            List of (product_id, score) tuples
        """
        # Get CF recommendations
        cf_recs = self.cf_model.predict(user_id, n_recommendations * 2)

        if not cf_recs:
            logger.warning(f"No collaborative filtering recommendations for user {user_id}")
            return []

        # Get CB recommendations for each CF product
        hybrid_scores = {}

        for cf_product_id, cf_score in cf_recs:
            hybrid_scores[cf_product_id] = self.cf_weight * cf_score

            # Get similar products
            cb_recs = self.cb_model.predict(cf_product_id, 5)
            for cb_product_id, cb_score in cb_recs:
                if cb_product_id not in hybrid_scores:
                    hybrid_scores[cb_product_id] = 0
                hybrid_scores[cb_product_id] += self.cb_weight * cb_score

        # Sort and return top N
        sorted_recs = sorted(hybrid_scores.items(), key=lambda x: x[1], reverse=True)[
            :n_recommendations
        ]

        return sorted_recs

    def save(self, path: str):
        """Save model to disk"""
        joblib.dump(
            {
                "cf_model": self.cf_model,
                "cb_model": self.cb_model,
                "cf_weight": self.cf_weight,
                "cb_weight": self.cb_weight,
            },
            path,
        )
        logger.info(f"Hybrid model saved to {path}")

    def load(self, path: str):
        """Load model from disk"""
        data = joblib.load(path)
        self.cf_model = data["cf_model"]
        self.cb_model = data["cb_model"]
        self.cf_weight = data["cf_weight"]
        self.cb_weight = data["cb_weight"]
        logger.info(f"Hybrid model loaded from {path}")
