"""
Creator Performance Prediction Model
Predicts creator success metrics and performance trends
"""

import numpy as np
import pandas as pd
from sklearn.ensemble import GradientBoostingRegressor, RandomForestRegressor
from sklearn.preprocessing import StandardScaler, PolynomialFeatures
from sklearn.linear_model import LinearRegression
from scipy import stats
import joblib
import logging
from typing import Dict, List, Tuple

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class CreatorPerformanceModel:
    """Predicts creator performance metrics"""

    def __init__(self):
        """Initialize creator performance model"""
        self.revenue_model = GradientBoostingRegressor(n_estimators=100, random_state=42)
        self.engagement_model = RandomForestRegressor(n_estimators=100, random_state=42)
        self.growth_model = LinearRegression()
        self.scaler = StandardScaler()
        self.feature_names = None

    def fit(self, X: pd.DataFrame, y_revenue: pd.Series, y_engagement: pd.Series):
        """
        Train creator performance model

        Args:
            X: Feature matrix (creator metrics)
            y_revenue: Revenue target
            y_engagement: Engagement target
        """
        logger.info(f"Training creator performance model with {len(X)} creators")

        self.feature_names = X.columns.tolist()
        X_scaled = self.scaler.fit_transform(X)

        # Train revenue model
        self.revenue_model.fit(X_scaled, y_revenue)

        # Train engagement model
        self.engagement_model.fit(X_scaled, y_engagement)

        # Train growth model
        self.growth_model.fit(X_scaled, y_revenue)

        logger.info("Creator performance model training complete")

    def predict_revenue(self, X: pd.DataFrame) -> np.ndarray:
        """
        Predict creator revenue

        Args:
            X: Feature matrix

        Returns:
            Predicted revenue values
        """
        X_scaled = self.scaler.transform(X)
        return self.revenue_model.predict(X_scaled)

    def predict_engagement(self, X: pd.DataFrame) -> np.ndarray:
        """
        Predict creator engagement

        Args:
            X: Feature matrix

        Returns:
            Predicted engagement scores
        """
        X_scaled = self.scaler.transform(X)
        return self.engagement_model.predict(X_scaled)

    def predict_growth_rate(self, X: pd.DataFrame) -> np.ndarray:
        """
        Predict creator growth rate

        Args:
            X: Feature matrix

        Returns:
            Predicted growth rates
        """
        X_scaled = self.scaler.transform(X)
        return self.growth_model.predict(X_scaled)

    def get_feature_importance(self) -> Dict[str, float]:
        """Get feature importance for revenue prediction"""
        importance = self.revenue_model.feature_importances_
        return dict(sorted(zip(self.feature_names, importance), key=lambda x: x[1], reverse=True))

    def save(self, path: str):
        """Save model to disk"""
        joblib.dump(
            {
                "revenue_model": self.revenue_model,
                "engagement_model": self.engagement_model,
                "growth_model": self.growth_model,
                "scaler": self.scaler,
                "feature_names": self.feature_names,
            },
            path,
        )
        logger.info(f"Model saved to {path}")

    def load(self, path: str):
        """Load model from disk"""
        data = joblib.load(path)
        self.revenue_model = data["revenue_model"]
        self.engagement_model = data["engagement_model"]
        self.growth_model = data["growth_model"]
        self.scaler = data["scaler"]
        self.feature_names = data["feature_names"]
        logger.info(f"Model loaded from {path}")


class ChurnPredictionModel:
    """Predicts creator churn risk"""

    def __init__(self):
        """Initialize churn prediction model"""
        self.model = GradientBoostingRegressor(n_estimators=100, random_state=42)
        self.scaler = StandardScaler()
        self.feature_names = None

    def fit(self, X: pd.DataFrame, y: pd.Series):
        """
        Train churn prediction model

        Args:
            X: Feature matrix
            y: Churn target (0: retained, 1: churned)
        """
        logger.info(f"Training churn prediction model with {len(X)} creators")

        self.feature_names = X.columns.tolist()
        X_scaled = self.scaler.fit_transform(X)

        self.model.fit(X_scaled, y)

        logger.info("Churn prediction model training complete")

    def predict_churn_risk(self, X: pd.DataFrame) -> np.ndarray:
        """
        Predict churn risk

        Args:
            X: Feature matrix

        Returns:
            Churn risk scores (0-1)
        """
        X_scaled = self.scaler.transform(X)
        return self.model.predict(X_scaled)

    def get_high_risk_creators(self, X: pd.DataFrame, threshold: float = 0.7) -> List[int]:
        """
        Get creators at high churn risk

        Args:
            X: Feature matrix
            threshold: Risk threshold

        Returns:
            Indices of high-risk creators
        """
        risks = self.predict_churn_risk(X)
        return np.where(risks >= threshold)[0].tolist()

    def save(self, path: str):
        """Save model to disk"""
        joblib.dump(
            {
                "model": self.model,
                "scaler": self.scaler,
                "feature_names": self.feature_names,
            },
            path,
        )
        logger.info(f"Model saved to {path}")

    def load(self, path: str):
        """Load model from disk"""
        data = joblib.load(path)
        self.model = data["model"]
        self.scaler = data["scaler"]
        self.feature_names = data["feature_names"]
        logger.info(f"Model loaded from {path}")


class TimeSeriesForecaster:
    """Time series forecasting for creator metrics"""

    def __init__(self, window_size: int = 30):
        """
        Initialize time series forecaster

        Args:
            window_size: Number of historical periods to use
        """
        self.window_size = window_size
        self.models = {}

    def fit_creator_revenue(self, creator_id: str, revenue_history: List[float]):
        """
        Fit revenue forecast model for a creator

        Args:
            creator_id: Creator ID
            revenue_history: Historical revenue values
        """
        if len(revenue_history) < self.window_size:
            logger.warning(f"Insufficient data for creator {creator_id}")
            return

        # Create features from time series
        X = []
        y = []

        for i in range(len(revenue_history) - self.window_size):
            X.append(revenue_history[i : i + self.window_size])
            y.append(revenue_history[i + self.window_size])

        X = np.array(X)
        y = np.array(y)

        # Fit model
        model = LinearRegression()
        model.fit(X, y)

        self.models[creator_id] = model

        logger.info(f"Fitted revenue forecast model for creator {creator_id}")

    def forecast_revenue(self, creator_id: str, recent_history: List[float], periods: int = 7) -> List[float]:
        """
        Forecast creator revenue

        Args:
            creator_id: Creator ID
            recent_history: Recent revenue values
            periods: Number of periods to forecast

        Returns:
            Forecasted revenue values
        """
        if creator_id not in self.models:
            logger.warning(f"No model for creator {creator_id}")
            return []

        model = self.models[creator_id]
        forecast = []
        current_window = recent_history[-self.window_size :].copy()

        for _ in range(periods):
            pred = model.predict([current_window])[0]
            forecast.append(pred)

            # Update window
            current_window = current_window[1:] + [pred]

        return forecast

    def detect_trend(self, values: List[float]) -> str:
        """
        Detect trend in time series

        Args:
            values: Time series values

        Returns:
            Trend direction: 'uptrend', 'downtrend', or 'stable'
        """
        if len(values) < 2:
            return "stable"

        # Linear regression trend
        x = np.arange(len(values))
        slope, _, _, _, _ = stats.linregress(x, values)

        if slope > 0.05:
            return "uptrend"
        elif slope < -0.05:
            return "downtrend"
        else:
            return "stable"

    def detect_anomalies(self, values: List[float], threshold: float = 2.5) -> List[int]:
        """
        Detect anomalies in time series

        Args:
            values: Time series values
            threshold: Standard deviation threshold

        Returns:
            Indices of anomalous values
        """
        mean = np.mean(values)
        std = np.std(values)

        anomalies = []
        for i, val in enumerate(values):
            if abs(val - mean) > threshold * std:
                anomalies.append(i)

        return anomalies
