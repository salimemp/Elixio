import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { APP_LOGO, APP_TITLE, getLoginUrl } from "@/const";
import { Link } from "wouter";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { 
  Shield, TrendingUp, Brain, Smartphone, 
  ChartLine, Megaphone, Globe, MessageSquare,
  Palette, Code, Search, CreditCard, Download,
  Star, Lock, Fingerprint, ShieldCheck, ShieldAlert,
  Network, FileText, BugOff, Cpu, Blocks,
  Glasses, Cloud
} from "lucide-react";

export default function Home() {
  const { isAuthenticated, user } = useAuth();
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-gradient-purple text-white">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 glassmorphism py-4">
        <div className="container flex items-center justify-between">
          <div className="flex items-center">
            <div className="text-3xl font-bold">
              <span className="text-purple-300">Elix</span>
              <span className="text-indigo-300">io</span>
            </div>
          </div>
          <div className="hidden md:flex space-x-10 items-center">
            <a href="#features" className="text-white hover:text-purple-300 transition-colors">{t('home.features.title')}</a>
            <a href="#creators" className="text-white hover:text-purple-300 transition-colors">{t('home.forCreators.title')}</a>
            <a href="#buyers" className="text-white hover:text-purple-300 transition-colors">{t('home.forBuyers.title')}</a>
            <a href="#security" className="text-white hover:text-purple-300 transition-colors">{t('home.security.title')}</a>
          </div>
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            {isAuthenticated ? (
              <Link href="/marketplace">
                <Button className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800">
                  {t('common.marketplace')}
                </Button>
              </Link>
            ) : (
              <Button 
                onClick={() => window.location.href = getLoginUrl()}
                className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800"
              >
                {t('home.hero.getStarted')}
              </Button>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 hero-gradient">
        <div className="container">
          <div className="flex flex-col md:flex-row items-center">
            <div className="md:w-1/2 mb-10 md:mb-0">
              <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight subtle-glow">
                {t('home.hero.title')}
              </h1>
              <p className="text-xl mb-8 text-purple-100 max-w-lg">
                {t('home.hero.subtitle')}
              </p>
              <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
                {isAuthenticated ? (
                  <>
                    <Link href="/creator/dashboard">
                      <Button className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800">
                        Creator Dashboard
                      </Button>
                    </Link>
                    <Link href="/marketplace">
                      <Button variant="outline" className="border-white text-white hover:bg-white hover:text-purple-900">
                        Explore Marketplace
                      </Button>
                    </Link>
                  </>
                ) : (
                  <>
                    <Button 
                      onClick={() => window.location.href = getLoginUrl()}
                      className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800"
                    >
                      Join as Creator
                    </Button>
                    <Button 
                      onClick={() => window.location.href = getLoginUrl()}
                      variant="outline" 
                      className="border-white text-white hover:bg-white hover:text-purple-900"
                    >
                      Explore Marketplace
                    </Button>
                  </>
                )}
              </div>
            </div>
            <div className="md:w-1/2 float-animation">
              <div className="glassmorphism p-6 rounded-2xl relative">
                <div className="absolute -top-6 -left-6 w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center">
                  <Smartphone className="w-6 h-6" />
                </div>
                <div className="absolute -top-6 -right-6 w-12 h-12 bg-indigo-500 rounded-full flex items-center justify-center">
                  <Globe className="w-6 h-6" />
                </div>
                <div className="absolute -bottom-6 -left-6 w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center">
                  <Shield className="w-6 h-6" />
                </div>
                <div className="absolute -bottom-6 -right-6 w-12 h-12 bg-indigo-600 rounded-full flex items-center justify-center">
                  <Brain className="w-6 h-6" />
                </div>
                <div className="rounded-lg bg-gradient-to-br from-purple-900/50 to-indigo-900/50 p-8 aspect-video flex items-center justify-center text-2xl font-bold">
                  Elixio Marketplace
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Key Features Section */}
      <section id="features" className="py-20">
        <div className="container">
          <h2 className="text-4xl font-bold text-center mb-16 relative inline-block w-full">
            <span className="relative">
              {t('home.features.title')}
              <span className="absolute left-1/2 -translate-x-1/2 -bottom-3 w-16 h-1 bg-gradient-to-r from-purple-500 to-purple-300 rounded"></span>
            </span>
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="glass-card p-6 rounded-xl flex flex-col items-center text-center">
              <Shield className="w-12 h-12 text-purple-300 mb-4" />
              <h3 className="text-xl font-semibold mb-4">{t('home.features.advancedSecurity.title')}</h3>
              <p className="text-purple-100">
                {t('home.features.advancedSecurity.description')}
              </p>
            </div>
            
            <div className="glass-card p-6 rounded-xl flex flex-col items-center text-center">
              <TrendingUp className="w-12 h-12 text-purple-300 mb-4" />
              <h3 className="text-xl font-semibold mb-4">{t('home.features.powerfulAnalytics.title')}</h3>
              <p className="text-purple-100">
                {t('home.features.powerfulAnalytics.description')}
              </p>
            </div>
            
            <div className="glass-card p-6 rounded-xl flex flex-col items-center text-center">
              <Brain className="w-12 h-12 text-purple-300 mb-4" />
              <h3 className="text-xl font-semibold mb-4">{t('home.features.aiMarketing.title')}</h3>
              <p className="text-purple-100">
                {t('home.features.aiMarketing.description')}
              </p>
            </div>
            
            <div className="glass-card p-6 rounded-xl flex flex-col items-center text-center">
              <Smartphone className="w-12 h-12 text-purple-300 mb-4" />
              <h3 className="text-xl font-semibold mb-4">{t('home.features.crossPlatform.title')}</h3>
              <p className="text-purple-100">
                {t('home.features.crossPlatform.description')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* For Creators Section */}
      <section id="creators" className="py-20 bg-gradient-purple-indigo">
        <div className="container">
          <h2 className="text-4xl font-bold mb-16 relative inline-block">
            {t('home.forCreators.title')}
            <span className="absolute left-0 -bottom-3 w-16 h-1 bg-gradient-to-r from-purple-500 to-purple-300 rounded"></span>
          </h2>
          
          <div className="flex flex-col lg:flex-row items-center mb-16">
            <div className="lg:w-1/2 mb-10 lg:mb-0 lg:pr-10">
              <h3 className="text-3xl font-semibold mb-6">{t('home.forCreators.subtitle')}</h3>
              <p className="text-xl text-purple-100 mb-6">
                Elixio provides creators with a sophisticated platform to showcase, market, and sell their digital products with minimal effort and maximum return.
              </p>
              <ul className="space-y-4">
                <li className="flex items-start">
                  <div className="w-6 h-6 rounded-full bg-purple-500 flex items-center justify-center mr-3 mt-1 flex-shrink-0">
                    <span className="text-sm">✓</span>
                  </div>
                  <span>Lower commission rates than competitors (only 5% flat fee)</span>
                </li>
                <li className="flex items-start">
                  <div className="w-6 h-6 rounded-full bg-purple-500 flex items-center justify-center mr-3 mt-1 flex-shrink-0">
                    <span className="text-sm">✓</span>
                  </div>
                  <span>Instant payouts with multiple withdrawal options</span>
                </li>
                <li className="flex items-start">
                  <div className="w-6 h-6 rounded-full bg-purple-500 flex items-center justify-center mr-3 mt-1 flex-shrink-0">
                    <span className="text-sm">✓</span>
                  </div>
                  <span>Advanced DRM protection for your intellectual property</span>
                </li>
                <li className="flex items-start">
                  <div className="w-6 h-6 rounded-full bg-purple-500 flex items-center justify-center mr-3 mt-1 flex-shrink-0">
                    <span className="text-sm">✓</span>
                  </div>
                  <span>AI-assisted content creation and marketing tools</span>
                </li>
              </ul>
            </div>
            <div className="lg:w-1/2">
              <div className="glassmorphism p-8 rounded-2xl">
                <div className="rounded-lg bg-gradient-to-br from-purple-900/50 to-indigo-900/50 p-8 aspect-video flex items-center justify-center text-xl font-bold">
                  Creator Dashboard Preview
                </div>
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="glass-card p-6 rounded-xl">
              <ChartLine className="w-8 h-8 text-purple-300 mb-4" />
              <h4 className="text-xl font-semibold mb-3">Advanced Analytics</h4>
              <p className="text-purple-100">
                Track sales, customer behavior, and engagement metrics with intuitive dashboards and customizable reports.
              </p>
            </div>
            
            <div className="glass-card p-6 rounded-xl">
              <Megaphone className="w-8 h-8 text-purple-300 mb-4" />
              <h4 className="text-xl font-semibold mb-3">Marketing Automation</h4>
              <p className="text-purple-100">
                Set up email campaigns, promotions, and discount codes with intelligent scheduling and targeting.
              </p>
            </div>
            
            <div className="glass-card p-6 rounded-xl">
              <Globe className="w-8 h-8 text-purple-300 mb-4" />
              <h4 className="text-xl font-semibold mb-3">Global Distribution</h4>
              <p className="text-purple-100">
                Reach customers worldwide with multi-currency support, localized storefronts, and international payment methods.
              </p>
            </div>
            
            <div className="glass-card p-6 rounded-xl">
              <MessageSquare className="w-8 h-8 text-purple-300 mb-4" />
              <h4 className="text-xl font-semibold mb-3">Community Building</h4>
              <p className="text-purple-100">
                Engage with your audience through integrated discussion forums, live events, and exclusive membership areas.
              </p>
            </div>
            
            <div className="glass-card p-6 rounded-xl">
              <Palette className="w-8 h-8 text-purple-300 mb-4" />
              <h4 className="text-xl font-semibold mb-3">Customizable Storefronts</h4>
              <p className="text-purple-100">
                Create a unique brand experience with fully customizable store designs, layouts, and domain options.
              </p>
            </div>
            
            <div className="glass-card p-6 rounded-xl">
              <Code className="w-8 h-8 text-purple-300 mb-4" />
              <h4 className="text-xl font-semibold mb-3">API Integration</h4>
              <p className="text-purple-100">
                Connect Elixio with your existing tools and platforms through our comprehensive API and webhooks.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* For Buyers Section */}
      <section id="buyers" className="py-20">
        <div className="container">
          <h2 className="text-4xl font-bold mb-16 relative inline-block">
            For Buyers
            <span className="absolute left-0 -bottom-3 w-16 h-1 bg-gradient-to-r from-purple-500 to-purple-300 rounded"></span>
          </h2>
          
          <div className="flex flex-col-reverse lg:flex-row items-center mb-16">
            <div className="lg:w-1/2 mt-10 lg:mt-0 lg:pr-10">
              <div className="glassmorphism p-8 rounded-2xl">
                <div className="rounded-lg bg-gradient-to-br from-purple-900/50 to-indigo-900/50 p-8 aspect-video flex items-center justify-center text-xl font-bold">
                  Buyer Experience Preview
                </div>
              </div>
            </div>
            <div className="lg:w-1/2 lg:pl-10">
              <h3 className="text-3xl font-semibold mb-6">Discover Exceptional Digital Products</h3>
              <p className="text-xl text-purple-100 mb-6">
                Explore a curated marketplace of high-quality digital products, with secure purchases and instant delivery.
              </p>
              <ul className="space-y-4">
                <li className="flex items-start">
                  <div className="w-6 h-6 rounded-full bg-purple-500 flex items-center justify-center mr-3 mt-1 flex-shrink-0">
                    <span className="text-sm">✓</span>
                  </div>
                  <span>Secure, one-click purchasing with multiple payment options</span>
                </li>
                <li className="flex items-start">
                  <div className="w-6 h-6 rounded-full bg-purple-500 flex items-center justify-center mr-3 mt-1 flex-shrink-0">
                    <span className="text-sm">✓</span>
                  </div>
                  <span>Personalized recommendations based on your interests</span>
                </li>
                <li className="flex items-start">
                  <div className="w-6 h-6 rounded-full bg-purple-500 flex items-center justify-center mr-3 mt-1 flex-shrink-0">
                    <span className="text-sm">✓</span>
                  </div>
                  <span>Customer protection with generous refund policies</span>
                </li>
                <li className="flex items-start">
                  <div className="w-6 h-6 rounded-full bg-purple-500 flex items-center justify-center mr-3 mt-1 flex-shrink-0">
                    <span className="text-sm">✓</span>
                  </div>
                  <span>Seamless access across all your devices</span>
                </li>
              </ul>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="glass-card p-6 rounded-xl">
              <Search className="w-8 h-8 text-purple-300 mb-4" />
              <h4 className="text-xl font-semibold mb-3">Smart Discovery</h4>
              <p className="text-purple-100">
                AI-powered search and recommendation engine that learns your preferences to surface relevant products.
              </p>
            </div>
            
            <div className="glass-card p-6 rounded-xl">
              <CreditCard className="w-8 h-8 text-purple-300 mb-4" />
              <h4 className="text-xl font-semibold mb-3">Flexible Payments</h4>
              <p className="text-purple-100">
                Multiple payment options including credit/debit cards, cryptocurrency, and buy-now-pay-later services.
              </p>
            </div>
            
            <div className="glass-card p-6 rounded-xl">
              <Download className="w-8 h-8 text-purple-300 mb-4" />
              <h4 className="text-xl font-semibold mb-3">Instant Access</h4>
              <p className="text-purple-100">
                Immediate delivery of digital products with cloud storage for your purchases and easy re-downloads.
              </p>
            </div>
            
            <div className="glass-card p-6 rounded-xl">
              <Star className="w-8 h-8 text-purple-300 mb-4" />
              <h4 className="text-xl font-semibold mb-3">Verified Reviews</h4>
              <p className="text-purple-100">
                Authentic customer reviews and ratings to help you make informed purchasing decisions.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Security Section */}
      <section id="security" className="py-20 bg-gradient-purple-indigo">
        <div className="container">
          <h2 className="text-4xl font-bold mb-16 relative inline-block">
            Advanced Security
            <span className="absolute left-0 -bottom-3 w-16 h-1 bg-gradient-to-r from-purple-500 to-purple-300 rounded"></span>
          </h2>
          
          <div className="flex flex-col lg:flex-row items-center mb-16">
            <div className="lg:w-1/2 mb-10 lg:mb-0 lg:pr-10">
              <h3 className="text-3xl font-semibold mb-6">Your Trust Is Our Priority</h3>
              <p className="text-xl text-purple-100 mb-6">
                Elixio implements state-of-the-art security measures to ensure both creators and buyers can transact with complete confidence.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="glassmorphism p-5 rounded-xl">
                  <Fingerprint className="w-8 h-8 text-purple-300 mb-3" />
                  <h4 className="text-lg font-semibold mb-2">Multi-Factor Authentication</h4>
                  <p className="text-sm text-purple-100">
                    Secure your account with multiple verification methods including biometrics and hardware keys.
                  </p>
                </div>
                <div className="glassmorphism p-5 rounded-xl">
                  <Lock className="w-8 h-8 text-purple-300 mb-3" />
                  <h4 className="text-lg font-semibold mb-2">End-to-End Encryption</h4>
                  <p className="text-sm text-purple-100">
                    Your data and files are encrypted in transit and at rest with military-grade protection.
                  </p>
                </div>
                <div className="glassmorphism p-5 rounded-xl">
                  <ShieldCheck className="w-8 h-8 text-purple-300 mb-3" />
                  <h4 className="text-lg font-semibold mb-2">Fraud Prevention</h4>
                  <p className="text-sm text-purple-100">
                    AI-powered fraud detection systems that identify and block suspicious activities.
                  </p>
                </div>
                <div className="glassmorphism p-5 rounded-xl">
                  <ShieldAlert className="w-8 h-8 text-purple-300 mb-3" />
                  <h4 className="text-lg font-semibold mb-2">Privacy Protection</h4>
                  <p className="text-sm text-purple-100">
                    Granular privacy controls and GDPR compliance to protect personal information.
                  </p>
                </div>
              </div>
            </div>
            <div className="lg:w-1/2">
              <div className="glassmorphism p-8 rounded-2xl relative">
                <div className="absolute -top-4 -left-4 bg-purple-600 text-white px-4 py-2 rounded-lg text-sm font-bold">
                  Enterprise-Grade Protection
                </div>
                <div className="rounded-lg bg-gradient-to-br from-purple-900/50 to-indigo-900/50 p-8 aspect-square flex items-center justify-center text-xl font-bold">
                  Security Infrastructure
                </div>
                <div className="mt-6 glassmorphism p-4 rounded-xl">
                  <h5 className="font-semibold mb-2">Security Certifications</h5>
                  <div className="flex flex-wrap justify-around items-center gap-2">
                    <span className="bg-white/20 px-3 py-1 rounded text-sm">SOC 2</span>
                    <span className="bg-white/20 px-3 py-1 rounded text-sm">ISO 27001</span>
                    <span className="bg-white/20 px-3 py-1 rounded text-sm">GDPR</span>
                    <span className="bg-white/20 px-3 py-1 rounded text-sm">CCPA</span>
                    <span className="bg-white/20 px-3 py-1 rounded text-sm">PCI DSS</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="glassmorphism p-8 rounded-2xl mt-10">
            <h3 className="text-2xl font-semibold mb-6 text-center">Security Architecture</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="flex flex-col items-center text-center">
                <div className="rounded-full bg-purple-800 p-5 mb-4">
                  <Network className="w-8 h-8 text-purple-300" />
                </div>
                <h4 className="text-xl font-semibold mb-3">Zero-Knowledge Infrastructure</h4>
                <p className="text-purple-100">
                  Our platform is designed with a zero-knowledge architecture, meaning even we can't access your encryption keys or sensitive data.
                </p>
              </div>
              <div className="flex flex-col items-center text-center">
                <div className="rounded-full bg-purple-800 p-5 mb-4">
                  <FileText className="w-8 h-8 text-purple-300" />
                </div>
                <h4 className="text-xl font-semibold mb-3">Smart Contract Powered</h4>
                <p className="text-purple-100">
                  Optional blockchain-based smart contracts ensure transparent, tamper-proof transactions for high-value digital assets.
                </p>
              </div>
              <div className="flex flex-col items-center text-center">
                <div className="rounded-full bg-purple-800 p-5 mb-4">
                  <BugOff className="w-8 h-8 text-purple-300" />
                </div>
                <h4 className="text-xl font-semibold mb-3">Continuous Security Testing</h4>
                <p className="text-purple-100">
                  Regular penetration testing, bug bounty programs, and independent security audits to identify and address vulnerabilities.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Technology Section */}
      <section className="py-20">
        <div className="container">
          <h2 className="text-4xl font-bold mb-16 relative inline-block">
            Cutting-Edge Technology
            <span className="absolute left-0 -bottom-3 w-16 h-1 bg-gradient-to-r from-purple-500 to-purple-300 rounded"></span>
          </h2>
          
          <div className="glassmorphism p-8 rounded-2xl mb-16">
            <h3 className="text-3xl font-semibold mb-6">Built for the Future</h3>
            <p className="text-xl text-purple-100 mb-8">
              Elixio leverages the most advanced technologies to create a seamless, secure, and intelligent marketplace experience.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              <div className="glass-card p-6 rounded-xl flex flex-col items-center text-center">
                <Brain className="w-12 h-12 text-purple-300 mb-4" />
                <h4 className="text-xl font-semibold mb-3">AI & Machine Learning</h4>
                <p className="text-purple-100">
                  Intelligent systems that optimize everything from search results to fraud detection and personalized recommendations.
                </p>
              </div>
              
              <div className="glass-card p-6 rounded-xl flex flex-col items-center text-center">
                <Blocks className="w-12 h-12 text-purple-300 mb-4" />
                <h4 className="text-xl font-semibold mb-3">Blockchain Integration</h4>
                <p className="text-purple-100">
                  Optional blockchain features for provenance tracking, ownership verification, and transparent royalty payments.
                </p>
              </div>
              
              <div className="glass-card p-6 rounded-xl flex flex-col items-center text-center">
                <Glasses className="w-12 h-12 text-purple-300 mb-4" />
                <h4 className="text-xl font-semibold mb-3">AR & VR Preview</h4>
                <p className="text-purple-100">
                  Preview compatible digital assets in augmented and virtual reality before purchase.
                </p>
              </div>
              
              <div className="glass-card p-6 rounded-xl flex flex-col items-center text-center">
                <Cloud className="w-12 h-12 text-purple-300 mb-4" />
                <h4 className="text-xl font-semibold mb-3">Edge Computing</h4>
                <p className="text-purple-100">
                  Global edge network ensures fast access and downloads regardless of your location.
                </p>
              </div>
            </div>
          </div>
          
          <div className="flex flex-col lg:flex-row items-center gap-10">
            <div className="lg:w-1/2">
              <h3 className="text-3xl font-semibold mb-6">Cross-Platform Experience</h3>
              <p className="text-xl text-purple-100 mb-6">
                Access Elixio seamlessly across all your devices with native applications that sync perfectly.
              </p>
              
              <div className="glassmorphism p-6 rounded-xl mb-6">
                <h4 className="text-xl font-semibold mb-4">Supported Platforms</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="flex flex-col items-center">
                    <Smartphone className="w-10 h-10 mb-2 text-purple-300" />
                    <span>iOS</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <Smartphone className="w-10 h-10 mb-2 text-purple-300" />
                    <span>Android</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <Cpu className="w-10 h-10 mb-2 text-purple-300" />
                    <span>Windows</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <Cpu className="w-10 h-10 mb-2 text-purple-300" />
                    <span>macOS</span>
                  </div>
                </div>
              </div>
              
              <div className="glassmorphism p-6 rounded-xl">
                <h4 className="text-xl font-semibold mb-4">Technical Specifications</h4>
                <ul className="space-y-2">
                  <li className="flex items-start">
                    <div className="w-6 h-6 rounded-full bg-purple-500 flex items-center justify-center mr-3 mt-1 flex-shrink-0">
                      <span className="text-sm">✓</span>
                    </div>
                    <span>Built with modern web technologies for uniform experience</span>
                  </li>
                  <li className="flex items-start">
                    <div className="w-6 h-6 rounded-full bg-purple-500 flex items-center justify-center mr-3 mt-1 flex-shrink-0">
                      <span className="text-sm">✓</span>
                    </div>
                    <span>Offline-first architecture with seamless syncing</span>
                  </li>
                  <li className="flex items-start">
                    <div className="w-6 h-6 rounded-full bg-purple-500 flex items-center justify-center mr-3 mt-1 flex-shrink-0">
                      <span className="text-sm">✓</span>
                    </div>
                    <span>Real-time API for efficient data transfer</span>
                  </li>
                  <li className="flex items-start">
                    <div className="w-6 h-6 rounded-full bg-purple-500 flex items-center justify-center mr-3 mt-1 flex-shrink-0">
                      <span className="text-sm">✓</span>
                    </div>
                    <span>Adaptive UI for all screen sizes and orientations</span>
                  </li>
                </ul>
              </div>
            </div>
            <div className="lg:w-1/2">
              <div className="glassmorphism p-8 rounded-2xl">
                <div className="relative">
                  <div className="rounded-lg bg-gradient-to-br from-purple-900/50 to-indigo-900/50 p-8 aspect-video flex items-center justify-center text-xl font-bold">
                    Cross-Platform Experience
                  </div>
                  <div className="absolute -bottom-4 -right-4 bg-gradient-to-tr from-purple-600 to-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-bold">
                    99.9% Uptime Guarantee
                  </div>
                </div>
                <div className="mt-8">
                  <h4 className="text-xl font-semibold mb-4">Performance Metrics</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="glassmorphism p-4 rounded-xl text-center">
                      <span className="text-3xl font-bold text-purple-300">50ms</span>
                      <p className="text-sm text-purple-100">Average API Response</p>
                    </div>
                    <div className="glassmorphism p-4 rounded-xl text-center">
                      <span className="text-3xl font-bold text-purple-300">2.5s</span>
                      <p className="text-sm text-purple-100">Average Page Load</p>
                    </div>
                    <div className="glassmorphism p-4 rounded-xl text-center">
                      <span className="text-3xl font-bold text-purple-300">100TB</span>
                      <p className="text-sm text-purple-100">Monthly Bandwidth</p>
                    </div>
                    <div className="glassmorphism p-4 rounded-xl text-center">
                      <span className="text-3xl font-bold text-purple-300">24/7</span>
                      <p className="text-sm text-purple-100">Technical Support</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-purple-indigo">
        <div className="container">
          <div className="glassmorphism p-10 rounded-2xl text-center">
            <h2 className="text-4xl font-bold mb-6 subtle-glow">Ready to Transform Your Digital Marketplace Experience?</h2>
            <p className="text-xl text-purple-100 mb-8 max-w-3xl mx-auto">
              Join Elixio today and become part of the next generation of digital commerce. Whether you're a creator or buyer, Elixio offers the most sophisticated, secure, and seamless platform available.
            </p>
            <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-6">
              <Button 
                onClick={() => window.location.href = getLoginUrl()}
                className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 px-10 py-6 text-lg"
              >
                Create Your Account
              </Button>
              <Link href="/marketplace">
                <Button 
                  variant="outline" 
                  className="border-white text-white hover:bg-white hover:text-purple-900 px-10 py-6 text-lg"
                >
                  Explore Products
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 border-t border-white/10">
        <div className="container">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="text-2xl font-bold mb-4 md:mb-0">
              <span className="text-purple-300">Elix</span>
              <span className="text-indigo-300">io</span>
            </div>
            <div className="text-purple-200 text-sm">
              © 2024 Elixio. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
