"""
Model Monitoring and Retraining Pipeline
Monitors model performance and triggers retraining when needed
"""

import logging
import json
from datetime import datetime, timedelta
from typing import Dict, List, Optional
import numpy as np
import pandas as pd
from dataclasses import dataclass, asdict

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@dataclass
class ModelMetrics:
    """Model performance metrics"""

    model_name: str
    timestamp: str
    accuracy: float
    precision: float
    recall: float
    f1_score: float
    auc_score: Optional[float] = None
    latency_ms: float = 0.0
    throughput: float = 0.0
    error_rate: float = 0.0


@dataclass
class ModelAlert:
    """Model performance alert"""

    model_name: str
    alert_type: str  # 'performance_degradation', 'high_error_rate', 'data_drift'
    severity: str  # 'low', 'medium', 'high', 'critical'
    message: str
    timestamp: str
    metrics: Dict


class ModelMonitor:
    """Monitors model performance and health"""

    def __init__(self, alert_threshold: float = 0.05):
        """
        Initialize model monitor

        Args:
            alert_threshold: Performance degradation threshold
        """
        self.alert_threshold = alert_threshold
        self.metrics_history: Dict[str, List[ModelMetrics]] = {}
        self.alerts: List[ModelAlert] = []
        self.baseline_metrics: Dict[str, ModelMetrics] = {}

    def log_metrics(self, metrics: ModelMetrics):
        """Log model metrics"""
        model_name = metrics.model_name

        if model_name not in self.metrics_history:
            self.metrics_history[model_name] = []

        self.metrics_history[model_name].append(metrics)

        # Check for performance degradation
        if model_name in self.baseline_metrics:
            self._check_performance_degradation(metrics)

        # Set as baseline if first metric
        if model_name not in self.baseline_metrics:
            self.baseline_metrics[model_name] = metrics

        logger.info(f"Logged metrics for {model_name}: F1={metrics.f1_score:.4f}")

    def _check_performance_degradation(self, metrics: ModelMetrics):
        """Check for performance degradation"""
        baseline = self.baseline_metrics[metrics.model_name]

        # Check F1 score degradation
        f1_degradation = baseline.f1_score - metrics.f1_score
        if f1_degradation > self.alert_threshold:
            alert = ModelAlert(
                model_name=metrics.model_name,
                alert_type="performance_degradation",
                severity="high" if f1_degradation > self.alert_threshold * 2 else "medium",
                message=f"F1 score degraded by {f1_degradation:.4f}",
                timestamp=datetime.utcnow().isoformat(),
                metrics=asdict(metrics),
            )
            self.alerts.append(alert)
            logger.warning(f"Performance degradation alert: {alert.message}")

        # Check error rate
        if metrics.error_rate > 0.1:
            alert = ModelAlert(
                model_name=metrics.model_name,
                alert_type="high_error_rate",
                severity="critical" if metrics.error_rate > 0.2 else "high",
                message=f"Error rate {metrics.error_rate:.2%}",
                timestamp=datetime.utcnow().isoformat(),
                metrics=asdict(metrics),
            )
            self.alerts.append(alert)
            logger.warning(f"High error rate alert: {alert.message}")

    def get_recent_metrics(self, model_name: str, hours: int = 24) -> List[ModelMetrics]:
        """Get recent metrics for a model"""
        if model_name not in self.metrics_history:
            return []

        cutoff_time = datetime.utcnow() - timedelta(hours=hours)
        recent = [
            m
            for m in self.metrics_history[model_name]
            if datetime.fromisoformat(m.timestamp) > cutoff_time
        ]

        return recent

    def get_alerts(self, model_name: Optional[str] = None, severity: Optional[str] = None) -> List[ModelAlert]:
        """Get alerts"""
        alerts = self.alerts

        if model_name:
            alerts = [a for a in alerts if a.model_name == model_name]

        if severity:
            alerts = [a for a in alerts if a.severity == severity]

        return alerts

    def should_retrain(self, model_name: str) -> bool:
        """Determine if model should be retrained"""
        alerts = self.get_alerts(model_name, severity="critical")
        if alerts:
            return True

        # Check if performance degraded significantly
        recent_metrics = self.get_recent_metrics(model_name, hours=24)
        if len(recent_metrics) >= 10:
            avg_f1 = np.mean([m.f1_score for m in recent_metrics])
            if model_name in self.baseline_metrics:
                baseline_f1 = self.baseline_metrics[model_name].f1_score
                if baseline_f1 - avg_f1 > self.alert_threshold * 2:
                    return True

        return False


class DataDriftDetector:
    """Detects data distribution drift"""

    def __init__(self, window_size: int = 1000):
        """
        Initialize drift detector

        Args:
            window_size: Number of samples for drift detection
        """
        self.window_size = window_size
        self.reference_data = None
        self.recent_data = []

    def set_reference(self, data: pd.DataFrame):
        """Set reference data distribution"""
        self.reference_data = data
        logger.info(f"Reference data set with {len(data)} samples")

    def add_data(self, data: pd.DataFrame):
        """Add new data for drift detection"""
        self.recent_data.append(data)

        if len(self.recent_data) > self.window_size:
            self.recent_data = self.recent_data[-self.window_size :]

    def detect_drift(self) -> Dict[str, float]:
        """
        Detect data drift using statistical tests

        Returns:
            Dictionary with drift scores per feature
        """
        if self.reference_data is None or len(self.recent_data) == 0:
            return {}

        recent_combined = pd.concat(self.recent_data, ignore_index=True)
        drift_scores = {}

        from scipy.stats import ks_2samp

        for col in self.reference_data.columns:
            if col in recent_combined.columns:
                # Kolmogorov-Smirnov test
                statistic, p_value = ks_2samp(self.reference_data[col], recent_combined[col])
                drift_scores[col] = statistic

        return drift_scores

    def has_significant_drift(self, threshold: float = 0.1) -> bool:
        """Check if significant drift detected"""
        drift_scores = self.detect_drift()
        return any(score > threshold for score in drift_scores.values())


class RetrainingScheduler:
    """Schedules model retraining"""

    def __init__(self):
        """Initialize retraining scheduler"""
        self.retrain_jobs: Dict[str, Dict] = {}
        self.retrain_history: List[Dict] = []

    def schedule_retrain(
        self,
        model_name: str,
        reason: str,
        priority: str = "normal",
        scheduled_time: Optional[datetime] = None,
    ):
        """Schedule model retraining"""
        job_id = f"{model_name}_{datetime.utcnow().timestamp()}"

        job = {
            "job_id": job_id,
            "model_name": model_name,
            "reason": reason,
            "priority": priority,
            "scheduled_time": scheduled_time or datetime.utcnow(),
            "status": "scheduled",
            "created_at": datetime.utcnow(),
        }

        self.retrain_jobs[job_id] = job

        logger.info(f"Scheduled retraining for {model_name}: {reason}")

        return job_id

    def get_pending_jobs(self) -> List[Dict]:
        """Get pending retraining jobs"""
        pending = [job for job in self.retrain_jobs.values() if job["status"] == "scheduled"]
        return sorted(pending, key=lambda x: x["priority"] == "high", reverse=True)

    def mark_job_complete(self, job_id: str, metrics: Dict):
        """Mark retraining job as complete"""
        if job_id in self.retrain_jobs:
            job = self.retrain_jobs[job_id]
            job["status"] = "completed"
            job["completed_at"] = datetime.utcnow()
            job["metrics"] = metrics

            self.retrain_history.append(job)

            logger.info(f"Retraining job {job_id} completed")

    def get_retrain_history(self, model_name: Optional[str] = None) -> List[Dict]:
        """Get retraining history"""
        history = self.retrain_history

        if model_name:
            history = [h for h in history if h["model_name"] == model_name]

        return sorted(history, key=lambda x: x["completed_at"], reverse=True)


class ModelVersionManager:
    """Manages model versions and rollback"""

    def __init__(self):
        """Initialize version manager"""
        self.versions: Dict[str, List[Dict]] = {}
        self.active_versions: Dict[str, str] = {}

    def register_version(
        self,
        model_name: str,
        version_id: str,
        metrics: ModelMetrics,
        model_path: str,
    ):
        """Register new model version"""
        if model_name not in self.versions:
            self.versions[model_name] = []

        version = {
            "version_id": version_id,
            "model_name": model_name,
            "metrics": asdict(metrics),
            "model_path": model_path,
            "created_at": datetime.utcnow().isoformat(),
            "status": "active",
        }

        self.versions[model_name].append(version)
        self.active_versions[model_name] = version_id

        logger.info(f"Registered version {version_id} for {model_name}")

    def get_active_version(self, model_name: str) -> Optional[Dict]:
        """Get active model version"""
        if model_name not in self.active_versions:
            return None

        version_id = self.active_versions[model_name]
        versions = self.versions.get(model_name, [])

        return next((v for v in versions if v["version_id"] == version_id), None)

    def rollback_version(self, model_name: str, version_id: str):
        """Rollback to previous model version"""
        if model_name in self.versions:
            version = next((v for v in self.versions[model_name] if v["version_id"] == version_id), None)
            if version:
                self.active_versions[model_name] = version_id
                logger.info(f"Rolled back {model_name} to version {version_id}")

    def get_version_history(self, model_name: str) -> List[Dict]:
        """Get version history"""
        return self.versions.get(model_name, [])
