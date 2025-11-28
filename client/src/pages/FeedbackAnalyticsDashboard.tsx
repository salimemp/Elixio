import { useEffect, useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  TrendingUp,
  TrendingDown,
  ThumbsUp,
  ThumbsDown,
  Star,
  Activity,
  Zap,
  AlertCircle,
  Download,
} from "lucide-react";
import { toast } from "sonner";

interface FeedbackMetrics {
  totalFeedback: number;
  helpfulCount: number;
  notHelpfulCount: number;
  avgRelevance: number;
  helpfulPercentage: number;
}

interface TrendData {
  date: string;
  helpful: number;
  notHelpful: number;
  avgRelevance: number;
}

interface RecommendationTypeMetrics {
  type: string;
  helpful: number;
  notHelpful: number;
  avgRelevance: number;
}

interface ModelImprovementMetrics {
  metric: string;
  baseline: number;
  current: number;
  improvement: number;
}

/**
 * Feedback Analytics Dashboard Component
 * Displays recommendation feedback trends and model improvement metrics
 */
export default function FeedbackAnalyticsDashboard() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState("overview");
  const [isLoading, setIsLoading] = useState(true);

  // tRPC queries
  const feedbackMetricsQuery = trpc.dashboards.getFeedbackMetrics.useQuery(
    {},
    { enabled: isAuthenticated }
  );

  const feedbackTrendsQuery = trpc.dashboards.getFeedbackTrends.useQuery(
    { days: 30 },
    { enabled: isAuthenticated }
  );

  useEffect(() => {
    if (!isAuthenticated) {
      setLocation("/");
      return;
    }
  }, [isAuthenticated, setLocation]);

  useEffect(() => {
    if (feedbackMetricsQuery.data && feedbackTrendsQuery.data) {
      setIsLoading(false);
    }
  }, [feedbackMetricsQuery.data, feedbackTrendsQuery.data]);

  // Mock data for demonstration
  const metrics: FeedbackMetrics = {
    totalFeedback: 1247,
    helpfulCount: 892,
    notHelpfulCount: 355,
    avgRelevance: 4.2,
    helpfulPercentage: 71.5,
  };

  const trendData: TrendData[] = [
    { date: "Day 1", helpful: 45, notHelpful: 12, avgRelevance: 3.8 },
    { date: "Day 2", helpful: 52, notHelpful: 15, avgRelevance: 3.9 },
    { date: "Day 3", helpful: 48, notHelpful: 10, avgRelevance: 4.0 },
    { date: "Day 4", helpful: 61, notHelpful: 18, avgRelevance: 4.1 },
    { date: "Day 5", helpful: 58, notHelpful: 14, avgRelevance: 4.2 },
    { date: "Day 6", helpful: 65, notHelpful: 16, avgRelevance: 4.3 },
    { date: "Day 7", helpful: 63, notHelpful: 20, avgRelevance: 4.2 },
  ];

  const recommendationMetrics: RecommendationTypeMetrics[] = [
    {
      type: "Collaborative",
      helpful: 245,
      notHelpful: 65,
      avgRelevance: 4.3,
    },
    { type: "Content-Based", helpful: 312, notHelpful: 98, avgRelevance: 4.1 },
    { type: "Hybrid", helpful: 198, notHelpful: 72, avgRelevance: 4.4 },
    { type: "Trending", helpful: 137, notHelpful: 120, avgRelevance: 3.8 },
  ];

  const modelMetrics: ModelImprovementMetrics[] = [
    {
      metric: "Recommendation Accuracy",
      baseline: 0.76,
      current: 0.84,
      improvement: 8,
    },
    {
      metric: "User Satisfaction",
      baseline: 0.68,
      current: 0.79,
      improvement: 11,
    },
    {
      metric: "Relevance Score",
      baseline: 3.8,
      current: 4.2,
      improvement: 10.5,
    },
    {
      metric: "Click-Through Rate",
      baseline: 0.42,
      current: 0.58,
      improvement: 38,
    },
  ];

  const feedbackDistribution = [
    { name: "Helpful", value: metrics.helpfulCount, color: "#10b981" },
    { name: "Not Helpful", value: metrics.notHelpfulCount, color: "#ef4444" },
  ];

  const handleExportData = () => {
    const data = {
      metrics,
      trends: trendData,
      recommendations: recommendationMetrics,
      modelImprovements: modelMetrics,
      exportDate: new Date().toISOString(),
    };

    const element = document.createElement("a");
    element.setAttribute(
      "href",
      "data:text/plain;charset=utf-8," + encodeURIComponent(JSON.stringify(data, null, 2))
    );
    element.setAttribute("download", `feedback-analytics-${Date.now()}.json`);
    element.style.display = "none";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    toast.success("Analytics data exported");
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Activity className="w-8 h-8 text-purple-400" />
              <h1 className="text-4xl font-bold text-white">Feedback Analytics</h1>
            </div>
            <Button
              onClick={handleExportData}
              className="bg-purple-600 hover:bg-purple-700 text-white"
            >
              <Download className="w-4 h-4 mr-2" />
              Export Data
            </Button>
          </div>
          <p className="text-slate-400">
            Track recommendation feedback trends and monitor model improvement metrics
          </p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="bg-slate-800 border-slate-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm mb-1">Total Feedback</p>
                <p className="text-3xl font-bold text-white">{metrics.totalFeedback}</p>
                <p className="text-xs text-slate-500 mt-1">Last 30 days</p>
              </div>
              <Activity className="w-8 h-8 text-blue-400" />
            </div>
          </Card>

          <Card className="bg-slate-800 border-slate-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm mb-1">Helpful Rate</p>
                <p className="text-3xl font-bold text-green-400">
                  {metrics.helpfulPercentage.toFixed(1)}%
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  {metrics.helpfulCount} helpful
                </p>
              </div>
              <ThumbsUp className="w-8 h-8 text-green-400" />
            </div>
          </Card>

          <Card className="bg-slate-800 border-slate-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm mb-1">Avg Relevance</p>
                <p className="text-3xl font-bold text-yellow-400">
                  {metrics.avgRelevance.toFixed(1)}/5
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  {metrics.avgRelevance > 4 ? "Excellent" : "Good"}
                </p>
              </div>
              <Star className="w-8 h-8 text-yellow-400" />
            </div>
          </Card>

          <Card className="bg-slate-800 border-slate-700 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-400 text-sm mb-1">Not Helpful</p>
                <p className="text-3xl font-bold text-red-400">
                  {metrics.notHelpfulCount}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  {(100 - metrics.helpfulPercentage).toFixed(1)}%
                </p>
              </div>
              <ThumbsDown className="w-8 h-8 text-red-400" />
            </div>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="bg-slate-700 mb-6">
            <TabsTrigger value="overview" className="text-slate-300">
              <TrendingUp className="w-4 h-4 mr-2" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="trends" className="text-slate-300">
              <Activity className="w-4 h-4 mr-2" />
              Trends
            </TabsTrigger>
            <TabsTrigger value="recommendations" className="text-slate-300">
              <Zap className="w-4 h-4 mr-2" />
              By Type
            </TabsTrigger>
            <TabsTrigger value="improvements" className="text-slate-300">
              <TrendingUp className="w-4 h-4 mr-2" />
              Model Improvements
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Feedback Distribution */}
              <Card className="bg-slate-800 border-slate-700 p-6">
                <h3 className="text-white font-semibold mb-4">Feedback Distribution</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={feedbackDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value, percent }) =>
                        `${name}: ${value} (${(percent * 100).toFixed(0)}%)`
                      }
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {feedbackDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) => value}
                      contentStyle={{
                        backgroundColor: "#1e293b",
                        border: "1px solid #475569",
                        borderRadius: "8px",
                      }}
                      labelStyle={{ color: "#e2e8f0" }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </Card>

              {/* Key Insights */}
              <Card className="bg-slate-800 border-slate-700 p-6">
                <h3 className="text-white font-semibold mb-4">Key Insights</h3>
                <div className="space-y-4">
                  <div className="flex items-start gap-3 p-3 bg-green-500/10 rounded-lg border border-green-500/30">
                    <TrendingUp className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-green-300 font-medium text-sm">
                        Positive Trend
                      </p>
                      <p className="text-green-200 text-xs">
                        Helpful rate increased 8.2% over last 7 days
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 bg-blue-500/10 rounded-lg border border-blue-500/30">
                    <Star className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-blue-300 font-medium text-sm">
                        Strong Relevance
                      </p>
                      <p className="text-blue-200 text-xs">
                        Average relevance score of 4.2/5 indicates high-quality recommendations
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 bg-purple-500/10 rounded-lg border border-purple-500/30">
                    <Zap className="w-5 h-5 text-purple-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-purple-300 font-medium text-sm">
                        Model Performance
                      </p>
                      <p className="text-purple-200 text-xs">
                        Recommendation accuracy improved to 84% with latest model
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 bg-yellow-500/10 rounded-lg border border-yellow-500/30">
                    <AlertCircle className="w-5 h-5 text-yellow-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-yellow-300 font-medium text-sm">
                        Attention Needed
                      </p>
                      <p className="text-yellow-200 text-xs">
                        Trending recommendations have lower relevance (3.8/5)
                      </p>
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </TabsContent>

          {/* Trends Tab */}
          <TabsContent value="trends" className="space-y-6">
            <Card className="bg-slate-800 border-slate-700 p-6">
              <h3 className="text-white font-semibold mb-4">Feedback Trends (Last 7 Days)</h3>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
                  <XAxis dataKey="date" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1e293b",
                      border: "1px solid #475569",
                      borderRadius: "8px",
                    }}
                    labelStyle={{ color: "#e2e8f0" }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="helpful"
                    stroke="#10b981"
                    strokeWidth={2}
                    dot={{ fill: "#10b981" }}
                  />
                  <Line
                    type="monotone"
                    dataKey="notHelpful"
                    stroke="#ef4444"
                    strokeWidth={2}
                    dot={{ fill: "#ef4444" }}
                  />
                  <Line
                    type="monotone"
                    dataKey="avgRelevance"
                    stroke="#f59e0b"
                    strokeWidth={2}
                    dot={{ fill: "#f59e0b" }}
                    yAxisId="right"
                  />
                </LineChart>
              </ResponsiveContainer>
            </Card>
          </TabsContent>

          {/* Recommendations Tab */}
          <TabsContent value="recommendations" className="space-y-6">
            <Card className="bg-slate-800 border-slate-700 p-6">
              <h3 className="text-white font-semibold mb-4">
                Feedback by Recommendation Type
              </h3>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={recommendationMetrics}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
                  <XAxis dataKey="type" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1e293b",
                      border: "1px solid #475569",
                      borderRadius: "8px",
                    }}
                    labelStyle={{ color: "#e2e8f0" }}
                  />
                  <Legend />
                  <Bar dataKey="helpful" fill="#10b981" />
                  <Bar dataKey="notHelpful" fill="#ef4444" />
                </BarChart>
              </ResponsiveContainer>
            </Card>

            {/* Recommendation Type Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {recommendationMetrics.map((rec) => (
                <Card key={rec.type} className="bg-slate-800 border-slate-700 p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-white font-medium">{rec.type}</h4>
                    <span className="text-yellow-400 text-sm font-semibold">
                      {rec.avgRelevance.toFixed(1)}/5
                    </span>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Helpful</span>
                      <span className="text-green-400 font-medium">{rec.helpful}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Not Helpful</span>
                      <span className="text-red-400 font-medium">{rec.notHelpful}</span>
                    </div>
                    <div className="w-full bg-slate-700 rounded-full h-2 mt-2">
                      <div
                        className="bg-green-500 h-2 rounded-full"
                        style={{
                          width: `${
                            (rec.helpful / (rec.helpful + rec.notHelpful)) * 100
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Model Improvements Tab */}
          <TabsContent value="improvements" className="space-y-6">
            <Card className="bg-slate-800 border-slate-700 p-6">
              <h3 className="text-white font-semibold mb-4">Model Performance Improvements</h3>
              <div className="space-y-4">
                {modelMetrics.map((metric) => (
                  <div key={metric.metric} className="p-4 bg-slate-700/50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-white font-medium">{metric.metric}</h4>
                      <div className="flex items-center gap-2">
                        <span className="text-green-400 font-semibold">
                          +{metric.improvement.toFixed(1)}%
                        </span>
                        <TrendingUp className="w-4 h-4 text-green-400" />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4 mb-3">
                      <div>
                        <p className="text-xs text-slate-400 mb-1">Baseline</p>
                        <p className="text-lg font-bold text-slate-300">
                          {metric.baseline.toFixed(2)}
                        </p>
                      </div>
                      <div className="flex items-center justify-center">
                        <TrendingUp className="w-5 h-5 text-green-400" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-400 mb-1">Current</p>
                        <p className="text-lg font-bold text-green-400">
                          {metric.current.toFixed(2)}
                        </p>
                      </div>
                    </div>

                    <div className="w-full bg-slate-600 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-green-500 to-emerald-400 h-2 rounded-full"
                        style={{
                          width: `${(metric.current / Math.max(metric.baseline, metric.current)) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
