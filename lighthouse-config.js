module.exports = {
  extends: 'lighthouse:default',
  settings: {
    emulatedFormFactor: 'desktop',
    skipAudits: [
      'unsized-images',
      'offscreen-images',
      'uses-webp-images',
    ],
    onlyCategories: [
      'performance',
      'accessibility',
      'best-practices',
      'seo',
    ],
  },
  audits: [
    {
      path: 'lighthouse/lighthouse-core/audits/metrics/first-contentful-paint.js',
      options: {
        scorePODR: 1800,
        scoreMedian: 3000,
      },
    },
    {
      path: 'lighthouse/lighthouse-core/audits/metrics/largest-contentful-paint.js',
      options: {
        scorePODR: 2500,
        scoreMedian: 4000,
      },
    },
  ],
};
