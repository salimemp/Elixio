import { useEffect, useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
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
  AlertTriangle,
  Lightbulb,
  Target,
  Users,
  DollarSign,
  Eye,
  ArrowRight,
  CheckCircle,
} from "lucide-react";
import { useLocation } from "wouter";

interface CreatorMetrics {
  totalProducts: number;
  totalFollowers: number;
  avgProductRating: number;
  totalRevenue: number;
  totalSales: number;
  predictedRevenue: number;
  predictedEngagement: number;
  growthRate: number;
  churnRisk: number;
  conversionRate: number;
  avgOrderValue: number;
}

interface Insight {
  id: string;
  type:
    | "revenue_optimization"
    | "product_recommendation"
    | "pricing_suggestion"
    | "churn_warning"
    | "growth_opportunity"
    | "audience_insight";
  title: string;
  description: string;
  actionItems: string[];
  priority: "low" | "medium" | "high" | "critical";
  estimatedImpact: string;
}

interface ChartData {
  name: string;
  value: number;
  predicted?: number;
}

export default function CreatorPerformanceInsights() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [metrics, setMetrics] = useState<CreatorMetrics | null>(null);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [acknowledgedInsights, setAcknowledgedInsights] = useState<Set<string>>(
    new Set()
  );

  // Mock data
  useEffect(() => {
    if (isAuthenticated && user?.isCreator) {
      const mockMetrics: CreatorMetrics = {
        totalProducts: 12,
        totalFollowers: 1250,
        avgProductRating: 4.5,
        totalRevenue: 45000,
        totalSales: 320,
        predictedRevenue: 52000,
        predictedEngagement: 1850,
        growthRate: 15.5,
        churnRisk: 0.12,
        conversionRate: 8.5,
        avgOrderValue: 140.63,
      };

      const mockInsights: Insight[] = [
        {
          id: "insight_1",
          type: "revenue_optimization",
          title: "Optimize Pricing Strategy",
          description:
            "Based on your sales data, increasing prices by 10-15% could increase revenue by $5,200 without significantly impacting conversion rates.",
          actionItems: [
            "Review competitor pricing",
            "Test price increases on top performers",
            "Monitor conversion rate impact",
          ],
          priority: "high",
          estimatedImpact: "+$5,200/month",
        },
        {
          id: "insight_2",
          type: "product_recommendation",
          title: "Launch Bundle Products",
          description:
            "Your top 3 products are frequently purchased together. Creating bundles could increase average order value by 25%.",
          actionItems: [
            "Identify frequently co-purchased products",
            "Create 2-3 bundle offerings",
            "Promote bundles in product descriptions",
          ],
          priority: "high",
          estimatedImpact: "+$3,500/month",
        },
        {
          id: "insight_3",
          type: "churn_warning",
          title: "Engagement Declining",
          description:
            "Your engagement metrics show a 12% decline over the last 30 days. Consider increasing content updates and community interaction.",
          actionItems: [
            "Post more frequent updates",
            "Engage with customer reviews",
            "Launch new products",
          ],
          priority: "critical",
          estimatedImpact: "Prevent $2,100 revenue loss",
        },
        {
          id: "insight_4",
          type: "growth_opportunity",
          title: "Expand to New Category",
          description:
            "Market analysis suggests strong demand in the 'productivity tools' category. Your audience shows 35% interest.",
          actionItems: [
            "Research market demand",
            "Develop 2-3 products",
            "Launch category",
          ],
          priority: "medium",
          estimatedImpact: "+$8,000/month",
        },
        {
          id: "insight_5",
          type: "audience_insight",
          title: "Geographic Expansion",
          description:
            "Your products are popular in EU markets but underperforming in APAC. Localization could unlock 40% growth.",
          actionItems: [
            "Localize product descriptions",
            "Translate marketing materials",
            "Target APAC regions",
          ],
          priority: "medium",
          estimatedImpact: "+$18,000/month",
        },
      ];

      setMetrics(mockMetrics);
      setInsights(mockInsights);
      setIsLoading(false);
    } else if (isAuthenticated && !user?.isCreator) {
      setLocation("/");
    }
  }, [isAuthenticated, user, setLocation]);

  const revenueData: ChartData[] = [
    { name: "Week 1", value: 8000, predicted: 9000 },
    { name: "Week 2", value: 9500, predicted: 10200 },
    { name: "Week 3", value: 10200, predicted: 11000 },
    { name: "Week 4", value: 11000, predicted: 12500 },
    { name: "Week 5", value: 12000, predicted: 13800 },
    { name: "Week 6", value: 13200, predicted: 14500 },
  ];

  const productPerformance: ChartData[] = [
    { name: "Product A", value: 4500 },
    { name: "Product B", value: 3200 },
    { name: "Product C", value: 2800 },
    { name: "Product D", value: 2100 },
    { name: "Others", value: 1400 },
  ];

  const COLORS = ["#a855f7", "#ec4899", "#f59e0b", "#10b981", "#3b82f6"];

  const handleAcknowledgeInsight = (insightId: string) => {
    setAcknowledgedInsights((prev) => new Set(prev).add(insightId));
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "critical":
        return "bg-red-500/20 border-red-500/30 text-red-400";
      case "high":
        return "bg-orange-500/20 border-orange-500/30 text-orange-400";
      case "medium":
        return "bg-yellow-500/20 border-yellow-500/30 text-yellow-400";
      case "low":
        return "bg-green-500/20 border-green-500/30 text-green-400";
      default:
        return "bg-purple-500/20 border-purple-500/30 text-purple-400";
    }
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case "revenue_optimization":
        return <DollarSign className="w-5 h-5" />;
      case "product_recommendation":
        return <Target className="w-5 h-5" />;
      case "pricing_suggestion":
        return <TrendingUp className="w-5 h-5" />;
      case "churn_warning":
        return <AlertTriangle className="w-5 h-5" />;
      case "growth_opportunity":
        return <Lightbulb className="w-5 h-5" />;
      case "audience_insight":
        return <Users className="w-5 h-5" />;
      default:
        return <Lightbulb className="w-5 h-5" />;
    }
  };

  if (!isAuthenticated || !user?.isCreator) {
    return null;
  }

  if (isLoading || !metrics) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-purple-300">Loading your insights...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">
            Performance Insights & Predictions
          </h1>
          <p className="text-purple-200">
            AI-powered recommendations to grow your business
          </p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="bg-white/10 border-purple-500/30 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-300 text-sm font-semibold mb-1">
                  Total Revenue
                </p>
                <p className="text-3xl font-bold text-white">
                  ${(metrics.totalRevenue / 1000).toFixed(1)}K
                </p>
                <p className="text-xs text-green-400 mt-1 flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" />
                  {metrics.growthRate.toFixed(1)}% growth
                </p>
              </div>
              <DollarSign className="w-8 h-8 text-purple-400" />
            </div>
          </Card>

          <Card className="bg-white/10 border-purple-500/30 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-300 text-sm font-semibold mb-1">
                  Total Sales
                </p>
                <p className="text-3xl font-bold text-white">
                  {metrics.totalSales}
                </p>
                <p className="text-xs text-purple-300 mt-1">
                  Avg: ${metrics.avgOrderValue.toFixed(2)}
                </p>
              </div>
              <Eye className="w-8 h-8 text-purple-400" />
            </div>
          </Card>

          <Card className="bg-white/10 border-purple-500/30 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-300 text-sm font-semibold mb-1">
                  Followers
                </p>
                <p className="text-3xl font-bold text-white">
                  {metrics.totalFollowers}
                </p>
                <p className="text-xs text-purple-300 mt-1">
                  Rating: {metrics.avgProductRating.toFixed(1)}/5
                </p>
              </div>
              <Users className="w-8 h-8 text-purple-400" />
            </div>
          </Card>

          <Card className="bg-white/10 border-purple-500/30 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-300 text-sm font-semibold mb-1">
                  Predicted Revenue
                </p>
                <p className="text-3xl font-bold text-white">
                  ${(metrics.predictedRevenue / 1000).toFixed(1)}K
                </p>
                <p className="text-xs text-green-400 mt-1">
                  Next 30 days
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-green-400" />
            </div>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="insights" className="space-y-6">
          <TabsList className="bg-white/10 border border-purple-500/30">
            <TabsTrigger
              value="insights"
              className="text-purple-300 data-[state=active]:text-white"
            >
              <Lightbulb className="w-4 h-4 mr-2" />
              Actionable Insights
            </TabsTrigger>
            <TabsTrigger
              value="analytics"
              className="text-purple-300 data-[state=active]:text-white"
            >
              <TrendingUp className="w-4 h-4 mr-2" />
              Analytics
            </TabsTrigger>
            <TabsTrigger
              value="predictions"
              className="text-purple-300 data-[state=active]:text-white"
            >
              <Target className="w-4 h-4 mr-2" />
              Predictions
            </TabsTrigger>
          </TabsList>

          {/* Insights Tab */}
          <TabsContent value="insights" className="space-y-4">
            {insights.length > 0 ? (
              insights.map((insight) => (
                <Card
                  key={insight.id}
                  className={`border ${getPriorityColor(insight.priority)} p-6 transition-all duration-300`}
                >
                  <div className="flex items-start gap-4">
                    <div className="mt-1">{getInsightIcon(insight.type)}</div>

                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="font-semibold text-white text-lg mb-1">
                            {insight.title}
                          </h3>
                          <p className="text-sm text-purple-200 mb-3">
                            {insight.description}
                          </p>
                        </div>
                        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-white/10 text-purple-300 whitespace-nowrap">
                          {insight.estimatedImpact}
                        </span>
                      </div>

                      {/* Action Items */}
                      <div className="mb-4">
                        <p className="text-xs font-semibold text-purple-300 mb-2">
                          ACTION ITEMS:
                        </p>
                        <ul className="space-y-1">
                          {insight.actionItems.map((item, idx) => (
                            <li
                              key={idx}
                              className="text-sm text-purple-200 flex items-center gap-2"
                            >
                              <ArrowRight className="w-3 h-3 text-purple-400" />
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Acknowledge Button */}
                      {!acknowledgedInsights.has(insight.id) && (
                        <Button
                          size="sm"
                          className="bg-purple-600 hover:bg-purple-700 text-white"
                          onClick={() => handleAcknowledgeInsight(insight.id)}
                        >
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Got it
                        </Button>
                      )}
                      {acknowledgedInsights.has(insight.id) && (
                        <span className="text-xs text-green-400 flex items-center gap-1">
                          <CheckCircle className="w-4 h-4" />
                          Acknowledged
                        </span>
                      )}
                    </div>
                  </div>
                </Card>
              ))
            ) : (
              <Card className="bg-white/10 border-purple-500/30 p-6 text-center">
                <p className="text-purple-300">No insights available yet</p>
              </Card>
            )}
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            {/* Revenue Trend */}
            <Card className="bg-white/10 border-purple-500/30 p-6">
              <h3 className="text-lg font-semibold text-white mb-4">
                Revenue Trend (Actual vs Predicted)
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#6b7280" />
                  <XAxis stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1f2937",
                      border: "1px solid #4b5563",
                    }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke="#a855f7"
                    name="Actual Revenue"
                    strokeWidth={2}
                  />
                  <Line
                    type="monotone"
                    dataKey="predicted"
                    stroke="#10b981"
                    name="Predicted Revenue"
                    strokeWidth={2}
                    strokeDasharray="5 5"
                  />
                </LineChart>
              </ResponsiveContainer>
            </Card>

            {/* Product Performance */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="bg-white/10 border-purple-500/30 p-6">
                <h3 className="text-lg font-semibold text-white mb-4">
                  Top Products by Revenue
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={productPerformance}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#6b7280" />
                    <XAxis stroke="#9ca3af" />
                    <YAxis stroke="#9ca3af" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#1f2937",
                        border: "1px solid #4b5563",
                      }}
                    />
                    <Bar dataKey="value" fill="#a855f7" name="Revenue" />
                  </BarChart>
                </ResponsiveContainer>
              </Card>

              <Card className="bg-white/10 border-purple-500/30 p-6">
                <h3 className="text-lg font-semibold text-white mb-4">
                  Product Distribution
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={productPerformance}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: $${value}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {COLORS.map((color, index) => (
                        <Cell key={`cell-${index}`} fill={color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#1f2937",
                        border: "1px solid #4b5563",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </Card>
            </div>
          </TabsContent>

          {/* Predictions Tab */}
          <TabsContent value="predictions" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="bg-white/10 border-purple-500/30 p-6">
                <h3 className="text-lg font-semibold text-white mb-4">
                  Revenue Forecast
                </h3>
                <div className="space-y-4">
                  <div>
                    <p className="text-purple-300 text-sm mb-2">
                      Predicted Monthly Revenue
                    </p>
                    <p className="text-3xl font-bold text-white">
                      ${(metrics.predictedRevenue / 1000).toFixed(1)}K
                    </p>
                    <p className="text-xs text-green-400 mt-1">
                      +${((metrics.predictedRevenue - metrics.totalRevenue) / 1000).toFixed(1)}K
                      vs current
                    </p>
                  </div>
                  <div className="bg-purple-500/20 rounded p-4">
                    <p className="text-sm text-purple-200">
                      Based on current growth trends, your revenue is expected
                      to grow by{" "}
                      <span className="font-semibold">
                        {(
                          ((metrics.predictedRevenue - metrics.totalRevenue) /
                            metrics.totalRevenue) *
                          100
                        ).toFixed(1)}
                        %
                      </span>{" "}
                      in the next 30 days.
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="bg-white/10 border-purple-500/30 p-6">
                <h3 className="text-lg font-semibold text-white mb-4">
                  Churn Risk Assessment
                </h3>
                <div className="space-y-4">
                  <div>
                    <p className="text-purple-300 text-sm mb-2">
                      Churn Risk Score
                    </p>
                    <div className="flex items-center gap-3">
                      <div className="flex-1 bg-white/10 rounded-full h-3">
                        <div
                          className="bg-green-500 h-3 rounded-full"
                          style={{
                            width: `${(1 - metrics.churnRisk) * 100}%`,
                          }}
                        ></div>
                      </div>
                      <span className="text-sm font-semibold text-white">
                        {((1 - metrics.churnRisk) * 100).toFixed(0)}%
                      </span>
                    </div>
                    <p className="text-xs text-purple-300 mt-2">
                      {metrics.churnRisk < 0.2
                        ? "Low risk - Keep up the good work!"
                        : "Moderate risk - Consider engagement strategies"}
                    </p>
                  </div>
                </div>
              </Card>
            </div>

            <Card className="bg-white/10 border-purple-500/30 p-6">
              <h3 className="text-lg font-semibold text-white mb-4">
                Engagement Forecast
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-purple-300 text-sm mb-2">
                    Current Engagement
                  </p>
                  <p className="text-2xl font-bold text-white">
                    {metrics.totalFollowers}
                  </p>
                </div>
                <div>
                  <p className="text-purple-300 text-sm mb-2">
                    Predicted Engagement (30 days)
                  </p>
                  <p className="text-2xl font-bold text-green-400">
                    {metrics.predictedEngagement}
                  </p>
                  <p className="text-xs text-green-400 mt-1">
                    +
                    {(
                      ((metrics.predictedEngagement - metrics.totalFollowers) /
                        metrics.totalFollowers) *
                      100
                    ).toFixed(1)}
                    %
                  </p>
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
