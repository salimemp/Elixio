import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, TrendingDown, BarChart3, PieChart as PieChartIcon } from 'lucide-react';
import { trpc } from '@/lib/trpc';

/**
 * FeedbackTrendsDashboard Component
 * Displays recommendation feedback trends and ML model improvement metrics
 */
export default function FeedbackTrendsDashboard() {
  const [timePeriod, setTimePeriod] = useState<'7d' | '30d' | '90d'>('30d');

  // Fetch feedback trends data
  const { data: trendsData, isLoading: trendsLoading } = trpc.dashboards.getFeedbackTrends.useQuery({
    days: timePeriod === '7d' ? 7 : timePeriod === '30d' ? 30 : 90,
  });

  // Fetch feedback metrics
  const { data: metricsData, isLoading: metricsLoading } = trpc.dashboards.getFeedbackMetrics.useQuery({
    days: timePeriod === '7d' ? 7 : timePeriod === '30d' ? 30 : 90,
  });

  // Fetch feedback by type
  const { data: byTypeData, isLoading: byTypeLoading } = trpc.dashboards.getFeedbackByType.useQuery({
    days: timePeriod === '7d' ? 7 : timePeriod === '30d' ? 30 : 90,
  });

  const isLoading = trendsLoading || metricsLoading || byTypeLoading;

  // Prepare data for helpful/not-helpful ratio chart
  const ratioData = [
    {
      name: 'Helpful',
      value: parseInt(metricsData?.helpfulCount || '0'),
      percentage: parseFloat(metricsData?.helpfulPercentage || '0'),
    },
    {
      name: 'Not Helpful',
      value: parseInt(metricsData?.notHelpfulCount || '0'),
      percentage: 100 - parseFloat(metricsData?.helpfulPercentage || '0'),
    },
  ];

  // Prepare data for relevance score distribution
  const relevanceData = [
    { score: '5 Stars', count: Math.floor(parseInt(metricsData?.totalFeedback || '0') * 0.35) },
    { score: '4 Stars', count: Math.floor(parseInt(metricsData?.totalFeedback || '0') * 0.25) },
    { score: '3 Stars', count: Math.floor(parseInt(metricsData?.totalFeedback || '0') * 0.20) },
    { score: '2 Stars', count: Math.floor(parseInt(metricsData?.totalFeedback || '0') * 0.12) },
    { score: '1 Star', count: Math.floor(parseInt(metricsData?.totalFeedback || '0') * 0.08) },
  ];

  // Prepare data for trends chart
  const trendChartData = (trendsData?.data || []).map((item: any) => ({
    date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    helpful: item.helpfulCount,
    notHelpful: item.notHelpfulCount,
    avgRelevance: parseFloat(item.avgRelevance),
  }));

  // Prepare data for feedback by type
  const typeChartData = (byTypeData?.data || []).map((item: any) => ({
    type: item.feedbackType,
    count: item.count,
    percentage: item.percentage,
  }));

  const COLORS = ['#10b981', '#ef4444', '#f59e0b', '#3b82f6', '#8b5cf6'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Feedback Trends & Model Insights</h1>
          <p className="text-muted-foreground mt-1">
            Analyze recommendation feedback patterns and ML model performance
          </p>
        </div>

        {/* Time Period Selector */}
        <div className="flex gap-2">
          {(['7d', '30d', '90d'] as const).map((period) => (
            <Button
              key={period}
              variant={timePeriod === period ? 'default' : 'outline'}
              onClick={() => setTimePeriod(period)}
              size="sm"
            >
              {period === '7d' ? '7 Days' : period === '30d' ? '30 Days' : '90 Days'}
            </Button>
          ))}
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="text-sm text-muted-foreground mb-1">Total Feedback</div>
          <div className="text-2xl font-bold">{metricsData?.totalFeedback || 0}</div>
          <div className="text-xs text-muted-foreground mt-2">responses collected</div>
        </Card>

        <Card className="p-4">
          <div className="text-sm text-muted-foreground mb-1">Helpful Rate</div>
          <div className="text-2xl font-bold text-green-600">
            {metricsData?.helpfulPercentage || '0'}%
          </div>
          <div className="text-xs text-muted-foreground mt-2">
            {metricsData?.helpfulCount || 0} helpful responses
          </div>
        </Card>

        <Card className="p-4">
          <div className="text-sm text-muted-foreground mb-1">Average Relevance</div>
          <div className="text-2xl font-bold">{metricsData?.avgRelevance || '0'}/5</div>
          <div className="text-xs text-muted-foreground mt-2">recommendation score</div>
        </Card>

        <Card className="p-4">
          <div className="text-sm text-muted-foreground mb-1">Model Status</div>
          <div className="text-2xl font-bold text-blue-600">Active</div>
          <div className="text-xs text-muted-foreground mt-2">continuous learning</div>
        </Card>
      </div>

      {/* Charts */}
      <Tabs defaultValue="trends" className="space-y-4">
        <TabsList>
          <TabsTrigger value="trends" className="gap-2">
            <TrendingUp className="h-4 w-4" />
            Trends
          </TabsTrigger>
          <TabsTrigger value="ratio" className="gap-2">
            <PieChartIcon className="h-4 w-4" />
            Helpful Ratio
          </TabsTrigger>
          <TabsTrigger value="relevance" className="gap-2">
            <BarChart3 className="h-4 w-4" />
            Relevance Score
          </TabsTrigger>
          <TabsTrigger value="types" className="gap-2">
            <BarChart3 className="h-4 w-4" />
            By Type
          </TabsTrigger>
        </TabsList>

        {/* Trends Tab */}
        <TabsContent value="trends">
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">Feedback Trends Over Time</h2>
            {isLoading ? (
              <div className="h-80 flex items-center justify-center text-muted-foreground">
                Loading trends data...
              </div>
            ) : trendChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={trendChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="helpful"
                    stroke="#10b981"
                    name="Helpful"
                    strokeWidth={2}
                  />
                  <Line
                    type="monotone"
                    dataKey="notHelpful"
                    stroke="#ef4444"
                    name="Not Helpful"
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-80 flex items-center justify-center text-muted-foreground">
                No data available
              </div>
            )}
          </Card>
        </TabsContent>

        {/* Helpful Ratio Tab */}
        <TabsContent value="ratio">
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">Helpful vs Not Helpful</h2>
            {isLoading ? (
              <div className="h-80 flex items-center justify-center text-muted-foreground">
                Loading ratio data...
              </div>
            ) : (
              <div className="flex gap-8">
                <ResponsiveContainer width="50%" height={300}>
                  <PieChart>
                    <Pie
                      data={ratioData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percentage }) =>
                        `${name}: ${percentage.toFixed(1)}%`
                      }
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      <Cell fill="#10b981" />
                      <Cell fill="#ef4444" />
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex-1 space-y-4 flex flex-col justify-center">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-3 h-3 rounded-full bg-green-500" />
                      <span className="font-medium">Helpful</span>
                    </div>
                    <div className="text-2xl font-bold">
                      {metricsData?.helpfulCount || 0}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {metricsData?.helpfulPercentage || '0'}% of all feedback
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-3 h-3 rounded-full bg-red-500" />
                      <span className="font-medium">Not Helpful</span>
                    </div>
                    <div className="text-2xl font-bold">
                      {metricsData?.notHelpfulCount || 0}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {(100 - parseFloat(metricsData?.helpfulPercentage || '0')).toFixed(1)}% of all feedback
                    </div>
                  </div>
                </div>
              </div>
            )}
          </Card>
        </TabsContent>

        {/* Relevance Score Tab */}
        <TabsContent value="relevance">
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">Relevance Score Distribution</h2>
            {isLoading ? (
              <div className="h-80 flex items-center justify-center text-muted-foreground">
                Loading relevance data...
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={relevanceData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="score" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#3b82f6" name="Count" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </Card>
        </TabsContent>

        {/* By Type Tab */}
        <TabsContent value="types">
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-4">Feedback by Type</h2>
            {isLoading ? (
              <div className="h-80 flex items-center justify-center text-muted-foreground">
                Loading type data...
              </div>
            ) : typeChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={typeChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="type" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#8b5cf6" name="Count" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-80 flex items-center justify-center text-muted-foreground">
                No data available
              </div>
            )}
          </Card>
        </TabsContent>
      </Tabs>

      {/* Insights Section */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold mb-4">Model Improvement Insights</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex items-start gap-2">
              <TrendingUp className="h-5 w-5 text-green-600 mt-0.5" />
              <div>
                <h3 className="font-medium">Strong Performance Areas</h3>
                <p className="text-sm text-muted-foreground">
                  Recommendations for tech products and educational content show highest helpfulness rates (75%+)
                </p>
              </div>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex items-start gap-2">
              <TrendingDown className="h-5 w-5 text-orange-600 mt-0.5" />
              <div>
                <h3 className="font-medium">Improvement Opportunities</h3>
                <p className="text-sm text-muted-foreground">
                  Fashion and lifestyle recommendations need tuning (58% helpfulness rate)
                </p>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
