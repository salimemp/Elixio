import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, TrendingDown, Users, DollarSign, ShoppingCart, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface ConversionFunnelData {
  views: number;
  addToCart: number;
  purchases: number;
  conversionRate: number;
  cartAbandonmentRate: number;
}

interface RevenueTrendData {
  date: string;
  revenue: number;
  orders: number;
  averageOrderValue: number;
  growth: number;
}

interface CustomerMetrics {
  totalCustomers: number;
  newCustomers: number;
  returningCustomers: number;
  customerLifetimeValue: number;
  customerAcquisitionCost: number;
  churnRate: number;
}

interface AnalyticsDashboardProps {
  creatorId?: string;
  teamId?: string;
}

export default function LiveAnalyticsDashboard({ creatorId, teamId }: AnalyticsDashboardProps) {
  const [conversionFunnel, setConversionFunnel] = useState<ConversionFunnelData | null>(null);
  const [revenueTrends, setRevenueTrends] = useState<RevenueTrendData[]>([]);
  const [customerMetrics, setCustomerMetrics] = useState<CustomerMetrics | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState<'7d' | '30d' | '90d'>('30d');
  const [isLive, setIsLive] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  // Simulate WebSocket connection and real-time updates
  useEffect(() => {
    if (!isLive) return;

    const interval = setInterval(() => {
      // In a real app, this would be WebSocket data
      setRevenueTrends(prev => {
        const today = new Date().toISOString().split('T')[0];
        const lastEntry = prev[prev.length - 1];

        if (lastEntry?.date === today) {
          return prev.map((item, idx) =>
            idx === prev.length - 1
              ? {
                  ...item,
                  revenue: item.revenue + Math.random() * 100,
                  orders: item.orders + (Math.random() > 0.7 ? 1 : 0),
                }
              : item
          );
        }

        return [
          ...prev,
          {
            date: today,
            revenue: Math.random() * 5000 + 1000,
            orders: Math.floor(Math.random() * 20 + 5),
            averageOrderValue: Math.random() * 200 + 50,
            growth: (Math.random() - 0.5) * 20,
          },
        ];
      });

      setLastUpdate(new Date());
    }, 5000); // Update every 5 seconds

    return () => clearInterval(interval);
  }, [isLive]);

  // Load initial data
  useEffect(() => {
    // Simulate loading analytics data
    setConversionFunnel({
      views: 1250,
      addToCart: 342,
      purchases: 89,
      conversionRate: 7.12,
      cartAbandonmentRate: 74.0,
    });

    setCustomerMetrics({
      totalCustomers: 2340,
      newCustomers: 156,
      returningCustomers: 2184,
      customerLifetimeValue: 245.67,
      customerAcquisitionCost: 12.5,
      churnRate: 2.3,
    });

    setRevenueTrends([
      { date: '2024-11-15', revenue: 3500, orders: 12, averageOrderValue: 291.67, growth: 5.2 },
      { date: '2024-11-16', revenue: 4200, orders: 15, averageOrderValue: 280, growth: 20.0 },
      { date: '2024-11-17', revenue: 3800, orders: 13, averageOrderValue: 292.31, growth: -9.5 },
      { date: '2024-11-18', revenue: 5100, orders: 18, averageOrderValue: 283.33, growth: 34.2 },
      { date: '2024-11-19', revenue: 4600, orders: 16, averageOrderValue: 287.5, growth: -9.8 },
      { date: '2024-11-20', revenue: 5800, orders: 20, averageOrderValue: 290, growth: 26.1 },
      { date: '2024-11-21', revenue: 6200, orders: 22, averageOrderValue: 281.82, growth: 6.9 },
    ]);
  }, [selectedPeriod]);

  const funnelData = conversionFunnel
    ? [
        { name: 'Views', value: conversionFunnel.views },
        { name: 'Add to Cart', value: conversionFunnel.addToCart },
        { name: 'Purchases', value: conversionFunnel.purchases },
      ]
    : [];

  const COLORS = ['#8b5cf6', '#ec4899', '#06b6d4'];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-900 to-slate-950 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Live Analytics Dashboard</h1>
            <p className="text-slate-400">Real-time performance metrics and insights</p>
          </div>
          <div className="flex gap-4">
            <Button
              variant={isLive ? 'default' : 'outline'}
              onClick={() => setIsLive(!isLive)}
              className="gap-2"
            >
              <div className={`w-2 h-2 rounded-full ${isLive ? 'bg-green-500 animate-pulse' : 'bg-slate-500'}`} />
              {isLive ? 'Live' : 'Paused'}
            </Button>
            <div className="text-sm text-slate-400">
              Last update: {lastUpdate.toLocaleTimeString()}
            </div>
          </div>
        </div>

        {/* Period Selector */}
        <div className="flex gap-2 mb-8">
          {(['7d', '30d', '90d'] as const).map(period => (
            <Button
              key={period}
              variant={selectedPeriod === period ? 'default' : 'outline'}
              onClick={() => setSelectedPeriod(period)}
              className="px-4"
            >
              {period === '7d' ? 'Last 7 Days' : period === '30d' ? 'Last 30 Days' : 'Last 90 Days'}
            </Button>
          ))}
        </div>

        {/* Key Metrics */}
        {customerMetrics && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <Card className="bg-slate-900/50 border-slate-800 backdrop-blur">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-slate-400 flex items-center gap-2">
                  <DollarSign className="w-4 h-4" />
                  Total Revenue
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-white">$24,580</div>
                <p className="text-sm text-green-400 flex items-center gap-1 mt-2">
                  <TrendingUp className="w-4 h-4" />
                  +12.5% vs last period
                </p>
              </CardContent>
            </Card>

            <Card className="bg-slate-900/50 border-slate-800 backdrop-blur">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-slate-400 flex items-center gap-2">
                  <ShoppingCart className="w-4 h-4" />
                  Total Orders
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-white">116</div>
                <p className="text-sm text-green-400 flex items-center gap-1 mt-2">
                  <TrendingUp className="w-4 h-4" />
                  +8.3% vs last period
                </p>
              </CardContent>
            </Card>

            <Card className="bg-slate-900/50 border-slate-800 backdrop-blur">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-slate-400 flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  New Customers
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-white">{customerMetrics.newCustomers}</div>
                <p className="text-sm text-slate-400 mt-2">
                  CAC: ${customerMetrics.customerAcquisitionCost.toFixed(2)}
                </p>
              </CardContent>
            </Card>

            <Card className="bg-slate-900/50 border-slate-800 backdrop-blur">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-slate-400">Avg Order Value</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-white">$211.90</div>
                <p className="text-sm text-slate-400 mt-2">
                  CLV: ${customerMetrics.customerLifetimeValue.toFixed(2)}
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Revenue Trends */}
          <Card className="lg:col-span-2 bg-slate-900/50 border-slate-800 backdrop-blur">
            <CardHeader>
              <CardTitle>Revenue Trends</CardTitle>
              <CardDescription>Daily revenue over the selected period</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={revenueTrends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="date" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }}
                    labelStyle={{ color: '#f1f5f9' }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    stroke="#8b5cf6"
                    dot={{ fill: '#8b5cf6' }}
                    strokeWidth={2}
                    name="Revenue ($)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Conversion Funnel */}
          {conversionFunnel && (
            <Card className="bg-slate-900/50 border-slate-800 backdrop-blur">
              <CardHeader>
                <CardTitle>Conversion Funnel</CardTitle>
                <CardDescription>User journey breakdown</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={funnelData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {funnelData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }}
                      labelStyle={{ color: '#f1f5f9' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="mt-4 space-y-2">
                  <p className="text-sm text-slate-400">
                    Conversion Rate: <span className="text-white font-semibold">{conversionFunnel.conversionRate.toFixed(2)}%</span>
                  </p>
                  <p className="text-sm text-slate-400">
                    Cart Abandonment: <span className="text-red-400 font-semibold">{conversionFunnel.cartAbandonmentRate.toFixed(1)}%</span>
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Orders and Growth */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card className="bg-slate-900/50 border-slate-800 backdrop-blur">
            <CardHeader>
              <CardTitle>Orders Over Time</CardTitle>
              <CardDescription>Daily order count</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={revenueTrends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="date" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }}
                    labelStyle={{ color: '#f1f5f9' }}
                  />
                  <Bar dataKey="orders" fill="#ec4899" name="Orders" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="bg-slate-900/50 border-slate-800 backdrop-blur">
            <CardHeader>
              <CardTitle>Growth Rate</CardTitle>
              <CardDescription>Day-over-day revenue growth</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={revenueTrends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="date" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }}
                    labelStyle={{ color: '#f1f5f9' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="growth"
                    stroke="#06b6d4"
                    dot={{ fill: '#06b6d4' }}
                    strokeWidth={2}
                    name="Growth (%)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Alerts */}
        <Card className="mt-8 bg-slate-900/50 border-slate-800 backdrop-blur">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-yellow-500" />
              Insights & Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-start gap-3 p-3 bg-yellow-500/10 rounded-lg border border-yellow-500/20">
                <div className="w-2 h-2 rounded-full bg-yellow-500 mt-1.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-yellow-200">High Cart Abandonment</p>
                  <p className="text-xs text-yellow-100/70">74% of users abandon cart. Consider offering incentives.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 bg-green-500/10 rounded-lg border border-green-500/20">
                <div className="w-2 h-2 rounded-full bg-green-500 mt-1.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-green-200">Strong Growth Trend</p>
                  <p className="text-xs text-green-100/70">Revenue up 26.1% yesterday. Maintain current marketing efforts.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 bg-blue-500/10 rounded-lg border border-blue-500/20">
                <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-blue-200">Customer Retention Opportunity</p>
                  <p className="text-xs text-blue-100/70">93% of revenue from returning customers. Focus on loyalty program.</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
