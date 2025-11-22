import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ComposedChart } from 'recharts';
import { TrendingUp, Users, ShoppingCart, DollarSign, Target, Calendar } from 'lucide-react';

// Mock data for demonstration
const conversionFunnelData = [
  { stage: 'Product Views', users: 5000, percentage: 100 },
  { stage: 'Add to Cart', users: 1250, percentage: 25 },
  { stage: 'Checkout Started', users: 950, percentage: 19 },
  { stage: 'Purchase Complete', users: 750, percentage: 15 },
];

const revenueData = [
  { month: 'Jan', actual: 4000, forecast: 4200 },
  { month: 'Feb', actual: 3800, forecast: 4100 },
  { month: 'Mar', actual: 4500, forecast: 4400 },
  { month: 'Apr', actual: 5200, forecast: 5100 },
  { month: 'May', actual: 5800, forecast: 5900 },
  { month: 'Jun', actual: 6200, forecast: 6500 },
  { month: 'Jul', actual: 6800, forecast: 7100 },
  { month: 'Aug', actual: 7200, forecast: 7600 },
  { month: 'Sep', actual: 7800, forecast: 8200 },
  { month: 'Oct', actual: 8500, forecast: 8900 },
  { month: 'Nov', actual: 9200, forecast: 9600 },
  { month: 'Dec', actual: 10000, forecast: 10500 },
];

const customerLTVData = [
  { segment: 'New', ltv: 450, count: 250 },
  { segment: 'Returning', ltv: 1200, count: 180 },
  { segment: 'Loyal', ltv: 2800, count: 95 },
  { segment: 'VIP', ltv: 5200, count: 28 },
];

const productPerformance = [
  { name: 'Digital Course A', sales: 450, revenue: 22500, conversion: 18 },
  { name: 'E-Book Bundle', sales: 320, revenue: 12800, conversion: 22 },
  { name: 'Template Pack', sales: 280, revenue: 8400, conversion: 15 },
  { name: 'Software License', sales: 150, revenue: 15000, conversion: 12 },
  { name: 'Design Assets', sales: 520, revenue: 10400, conversion: 28 },
];

const COLORS = ['#8b5cf6', '#a78bfa', '#c4b5fd', '#ddd6fe', '#ede9fe'];

export default function AdvancedAnalytics() {
  const [dateRange, setDateRange] = useState('month');

  const conversionRate = ((750 / 5000) * 100).toFixed(1);
  const avgOrderValue = (90000 / 750).toFixed(0);
  const customerLTV = (1200).toFixed(0);
  const monthlyRevenue = 10000;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-purple-800 py-8 px-4">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-4xl font-bold text-white">Advanced Analytics</h1>
          <p className="text-purple-200">Comprehensive insights into your business performance</p>
        </div>

        {/* Date Range Selector */}
        <div className="flex gap-2">
          {['week', 'month', 'quarter', 'year'].map((range) => (
            <Button
              key={range}
              onClick={() => setDateRange(range)}
              variant={dateRange === range ? 'default' : 'outline'}
              className={dateRange === range ? 'bg-purple-600 hover:bg-purple-700' : 'border-white/20 text-purple-200'}
            >
              <Calendar className="w-4 h-4 mr-2" />
              {range.charAt(0).toUpperCase() + range.slice(1)}
            </Button>
          ))}
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-white/10 border-white/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-white text-sm font-medium flex items-center gap-2">
                <ShoppingCart className="w-4 h-4 text-purple-300" />
                Conversion Rate
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">{conversionRate}%</div>
              <p className="text-xs text-purple-300 mt-1">+2.3% from last period</p>
            </CardContent>
          </Card>

          <Card className="bg-white/10 border-white/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-white text-sm font-medium flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-green-300" />
                Avg Order Value
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">${avgOrderValue}</div>
              <p className="text-xs text-purple-300 mt-1">+5.2% from last period</p>
            </CardContent>
          </Card>

          <Card className="bg-white/10 border-white/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-white text-sm font-medium flex items-center gap-2">
                <Users className="w-4 h-4 text-blue-300" />
                Customer LTV
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">${customerLTV}</div>
              <p className="text-xs text-purple-300 mt-1">Avg lifetime value</p>
            </CardContent>
          </Card>

          <Card className="bg-white/10 border-white/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-white text-sm font-medium flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-yellow-300" />
                Monthly Revenue
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">${monthlyRevenue.toLocaleString()}</div>
              <p className="text-xs text-purple-300 mt-1">+12.5% from last month</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <Tabs defaultValue="funnel" className="w-full">
          <TabsList className="grid w-full grid-cols-4 bg-white/10 border-white/20">
            <TabsTrigger value="funnel" className="text-purple-200">
              Conversion Funnel
            </TabsTrigger>
            <TabsTrigger value="revenue" className="text-purple-200">
              Revenue Forecast
            </TabsTrigger>
            <TabsTrigger value="ltv" className="text-purple-200">
              Customer LTV
            </TabsTrigger>
            <TabsTrigger value="products" className="text-purple-200">
              Product Performance
            </TabsTrigger>
          </TabsList>

          {/* Conversion Funnel */}
          <TabsContent value="funnel" className="space-y-4">
            <Card className="bg-white/10 border-white/20">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Target className="w-5 h-5 text-purple-300" />
                  Conversion Funnel
                </CardTitle>
                <CardDescription className="text-purple-300">
                  Track user progression through your sales funnel
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {conversionFunnelData.map((stage, idx) => (
                    <div key={idx} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-white font-medium">{stage.stage}</span>
                        <span className="text-purple-300">{stage.users.toLocaleString()} users ({stage.percentage}%)</span>
                      </div>
                      <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-purple-600 to-purple-400 h-full rounded-full"
                          style={{ width: `${stage.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Revenue Forecast */}
          <TabsContent value="revenue" className="space-y-4">
            <Card className="bg-white/10 border-white/20">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-purple-300" />
                  Revenue Forecast
                </CardTitle>
                <CardDescription className="text-purple-300">
                  Actual revenue vs AI-powered forecast
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <ComposedChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                    <XAxis stroke="rgba(255,255,255,0.5)" />
                    <YAxis stroke="rgba(255,255,255,0.5)" />
                    <Tooltip contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: '1px solid rgba(255,255,255,0.2)' }} />
                    <Legend />
                    <Line type="monotone" dataKey="actual" stroke="#8b5cf6" strokeWidth={2} name="Actual Revenue" />
                    <Line type="monotone" dataKey="forecast" stroke="#a78bfa" strokeWidth={2} strokeDasharray="5 5" name="Forecast" />
                  </ComposedChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Customer LTV */}
          <TabsContent value="ltv" className="space-y-4">
            <Card className="bg-white/10 border-white/20">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Users className="w-5 h-5 text-purple-300" />
                  Customer Lifetime Value by Segment
                </CardTitle>
                <CardDescription className="text-purple-300">
                  Average LTV and customer count by segment
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={customerLTVData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                      <XAxis stroke="rgba(255,255,255,0.5)" dataKey="segment" />
                      <YAxis stroke="rgba(255,255,255,0.5)" />
                      <Tooltip contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: '1px solid rgba(255,255,255,0.2)' }} />
                      <Bar dataKey="ltv" fill="#8b5cf6" name="LTV ($)" />
                    </BarChart>
                  </ResponsiveContainer>

                  <div className="space-y-4">
                    {customerLTVData.map((segment, idx) => (
                      <div key={idx} className="bg-white/5 rounded-lg p-4 border border-white/10">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="text-white font-semibold">{segment.segment}</h4>
                          <span className="text-purple-300 text-sm">{segment.count} customers</span>
                        </div>
                        <div className="text-2xl font-bold text-white">${segment.ltv.toLocaleString()}</div>
                        <p className="text-xs text-purple-300 mt-1">Average lifetime value</p>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Product Performance */}
          <TabsContent value="products" className="space-y-4">
            <Card className="bg-white/10 border-white/20">
              <CardHeader>
                <CardTitle className="text-white">Product Performance</CardTitle>
                <CardDescription className="text-purple-300">
                  Sales, revenue, and conversion rates by product
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-white/10">
                        <th className="text-left py-3 px-4 text-purple-300 font-semibold">Product</th>
                        <th className="text-right py-3 px-4 text-purple-300 font-semibold">Sales</th>
                        <th className="text-right py-3 px-4 text-purple-300 font-semibold">Revenue</th>
                        <th className="text-right py-3 px-4 text-purple-300 font-semibold">Conversion</th>
                      </tr>
                    </thead>
                    <tbody>
                      {productPerformance.map((product, idx) => (
                        <tr key={idx} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                          <td className="py-3 px-4 text-white">{product.name}</td>
                          <td className="text-right py-3 px-4 text-purple-200">{product.sales}</td>
                          <td className="text-right py-3 px-4 text-green-300 font-semibold">${product.revenue.toLocaleString()}</td>
                          <td className="text-right py-3 px-4">
                            <span className="inline-block bg-purple-600/30 text-purple-200 px-2 py-1 rounded">
                              {product.conversion}%
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Insights */}
        <Card className="bg-white/5 border-white/10">
          <CardHeader>
            <CardTitle className="text-white">Key Insights</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex gap-3">
              <div className="w-2 h-2 bg-green-400 rounded-full mt-1.5 flex-shrink-0" />
              <p className="text-purple-200">Your conversion rate is 15%, which is 3% above industry average for digital products</p>
            </div>
            <div className="flex gap-3">
              <div className="w-2 h-2 bg-blue-400 rounded-full mt-1.5 flex-shrink-0" />
              <p className="text-purple-200">Design Assets product has the highest conversion rate at 28% - consider promoting similar products</p>
            </div>
            <div className="flex gap-3">
              <div className="w-2 h-2 bg-yellow-400 rounded-full mt-1.5 flex-shrink-0" />
              <p className="text-purple-200">Revenue is trending upward with 12.5% growth month-over-month</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
