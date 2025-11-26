/**
 * Content Moderation Model Tests
 */

import { describe, it, expect, beforeAll } from "vitest";

interface ContentModerationModel {
  moderate: (text: string) => Promise<{
    action: "APPROVE" | "REJECT" | "FLAG";
    confidence: number;
  }>;
}

// Mock content moderation model for testing
const createMockContentModerator = (): ContentModerationModel => ({
  moderate: async (text: string) => {
    // Simulate content moderation logic
    const lowerText = text.toLowerCase();

    // Check for harmful content
    const harmfulKeywords = ["hate", "violence", "abuse", "spam"];
    const hasHarmful = harmfulKeywords.some((keyword) => lowerText.includes(keyword));

    if (hasHarmful) {
      return {
        action: "REJECT",
        confidence: 0.95,
      };
    }

    // Check for spam indicators
    const spamIndicators = ["buy now", "click here", "limited offer"];
    const hasSpam = spamIndicators.some((indicator) => lowerText.includes(indicator));

    if (hasSpam) {
      return {
        action: "FLAG",
        confidence: 0.85,
      };
    }

    return {
      action: "APPROVE",
      confidence: 0.9,
    };
  },
});

describe("Content Moderation Model", () => {
  let model: ContentModerationModel;

  beforeAll(() => {
    model = createMockContentModerator();
  });

  it("should reject harmful content", async () => {
    const result = await model.moderate("This is hate speech and violence");

    expect(result.action).toBe("REJECT");
    expect(result.confidence).toBeGreaterThan(0.9);
  });

  it("should flag spam content", async () => {
    const result = await model.moderate("Buy now! Click here for limited offer");

    expect(result.action).toBe("FLAG");
    expect(result.confidence).toBeGreaterThan(0.8);
  });

  it("should approve clean content", async () => {
    const result = await model.moderate("This is a great product, I really enjoyed it!");

    expect(result.action).toBe("APPROVE");
    expect(result.confidence).toBeGreaterThan(0.8);
  });

  it("should return valid confidence scores", async () => {
    const result = await model.moderate("Some random text");

    expect(result.confidence).toBeGreaterThanOrEqual(0);
    expect(result.confidence).toBeLessThanOrEqual(1);
  });

  it("should handle empty strings", async () => {
    const result = await model.moderate("");

    expect(result.action).toBeDefined();
    expect(result.confidence).toBeDefined();
  });

  it("should be case-insensitive", async () => {
    const result1 = await model.moderate("HATE SPEECH");
    const result2 = await model.moderate("hate speech");

    expect(result1.action).toBe(result2.action);
  });
});
