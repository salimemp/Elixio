# ML & AI Models Implementation Guide

## Overview

The Elixio marketplace includes comprehensive machine learning and artificial intelligence models for product recommendations, fraud detection, content moderation, and creator performance prediction. This document provides an overview of the ML infrastructure and implementation details.

## Architecture

### Components

1. **ML Model Server** (`ml/model_server.py`)
   - FastAPI-based REST API for model serving
   - Handles inference requests from the Node.js backend
   - Supports batch operations for efficiency
   - Health checks and model statistics endpoints

2. **Models**
   - Product Recommendation Model
   - Fraud Detection Model
   - Content Moderation Model
   - Creator Performance Prediction Model

3. **Monitoring & Retraining** (`ml/model_monitoring.py`)
   - Model performance tracking
   - Data drift detection
   - Automated retraining scheduling
   - Version management and rollback

4. **Node.js Integration** (`server/ml-api.ts`)
   - ML API client for Python backend communication
   - Helper functions for common ML tasks
   - Error handling and fallbacks

## Models

### 1. Product Recommendation Model

**Location:** `ml/models/recommendation_model.py`

**Approach:** Hybrid recommendation system combining:
- **Collaborative Filtering**: Matrix factorization using SGD
- **Content-Based Filtering**: Cosine similarity on product features

**Features:**
- User-product interaction matrix
- Latent factor learning
- Product similarity computation
- Personalized recommendations

**Usage:**
```python
from models.recommendation_model import HybridRecommendationModel

model = HybridRecommendationModel(cf_weight=0.6, cb_weight=0.4)
model.fit(interactions_df, products_df, feature_columns)
recommendations = model.predict(user_id, n_recommendations=10)
```

### 2. Fraud Detection Model

**Location:** `ml/models/fraud_detection_model.py`

**Approach:** Ensemble learning combining:
- XGBoost classifier
- Random Forest classifier
- Gradient Boosting classifier

**Features:**
- Transaction amount analysis
- Merchant risk scoring
- Device fingerprinting
- Location-based anomaly detection
- User behavior patterns

**Usage:**
```python
from models.fraud_detection_model import EnsembleFraudDetector

detector = EnsembleFraudDetector()
detector.fit(X_train, y_train)
predictions, probabilities = detector.predict(X_test)
```

### 3. Content Moderation Model

**Location:** `ml/models/content_moderation_model.py`

**Approach:** Multi-model NLP system using:
- Transformer-based hate speech detection
- Zero-shot classification for toxicity
- Spam detection model

**Features:**
- Hate speech detection
- Toxicity scoring
- Spam classification
- Offensive content identification
- Harassment detection

**Usage:**
```python
from models.content_moderation_model import ComprehensiveContentModerator

moderator = ComprehensiveContentModerator()
result = moderator.moderate(text)
# Returns: {action: 'APPROVE'|'REJECT'|'FLAG', confidence: float}
```

### 4. Creator Performance Prediction Model

**Location:** `ml/models/creator_performance_model.py`

**Approach:** Multi-task learning with:
- Gradient Boosting for revenue prediction
- Random Forest for engagement prediction
- Linear regression for growth rate
- Churn prediction model

**Features:**
- Revenue forecasting
- Engagement metrics prediction
- Growth rate calculation
- Churn risk assessment
- Time series forecasting

**Usage:**
```python
from models.creator_performance_model import CreatorPerformanceModel

model = CreatorPerformanceModel()
model.fit(X_train, y_revenue, y_engagement)
revenue = model.predict_revenue(X_test)
engagement = model.predict_engagement(X_test)
growth = model.predict_growth_rate(X_test)
```

## Model Serving

### FastAPI Server

The ML model server runs as a separate service and exposes REST endpoints:

**Endpoints:**

- `GET /health` - Server health check
- `POST /api/recommend` - Get product recommendations
- `POST /api/detect-fraud` - Detect fraudulent transactions
- `POST /api/moderate-content` - Moderate user content
- `POST /api/predict-creator-performance` - Predict creator metrics
- `POST /api/batch-recommend` - Batch recommendations
- `POST /api/batch-moderate` - Batch content moderation
- `POST /api/reload-models` - Reload all models
- `GET /api/model-stats/{model_name}` - Get model statistics

**Starting the Server:**

```bash
cd ml
pip install -r requirements.txt
python model_server.py
```

The server will start on `http://localhost:8000`

## Node.js Integration

### ML API Client

The `server/ml-api.ts` module provides a TypeScript client for the Python ML server:

```typescript
import { mlApiClient } from "./ml-api";

// Get recommendations
const recommendations = await mlApiClient.getRecommendations(userId, 10);

// Detect fraud
const fraud = await mlApiClient.detectFraud(
  transactionId,
  amount,
  merchantId,
  userId,
  location,
  deviceId
);

// Moderate content
const moderation = await mlApiClient.moderateContent(contentId, text);

// Predict creator performance
const performance = await mlApiClient.predictCreatorPerformance(creatorId, metrics);
```

### tRPC Endpoints

ML functionality is exposed through tRPC procedures in `server/routers/ml.ts`:

```typescript
// Get personalized recommendations
trpc.ml.getRecommendations.useQuery({ limit: 10 });

// Check fraud risk
trpc.ml.checkFraudRisk.useMutation({
  transactionId: "txn_123",
  amount: 99.99,
  merchantId: "merchant_1",
  location: "US",
  deviceId: "device_1",
});

// Moderate content
trpc.ml.moderateContent.useMutation({
  contentId: "content_1",
  text: "Great product!",
  contentType: "review",
});

// Get creator insights
trpc.ml.getCreatorInsights.useQuery({
  creatorId: "creator_1",
  metrics: { products: 10, followers: 1000 },
});
```

## Monitoring & Retraining

### Model Monitoring

The `model_monitoring.py` module provides:

**ModelMonitor:**
- Tracks model performance metrics
- Detects performance degradation
- Monitors error rates
- Generates alerts

**DataDriftDetector:**
- Detects distribution shifts in input data
- Uses Kolmogorov-Smirnov test
- Triggers retraining when drift detected

**RetrainingScheduler:**
- Schedules model retraining jobs
- Manages job priority
- Tracks retraining history

**ModelVersionManager:**
- Manages model versions
- Supports rollback to previous versions
- Tracks version metrics

### Usage

```python
from model_monitoring import (
    ModelMonitor,
    DataDriftDetector,
    RetrainingScheduler,
    ModelVersionManager,
)

# Monitor performance
monitor = ModelMonitor(alert_threshold=0.05)
monitor.log_metrics(metrics)

if monitor.should_retrain("recommendation"):
    # Trigger retraining
    pass

# Detect data drift
drift_detector = DataDriftDetector()
drift_detector.set_reference(reference_data)
drift_detector.add_data(new_data)
if drift_detector.has_significant_drift():
    # Trigger retraining
    pass

# Schedule retraining
scheduler = RetrainingScheduler()
job_id = scheduler.schedule_retrain(
    "recommendation",
    reason="Performance degradation",
    priority="high"
)

# Manage versions
version_manager = ModelVersionManager()
version_manager.register_version("recommendation", "v1.0.0", metrics, model_path)
version_manager.rollback_version("recommendation", "v0.9.9")
```

## Testing

### Unit Tests

Comprehensive test suites are provided for each model:

- `ml/models/__tests__/recommendation_model.test.ts`
- `ml/models/__tests__/fraud_detection_model.test.ts`
- `ml/models/__tests__/content_moderation_model.test.ts`
- `ml/models/__tests__/creator_performance_model.test.ts`
- `ml/models/__tests__/ml-api.test.ts`

**Running Tests:**

```bash
npm run test -- ml/models/__tests__
```

### Test Coverage

- Recommendation accuracy and ranking
- Fraud detection precision and recall
- Content moderation action correctness
- Creator performance prediction accuracy
- API client functionality
- Error handling and edge cases

## Performance Considerations

### Optimization Strategies

1. **Model Caching**: Cache model predictions for frequently accessed users
2. **Batch Processing**: Use batch endpoints for multiple predictions
3. **Asynchronous Processing**: Use background jobs for expensive operations
4. **Model Quantization**: Reduce model size for faster inference
5. **Distributed Inference**: Scale model server horizontally

### Latency Targets

- Recommendations: < 500ms
- Fraud detection: < 200ms
- Content moderation: < 1000ms
- Creator performance: < 500ms

## Deployment

### Docker Setup

```dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY ml/requirements.txt .
RUN pip install -r requirements.txt

COPY ml/ .

CMD ["python", "model_server.py"]
```

### Kubernetes Deployment

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: ml-model-server
spec:
  replicas: 3
  selector:
    matchLabels:
      app: ml-model-server
  template:
    metadata:
      labels:
        app: ml-model-server
    spec:
      containers:
      - name: ml-server
        image: elixio/ml-server:latest
        ports:
        - containerPort: 8000
        resources:
          requests:
            memory: "2Gi"
            cpu: "1"
          limits:
            memory: "4Gi"
            cpu: "2"
        livenessProbe:
          httpGet:
            path: /health
            port: 8000
          initialDelaySeconds: 30
          periodSeconds: 10
```

## Configuration

### Environment Variables

```bash
# ML Server Configuration
ML_SERVER_URL=http://localhost:8000
ML_SERVER_TIMEOUT=30000

# Model Configuration
RECOMMENDATION_MODEL_PATH=/models/recommendation.pkl
FRAUD_DETECTION_MODEL_PATH=/models/fraud_detection.pkl
CONTENT_MODERATION_MODEL_PATH=/models/content_moderation.pkl
CREATOR_PERFORMANCE_MODEL_PATH=/models/creator_performance.pkl

# Monitoring Configuration
MODEL_ALERT_THRESHOLD=0.05
DATA_DRIFT_THRESHOLD=0.1
```

## Future Enhancements

1. **Deep Learning Models**: Implement neural networks for improved accuracy
2. **Real-time Learning**: Update models with streaming data
3. **Explainability**: Add SHAP values and feature importance
4. **A/B Testing**: Implement multi-armed bandit for model selection
5. **Federated Learning**: Train models on distributed data
6. **AutoML**: Automated hyperparameter tuning
7. **Model Compression**: Quantization and pruning for edge deployment
8. **Interpretability Dashboard**: Visualize model decisions

## Troubleshooting

### Common Issues

**ML Server Not Responding**
- Check if server is running: `curl http://localhost:8000/health`
- Check logs for errors
- Verify network connectivity

**Slow Predictions**
- Check model server load
- Consider using batch endpoints
- Implement caching layer

**Poor Model Performance**
- Check data quality
- Retrain with recent data
- Adjust model hyperparameters

**Data Drift Detected**
- Review data distribution changes
- Trigger model retraining
- Update feature engineering

## References

- [Scikit-learn Documentation](https://scikit-learn.org/)
- [XGBoost Documentation](https://xgboost.readthedocs.io/)
- [Transformers Library](https://huggingface.co/transformers/)
- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [MLflow Documentation](https://mlflow.org/)
