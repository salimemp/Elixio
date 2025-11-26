import { useState } from 'react';
import { TrendingUp, Users, ShoppingCart, DollarSign, Eye, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

/**
 * Creator Analytics Dashboard
 * Displays revenue trends, conversion funnels, and product performance
 */

interface MetricCard {
  title: string;
  value: string | number;
  change: number;
  icon: React.ReactNode;
  trend: 'up' | 'down';
}

interface ProductMetric {
  id: string;
  name: string;
  revenue: number;
  sales: number;
  views: number;
  conversionRate: number;
  trend: number;
}

interface ConversionFunnel {
  stage: string;
  visitors: number;
  percentage: number;
}

export function CreatorAnalytics() {
  const [dateRange, setDateRange] = useState('30d');

  const metrics: MetricCard[] = [
    {
      title: 'Total Revenue',
      value: '$12,450.50',
      change: 23.5,
      icon: <DollarSign className="w-6 h-6" />,
      trend: 'up',
    },
    {
      title: 'Total Sales',
      value: 342,
      change: 15.2,
      icon: <ShoppingCart className="w-6 h-6" />,
      trend: 'up',
    },
    {
      title: 'Total Views',
      value: '45.2K',
      change: 8.1,
      icon: <Eye className="w-6 h-6" />,
      trend: 'up',
    },
    {
      title: 'Conversion Rate',
      value: '7.6%',
      change: -2.3,
      icon: <TrendingUp className="w-6 h-6" />,
      trend: 'down',
    },
  ];

  const productMetrics: ProductMetric[] = [
    {
      id: '1',
      name: 'Premium Website Template',
      revenue: 8420.50,
      sales: 169,
      views: 22100,
      conversionRate: 7.6,
      trend: 12.5,
    },
    {
      id: '2',
      name: 'Icon Pack Pro',
      revenue: 2850.30,
      sales: 95,
      views: 12500,
      conversionRate: 7.6,
      trend: 5.2,
    },
    {
      id: '3',
      name: 'UI Kit - Modern Design',
      revenue: 1180.70,
      sales: 78,
      views: 10200,
      conversionRate: 7.6,
      trend: -3.1,
    },
  ];

  const conversionFunnel: ConversionFunnel[] = [
    { stage: 'Product Views', visitors: 45200, percentage: 100 },
    { stage: 'Product Page', visitors: 28640, percentage: 63.4 },
    { stage: 'Add to Cart', visitors: 9545, percentage: 21.1 },
    { stage: 'Checkout', visitors: 3436, percentage: 7.6 },
    { stage: 'Purchase', visitors: 3436, percentage: 7.6 },
  ];

  const revenueData = [
    { date: 'Jan 1', revenue: 450 },
    { date: 'Jan 8', revenue: 620 },
    { date: 'Jan 15', revenue: 890 },
    { date: 'Jan 22', revenue: 1240 },
    { date: 'Jan 29', revenue: 1850 },
    { date: 'Feb 5', revenue: 2100 },
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-4xl font-bold text-gray-900">Analytics</h1>
              <p className="text-gray-600 mt-2">Track your sales, revenue, and customer insights</p>
            </div>
            <Button className="gap-2">
              <Download className="w-4 h-4" />
              Export Report
            </Button>
          </div>

          {/* Date Range Selector */}
          <div className="flex gap-2">
            {['7d', '30d', '90d', '1y'].map((range) => (
              <button
                key={range}
                onClick={() => setDateRange(range)}
                className={`px-4 py-2 rounded-lg font-medium transition ${
                  dateRange === range
                    ? 'bg-purple-600 text-white'
                    : 'bg-white text-gray-700 border border-gray-200 hover:border-gray-300'
                }`}
              >
                {range === '7d'
                  ? '7 Days'
                  : range === '30d'
                  ? '30 Days'
                  : range === '90d'
                  ? '90 Days'
                  : '1 Year'}
              </button>
            ))}
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {metrics.map((metric, idx) => (
            <Card key={idx}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-2">
                  <div className="text-gray-600">{metric.icon}</div>
                  <Badge
                    variant={metric.trend === 'up' ? 'default' : 'secondary'}
                    className={metric.trend === 'up' ? 'bg-green-100 text-green-800' : ''}
                  >
                    {metric.trend === 'up' ? '+' : ''}{metric.change}%
                  </Badge>
                </div>
                <p className="text-sm text-gray-600 mb-1">{metric.title}</p>
                <p className="text-3xl font-bold text-gray-900">{metric.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Tabs */}
        <Tabs defaultValue="products" className="mb-8">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="products">Product Performance</TabsTrigger>
            <TabsTrigger value="funnel">Conversion Funnel</TabsTrigger>
            <TabsTrigger value="revenue">Revenue Trends</TabsTrigger>
          </TabsList>

          {/* Product Performance Tab */}
          <TabsContent value="products">
            <Card>
              <CardHeader>
                <CardTitle>Top Performing Products</CardTitle>
                <CardDescription>
                  Your best-selling products and their performance metrics
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">
                          Product
                        </th>
                        <th className="text-right py-3 px-4 font-semibold text-gray-900">
                          Revenue
                        </th>
                        <th className="text-right py-3 px-4 font-semibold text-gray-900">
                          Sales
                        </th>
                        <th className="text-right py-3 px-4 font-semibold text-gray-900">
                          Views
                        </th>
                        <th className="text-right py-3 px-4 font-semibold text-gray-900">
                          Conv. Rate
                        </th>
                        <th className="text-right py-3 px-4 font-semibold text-gray-900">
                          Trend
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {productMetrics.map((product) => (
                        <tr key={product.id} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="py-3 px-4 text-gray-900 font-medium">
                            {product.name}
                          </td>
                          <td className="text-right py-3 px-4 text-gray-900 font-semibold">
                            ${product.revenue.toFixed(2)}
                          </td>
                          <td className="text-right py-3 px-4 text-gray-600">
                            {product.sales}
                          </td>
                          <td className="text-right py-3 px-4 text-gray-600">
                            {product.views.toLocaleString()}
                          </td>
                          <td className="text-right py-3 px-4 text-gray-600">
                            {product.conversionRate}%
                          </td>
                          <td className="text-right py-3 px-4">
                            <Badge
                              className={
                                product.trend > 0
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-red-100 text-red-800'
                              }
                            >
                              {product.trend > 0 ? '+' : ''}{product.trend}%
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Conversion Funnel Tab */}
          <TabsContent value="funnel">
            <Card>
              <CardHeader>
                <CardTitle>Conversion Funnel</CardTitle>
                <CardDescription>
                  Track how visitors move through your sales funnel
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {conversionFunnel.map((stage, idx) => (
                    <div key={idx}>
                      <div className="flex items-center justify-between mb-2">
                        <p className="font-medium text-gray-900">{stage.stage}</p>
                        <div className="text-right">
                          <p className="font-semibold text-gray-900">
                            {stage.visitors.toLocaleString()}
                          </p>
                          <p className="text-sm text-gray-600">{stage.percentage}%</p>
                        </div>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-purple-600 h-full rounded-full transition-all"
                          style={{ width: `${stage.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Revenue Trends Tab */}
          <TabsContent value="revenue">
            <Card>
              <CardHeader>
                <CardTitle>Revenue Trends</CardTitle>
                <CardDescription>
                  Your revenue over time
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {revenueData.map((data, idx) => (
                    <div key={idx}>
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm font-medium text-gray-900">{data.date}</p>
                        <p className="text-sm font-semibold text-gray-900">
                          ${data.revenue.toLocaleString()}
                        </p>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-green-500 h-full rounded-full"
                          style={{ width: `${(data.revenue / 2100) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

export default CreatorAnalytics;
