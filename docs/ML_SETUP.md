# ML Model Setup and Deployment Guide

## Quick Start

### Prerequisites

- Python 3.9+
- Node.js 18+
- pip package manager
- Docker (optional, for containerized deployment)

### Installation

1. **Install Python Dependencies**

```bash
cd ml
pip install -r requirements.txt
```

2. **Start ML Model Server**

```bash
python model_server.py
```

The server will start on `http://localhost:8000`

3. **Verify Server Health**

```bash
curl http://localhost:8000/health
```

Expected response:
```json
{
  "status": "healthy",
  "models": {
    "recommendation": {"status": "initialized"},
    "fraud_detection": {"status": "initialized"},
    "content_moderation": {"status": "initialized"},
    "creator_performance": {"status": "initialized"}
  },
  "timestamp": "2024-11-26T10:30:00Z"
}
```

## Model Training

### Data Preparation

Each model requires specific data formats:

#### Recommendation Model

```python
# interactions.csv
user_id,product_id,rating
user_1,prod_1,5
user_1,prod_2,4
user_2,prod_1,3
...

# products.csv
id,name,category,price,rating,sales
prod_1,Product 1,Category A,29.99,4.5,100
prod_2,Product 2,Category B,49.99,4.2,75
...
```

#### Fraud Detection Model

```python
# transactions.csv
transaction_id,amount,merchant_id,user_id,location,device_id,is_fraud
txn_1,99.99,merchant_1,user_1,US,device_1,0
txn_2,5000.00,merchant_2,user_2,CN,device_2,1
...
```

#### Content Moderation Model

```python
# content.csv
content_id,text,content_type,label
content_1,"Great product!",review,clean
content_2,"Hate speech example",review,harmful
...
```

#### Creator Performance Model

```python
# creators.csv
creator_id,products,followers,avg_rating,days_active,revenue,engagement
creator_1,10,1000,4.5,30,5000,150
creator_2,5,500,4.0,15,2500,100
...
```

### Training Scripts

Create a training script `ml/train_models.py`:

```python
import pandas as pd
from models.recommendation_model import HybridRecommendationModel
from models.fraud_detection_model import EnsembleFraudDetector
from models.content_moderation_model import ComprehensiveContentModerator
from models.creator_performance_model import CreatorPerformanceModel

# Load data
interactions = pd.read_csv('data/interactions.csv')
products = pd.read_csv('data/products.csv')
transactions = pd.read_csv('data/transactions.csv')
creators = pd.read_csv('data/creators.csv')

# Train recommendation model
print("Training recommendation model...")
rec_model = HybridRecommendationModel()
rec_model.fit(interactions, products, ['category', 'price', 'rating'])
rec_model.save('models/recommendation.pkl')

# Train fraud detection model
print("Training fraud detection model...")
fraud_model = EnsembleFraudDetector()
fraud_model.fit(transactions.drop('is_fraud', axis=1), transactions['is_fraud'])
fraud_model.save('models/fraud_detection.pkl')

# Content moderation (pre-trained models, no training needed)
print("Content moderation models are pre-trained")

# Train creator performance model
print("Training creator performance model...")
perf_model = CreatorPerformanceModel()
X = creators[['products', 'followers', 'avg_rating', 'days_active']]
y_revenue = creators['revenue']
y_engagement = creators['engagement']
perf_model.fit(X, y_revenue, y_engagement)
perf_model.save('models/creator_performance.pkl')

print("All models trained successfully!")
```

Run training:
```bash
python ml/train_models.py
```

## Docker Deployment

### Build Docker Image

```dockerfile
# Dockerfile
FROM python:3.11-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements
COPY ml/requirements.txt .

# Install Python dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Copy ML code
COPY ml/ .

# Expose port
EXPOSE 8000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
    CMD curl -f http://localhost:8000/health || exit 1

# Start server
CMD ["python", "model_server.py"]
```

Build and run:
```bash
# Build
docker build -t elixio/ml-server:latest .

# Run
docker run -p 8000:8000 elixio/ml-server:latest
```

## Kubernetes Deployment

### Create ConfigMap for Models

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: ml-models
  namespace: default
data:
  recommendation.pkl: <base64-encoded-model>
  fraud_detection.pkl: <base64-encoded-model>
  creator_performance.pkl: <base64-encoded-model>
```

### Deployment Manifest

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: ml-model-server
  namespace: default
spec:
  replicas: 3
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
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
        imagePullPolicy: Always
        ports:
        - name: http
          containerPort: 8000
          protocol: TCP
        env:
        - name: LOG_LEVEL
          value: "INFO"
        resources:
          requests:
            memory: "2Gi"
            cpu: "1000m"
          limits:
            memory: "4Gi"
            cpu: "2000m"
        livenessProbe:
          httpGet:
            path: /health
            port: http
          initialDelaySeconds: 30
          periodSeconds: 10
          timeoutSeconds: 5
          failureThreshold: 3
        readinessProbe:
          httpGet:
            path: /health
            port: http
          initialDelaySeconds: 10
          periodSeconds: 5
          timeoutSeconds: 3
          failureThreshold: 2
        volumeMounts:
        - name: models
          mountPath: /app/models
      volumes:
      - name: models
        configMap:
          name: ml-models
---
apiVersion: v1
kind: Service
metadata:
  name: ml-model-server
  namespace: default
spec:
  selector:
    app: ml-model-server
  ports:
  - name: http
    port: 8000
    targetPort: http
    protocol: TCP
  type: ClusterIP
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: ml-model-server-hpa
  namespace: default
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: ml-model-server
  minReplicas: 3
  maxReplicas: 10
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
  - type: Resource
    resource:
      name: memory
      target:
        type: Utilization
        averageUtilization: 80
```

Deploy:
```bash
kubectl apply -f k8s/ml-deployment.yaml
```

## Monitoring

### Prometheus Metrics

Add to `monitoring/prometheus.yml`:

```yaml
scrape_configs:
  - job_name: 'ml-model-server'
    static_configs:
      - targets: ['localhost:8000']
    metrics_path: '/metrics'
    scrape_interval: 15s
```

### Grafana Dashboard

Create dashboard for ML metrics:
- Model inference latency
- Prediction accuracy
- Error rates
- Data drift detection
- Model performance trends

## Performance Tuning

### Model Server Optimization

```python
# model_server.py configuration
import uvicorn

# Increase worker count for concurrent requests
uvicorn.run(
    app,
    host="0.0.0.0",
    port=8000,
    workers=4,  # Adjust based on CPU cores
    loop="uvloop",  # Use uvloop for better performance
    http="httptools"  # Use httptools for faster HTTP parsing
)
```

### Caching Strategy

Implement Redis caching for frequent predictions:

```python
import redis

cache = redis.Redis(host='localhost', port=6379, db=0)

# Cache recommendations
cache_key = f"recommendations:{user_id}:{limit}"
cached = cache.get(cache_key)
if cached:
    return json.loads(cached)

# ... compute predictions ...

cache.setex(cache_key, 3600, json.dumps(result))
```

### Batch Processing

Use batch endpoints for bulk operations:

```bash
curl -X POST http://localhost:8000/api/batch-recommend \
  -H "Content-Type: application/json" \
  -d '{
    "requests": [
      {"user_id": "user_1", "n_recommendations": 10},
      {"user_id": "user_2", "n_recommendations": 10}
    ]
  }'
```

## Troubleshooting

### Model Loading Errors

```bash
# Check model file exists
ls -la ml/models/

# Verify model file integrity
python -c "import joblib; joblib.load('ml/models/recommendation.pkl')"
```

### Memory Issues

```bash
# Monitor memory usage
python -m memory_profiler model_server.py

# Reduce batch size
# Implement model quantization
# Use model compression
```

### Slow Inference

```bash
# Profile inference time
python -m cProfile -s cumulative model_server.py

# Check model complexity
# Optimize feature engineering
# Use GPU acceleration (if available)
```

## Integration with Node.js

The ML server is automatically integrated with the Node.js backend through:

1. **ML API Client** (`server/ml-api.ts`)
2. **tRPC Endpoints** (`server/routers/ml.ts`)
3. **Helper Functions** for common ML tasks

No additional configuration needed - just ensure the ML server is running.

## Next Steps

1. Prepare training data
2. Train models using `train_models.py`
3. Start ML server
4. Test endpoints using provided curl examples
5. Deploy to Kubernetes cluster
6. Monitor performance and set up alerts
7. Implement automated retraining pipeline
