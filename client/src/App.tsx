import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import { PWAInstallPrompt } from "./components/PWAInstallPrompt";
import CookieConsent from "./components/CookieConsent";
import AIChatbot from "./components/AIChatbot";
import AccessibilitySettings from "./components/AccessibilitySettings";
import TextToSpeech from "./components/TextToSpeech";
import Marketplace from "./pages/Marketplace";
import ProductDetail from "./pages/ProductDetail";
import CreatorDashboard from "./pages/CreatorDashboard";
import BuyerLibrary from "./pages/BuyerLibrary";
import Analytics from "./pages/Analytics";
import SessionDashboard from "./pages/SessionDashboard";
import ConsentManagement from "./pages/ConsentManagement";
import TermsOfUse from "./pages/TermsOfUse";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import Register from "./pages/Register";
import DocumentVersionHistory from "./pages/DocumentVersionHistory";
import { RoleProvider } from "./contexts/RoleContext";
import LegalUpdateNotification from "./components/LegalUpdateNotification";
import AdminModerationPanel from "./pages/AdminModerationPanel";
import FeedbackAnalyticsDashboard from "./pages/FeedbackAnalyticsDashboard";
import CreatorPerformanceInsights from "./pages/CreatorPerformanceInsights";
import PersonalizedRecommendations from "./pages/PersonalizedRecommendations";

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path="/marketplace" component={Marketplace} />
      <Route path="/product/:id" component={ProductDetail} />
      <Route path="/creator-dashboard" component={CreatorDashboard} />
      <Route path="/analytics" component={Analytics} />
      <Route path="/sessions" component={SessionDashboard} />
      <Route path="/consent" component={ConsentManagement} />
      <Route path="/terms" component={TermsOfUse} />
      <Route path="/privacy-policy" component={PrivacyPolicy} />
      <Route path="/register" component={Register} />
      <Route path="/document-history" component={DocumentVersionHistory} />
      <Route path="/buyer-library" component={BuyerLibrary} />
      <Route path="/admin/moderation" component={AdminModerationPanel} />
      <Route path="/admin/analytics" component={FeedbackAnalyticsDashboard} />
      <Route path="/creator/insights" component={CreatorPerformanceInsights} />
      <Route path="/recommendations" component={PersonalizedRecommendations} />
      <Route path={"/404"} component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="dark"
        // switchable
      >
        <RoleProvider>
          <TooltipProvider>
            <Toaster />
            <LegalUpdateNotification />
            <CookieConsent />
            <PWAInstallPrompt />
            <AIChatbot />
            <AccessibilitySettings />
            <TextToSpeech />
            <Router />
          </TooltipProvider>
        </RoleProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
