"""
Content Moderation Model
Detects harmful, inappropriate, and policy-violating content
"""

import numpy as np
import pandas as pd
from transformers import pipeline, AutoTokenizer, AutoModelForSequenceClassification
import torch
from typing import Dict, List, Tuple
import joblib
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class ContentModerationModel:
    """Transformer-based Content Moderation Model"""

    def __init__(self, model_name: str = "facebook/roberta-hate-speech-classif-ood"):
        """
        Initialize content moderation model

        Args:
            model_name: HuggingFace model name
        """
        self.model_name = model_name
        self.classifier = pipeline("text-classification", model=model_name)
        self.tokenizer = AutoTokenizer.from_pretrained(model_name)

    def predict(self, text: str) -> Dict[str, float]:
        """
        Classify content

        Args:
            text: Text to classify

        Returns:
            Dictionary with classification scores
        """
        if not text or len(text.strip()) == 0:
            return {"label": "CLEAN", "score": 1.0}

        # Truncate long text
        max_length = 512
        if len(text) > max_length:
            text = text[:max_length]

        try:
            result = self.classifier(text)[0]
            return {"label": result["label"], "score": float(result["score"])}
        except Exception as e:
            logger.error(f"Error classifying text: {e}")
            return {"label": "ERROR", "score": 0.0}

    def batch_predict(self, texts: List[str]) -> List[Dict[str, float]]:
        """
        Classify multiple texts

        Args:
            texts: List of texts to classify

        Returns:
            List of classification results
        """
        results = []
        for text in texts:
            results.append(self.predict(text))
        return results


class ToxicityDetector:
    """Toxicity Detection Model"""

    def __init__(self):
        """Initialize toxicity detector"""
        self.classifier = pipeline("zero-shot-classification", model="facebook/bart-large-mnli")
        self.candidate_labels = [
            "toxic",
            "offensive",
            "spam",
            "hate speech",
            "harassment",
            "violence",
            "clean",
        ]

    def predict(self, text: str) -> Dict[str, float]:
        """
        Detect toxicity in text

        Args:
            text: Text to analyze

        Returns:
            Dictionary with toxicity scores
        """
        if not text or len(text.strip()) == 0:
            return {label: 0.0 for label in self.candidate_labels}

        try:
            result = self.classifier(text, self.candidate_labels)
            scores = dict(zip(result["labels"], result["scores"]))
            return scores
        except Exception as e:
            logger.error(f"Error detecting toxicity: {e}")
            return {label: 0.0 for label in self.candidate_labels}

    def is_toxic(self, text: str, threshold: float = 0.7) -> bool:
        """
        Check if text is toxic

        Args:
            text: Text to check
            threshold: Toxicity threshold

        Returns:
            True if toxic, False otherwise
        """
        scores = self.predict(text)
        toxic_labels = ["toxic", "offensive", "hate speech", "harassment", "violence"]
        max_toxic_score = max(scores.get(label, 0.0) for label in toxic_labels)
        return max_toxic_score >= threshold


class SpamDetector:
    """Spam Detection Model"""

    def __init__(self):
        """Initialize spam detector"""
        self.classifier = pipeline("text-classification", model="mrm8488/bert-tiny-spam-detector")

    def predict(self, text: str) -> Dict[str, float]:
        """
        Detect spam in text

        Args:
            text: Text to analyze

        Returns:
            Dictionary with spam probability
        """
        if not text or len(text.strip()) == 0:
            return {"label": "NOT_SPAM", "score": 1.0}

        try:
            result = self.classifier(text)[0]
            return {"label": result["label"], "score": float(result["score"])}
        except Exception as e:
            logger.error(f"Error detecting spam: {e}")
            return {"label": "ERROR", "score": 0.0}

    def is_spam(self, text: str, threshold: float = 0.7) -> bool:
        """
        Check if text is spam

        Args:
            text: Text to check
            threshold: Spam threshold

        Returns:
            True if spam, False otherwise
        """
        result = self.predict(text)
        return result["label"] == "SPAM" and result["score"] >= threshold


class ComprehensiveContentModerator:
    """Comprehensive Content Moderation combining multiple detectors"""

    def __init__(self):
        """Initialize comprehensive moderator"""
        self.hate_speech_detector = ContentModerationModel()
        self.toxicity_detector = ToxicityDetector()
        self.spam_detector = SpamDetector()

    def moderate(self, text: str) -> Dict[str, any]:
        """
        Comprehensive content moderation

        Args:
            text: Text to moderate

        Returns:
            Dictionary with moderation results
        """
        logger.info(f"Moderating content: {text[:100]}...")

        # Check for hate speech
        hate_speech = self.hate_speech_detector.predict(text)

        # Check for toxicity
        toxicity = self.toxicity_detector.predict(text)

        # Check for spam
        spam = self.spam_detector.predict(text)

        # Determine action
        is_toxic = self.toxicity_detector.is_toxic(text)
        is_spam = self.spam_detector.is_spam(text)

        action = "APPROVE"
        if is_toxic:
            action = "REJECT"
        elif is_spam:
            action = "FLAG"

        return {
            "text": text[:100],
            "action": action,
            "hate_speech": hate_speech,
            "toxicity": toxicity,
            "spam": spam,
            "confidence": max(
                hate_speech.get("score", 0),
                max(toxicity.values()) if toxicity else 0,
                spam.get("score", 0),
            ),
        }

    def batch_moderate(self, texts: List[str]) -> List[Dict[str, any]]:
        """
        Moderate multiple texts

        Args:
            texts: List of texts to moderate

        Returns:
            List of moderation results
        """
        results = []
        for text in texts:
            results.append(self.moderate(text))
        return results
