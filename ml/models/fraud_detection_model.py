"""
Fraud Detection Model
Detects fraudulent transactions and suspicious activities
"""

import numpy as np
import pandas as pd
from xgboost import XGBClassifier
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.model_selection import train_test_split
from sklearn.metrics import precision_score, recall_score, f1_score, roc_auc_score
import joblib
import logging
from typing import Dict, List, Tuple

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class FraudDetectionModel:
    """XGBoost-based Fraud Detection Model"""

    def __init__(self, threshold: float = 0.5):
        """
        Initialize fraud detection model

        Args:
            threshold: Classification threshold for fraud probability
        """
        self.model = XGBClassifier(
            n_estimators=100,
            max_depth=6,
            learning_rate=0.1,
            subsample=0.8,
            colsample_bytree=0.8,
            random_state=42,
            scale_pos_weight=10,  # Handle class imbalance
        )
        self.scaler = StandardScaler()
        self.label_encoders = {}
        self.feature_names = None
        self.threshold = threshold

    def fit(self, X: pd.DataFrame, y: pd.Series):
        """
        Train fraud detection model

        Args:
            X: Feature matrix
            y: Target variable (0: legitimate, 1: fraudulent)
        """
        logger.info(f"Training fraud detection model with {len(X)} samples")

        # Encode categorical features
        X_processed = X.copy()
        categorical_cols = X_processed.select_dtypes(include=["object"]).columns

        for col in categorical_cols:
            le = LabelEncoder()
            X_processed[col] = le.fit_transform(X_processed[col].astype(str))
            self.label_encoders[col] = le

        # Scale features
        self.feature_names = X_processed.columns.tolist()
        X_scaled = self.scaler.fit_transform(X_processed)

        # Train model
        self.model.fit(X_scaled, y, verbose=10)

        # Evaluate
        y_pred_proba = self.model.predict_proba(X_scaled)[:, 1]
        y_pred = (y_pred_proba >= self.threshold).astype(int)

        precision = precision_score(y, y_pred)
        recall = recall_score(y, y_pred)
        f1 = f1_score(y, y_pred)
        auc = roc_auc_score(y, y_pred_proba)

        logger.info(f"Precision: {precision:.4f}, Recall: {recall:.4f}, F1: {f1:.4f}, AUC: {auc:.4f}")

    def predict(self, X: pd.DataFrame) -> Tuple[List[int], List[float]]:
        """
        Predict fraud labels and probabilities

        Args:
            X: Feature matrix

        Returns:
            Tuple of (predictions, probabilities)
        """
        X_processed = X.copy()

        # Encode categorical features
        for col in self.label_encoders:
            if col in X_processed.columns:
                X_processed[col] = self.label_encoders[col].transform(X_processed[col].astype(str))

        # Scale features
        X_scaled = self.scaler.transform(X_processed)

        # Predict
        y_pred_proba = self.model.predict_proba(X_scaled)[:, 1]
        y_pred = (y_pred_proba >= self.threshold).astype(int)

        return y_pred.tolist(), y_pred_proba.tolist()

    def get_feature_importance(self) -> Dict[str, float]:
        """Get feature importance scores"""
        importance = self.model.feature_importances_
        feature_importance = dict(zip(self.feature_names, importance))
        return dict(sorted(feature_importance.items(), key=lambda x: x[1], reverse=True))

    def save(self, path: str):
        """Save model to disk"""
        joblib.dump(
            {
                "model": self.model,
                "scaler": self.scaler,
                "label_encoders": self.label_encoders,
                "feature_names": self.feature_names,
                "threshold": self.threshold,
            },
            path,
        )
        logger.info(f"Model saved to {path}")

    def load(self, path: str):
        """Load model from disk"""
        data = joblib.load(path)
        self.model = data["model"]
        self.scaler = data["scaler"]
        self.label_encoders = data["label_encoders"]
        self.feature_names = data["feature_names"]
        self.threshold = data["threshold"]
        logger.info(f"Model loaded from {path}")


class EnsembleFraudDetector:
    """Ensemble Fraud Detection combining multiple models"""

    def __init__(self):
        """Initialize ensemble detector"""
        self.xgb_model = XGBClassifier(n_estimators=100, random_state=42, scale_pos_weight=10)
        self.rf_model = RandomForestClassifier(n_estimators=100, random_state=42)
        self.gb_model = GradientBoostingClassifier(n_estimators=100, random_state=42)
        self.scaler = StandardScaler()
        self.label_encoders = {}
        self.feature_names = None

    def fit(self, X: pd.DataFrame, y: pd.Series):
        """Train ensemble model"""
        logger.info(f"Training ensemble fraud detector with {len(X)} samples")

        # Preprocess
        X_processed = X.copy()
        categorical_cols = X_processed.select_dtypes(include=["object"]).columns

        for col in categorical_cols:
            le = LabelEncoder()
            X_processed[col] = le.fit_transform(X_processed[col].astype(str))
            self.label_encoders[col] = le

        self.feature_names = X_processed.columns.tolist()
        X_scaled = self.scaler.fit_transform(X_processed)

        # Train models
        self.xgb_model.fit(X_scaled, y)
        self.rf_model.fit(X_scaled, y)
        self.gb_model.fit(X_scaled, y)

        logger.info("Ensemble model training complete")

    def predict(self, X: pd.DataFrame) -> Tuple[List[int], List[float]]:
        """
        Predict using ensemble voting

        Args:
            X: Feature matrix

        Returns:
            Tuple of (predictions, probabilities)
        """
        X_processed = X.copy()

        for col in self.label_encoders:
            if col in X_processed.columns:
                X_processed[col] = self.label_encoders[col].transform(X_processed[col].astype(str))

        X_scaled = self.scaler.transform(X_processed)

        # Get predictions from each model
        xgb_proba = self.xgb_model.predict_proba(X_scaled)[:, 1]
        rf_proba = self.rf_model.predict_proba(X_scaled)[:, 1]
        gb_proba = self.gb_model.predict_proba(X_scaled)[:, 1]

        # Average probabilities
        avg_proba = (xgb_proba + rf_proba + gb_proba) / 3

        # Predict
        y_pred = (avg_proba >= 0.5).astype(int)

        return y_pred.tolist(), avg_proba.tolist()

    def save(self, path: str):
        """Save ensemble model"""
        joblib.dump(
            {
                "xgb_model": self.xgb_model,
                "rf_model": self.rf_model,
                "gb_model": self.gb_model,
                "scaler": self.scaler,
                "label_encoders": self.label_encoders,
                "feature_names": self.feature_names,
            },
            path,
        )
        logger.info(f"Ensemble model saved to {path}")

    def load(self, path: str):
        """Load ensemble model"""
        data = joblib.load(path)
        self.xgb_model = data["xgb_model"]
        self.rf_model = data["rf_model"]
        self.gb_model = data["gb_model"]
        self.scaler = data["scaler"]
        self.label_encoders = data["label_encoders"]
        self.feature_names = data["feature_names"]
        logger.info(f"Ensemble model loaded from {path}")
