import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Eye, EyeOff, Key, Fingerprint, Github, Mail } from "lucide-react";
import { APP_LOGO, APP_TITLE } from "@/const";

type AuthMode = "login" | "register";
type AuthMethod = "password" | "magic-link" | "biometric";

export default function AuthPage() {
  const [mode, setMode] = useState<AuthMode>("login");
  const [authMethod, setAuthMethod] = useState<AuthMethod>("password");
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [trustDevice, setTrustDevice] = useState(false);

  const handleMagicLinkSubmit = async () => {
    if (!email) {
      setMessage("Please enter your email");
      return;
    }

    setLoading(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setMessage(
        `Magic link sent to ${email}. Check your inbox for the authentication link.`
      );
      setEmail("");
    } catch (error) {
      setMessage("Failed to send magic link. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async () => {
    if (mode === "register") {
      if (!username || !email || !password || !confirmPassword) {
        setMessage("Please fill in all fields");
        return;
      }
      if (password !== confirmPassword) {
        setMessage("Passwords do not match");
        return;
      }
      if (!acceptTerms) {
        setMessage("Please accept the terms and privacy policy");
        return;
      }
    } else {
      if (!email || !password) {
        setMessage("Please enter your email and password");
        return;
      }
    }

    setLoading(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setMessage(
        mode === "register"
          ? "Account created successfully!"
          : "Logged in successfully!"
      );
      // Reset form
      setEmail("");
      setPassword("");
      setConfirmPassword("");
      setUsername("");
    } catch (error) {
      setMessage("Authentication failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleBiometric = async () => {
    setLoading(true);
    try {
      // Simulate biometric authentication
      await new Promise((resolve) => setTimeout(resolve, 1500));
      setMessage("Biometric authentication successful!");
    } catch (error) {
      setMessage("Biometric authentication failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-slate-900/80 border-purple-500/20 backdrop-blur-sm">
        <div className="p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <img
                src={APP_LOGO}
                alt={APP_TITLE}
                className="w-12 h-12 rounded-full"
              />
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">
              {mode === "register" ? "Create Account" : "Welcome Back"}
            </h1>
            <p className="text-gray-400">
              {mode === "register"
                ? "Start tracking your moods today"
                : "Sign in to continue to your account"}
            </p>
          </div>

          {/* Mode Tabs */}
          <div className="flex gap-2 mb-6 bg-slate-800/50 p-1 rounded-lg">
            <button
              onClick={() => setMode("login")}
              className={`flex-1 py-2 px-4 rounded font-semibold transition-colors ${
                mode === "login"
                  ? "bg-purple-600 text-white"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              Login
            </button>
            <button
              onClick={() => setMode("register")}
              className={`flex-1 py-2 px-4 rounded font-semibold transition-colors ${
                mode === "register"
                  ? "bg-purple-600 text-white"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              Register
            </button>
          </div>

          {/* Auth Method Selector */}
          <div className="mb-6 space-y-2">
            <label className="text-sm font-semibold text-gray-300">
              Authentication Method
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setAuthMethod("password")}
                className={`py-2 px-3 rounded border transition-colors text-sm font-medium ${
                  authMethod === "password"
                    ? "border-purple-500 bg-purple-500/10 text-purple-400"
                    : "border-gray-600 text-gray-400 hover:border-gray-500"
                }`}
              >
                Password
              </button>
              <button
                onClick={() => setAuthMethod("magic-link")}
                className={`py-2 px-3 rounded border transition-colors text-sm font-medium ${
                  authMethod === "magic-link"
                    ? "border-purple-500 bg-purple-500/10 text-purple-400"
                    : "border-gray-600 text-gray-400 hover:border-gray-500"
                }`}
              >
                Magic Link
              </button>
            </div>
          </div>

          {/* Form Fields */}
          {authMethod === "password" ? (
            <div className="space-y-4 mb-6">
              {mode === "register" && (
                <div>
                  <label className="block text-sm font-semibold text-gray-300 mb-2">
                    Username
                  </label>
                  <Input
                    type="text"
                    placeholder="Choose a username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="bg-slate-800/50 border-gray-700 text-white placeholder-gray-500"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-semibold text-gray-300 mb-2">
                  Email
                </label>
                <Input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-slate-800/50 border-gray-700 text-white placeholder-gray-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-300 mb-2">
                  Password
                </label>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    placeholder={
                      mode === "register"
                        ? "Create password"
                        : "Enter your password"
                    }
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="bg-slate-800/50 border-gray-700 text-white placeholder-gray-500 pr-10"
                  />
                  <button
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-300"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {mode === "register" && (
                <div>
                  <label className="block text-sm font-semibold text-gray-300 mb-2">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder="Confirm your password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="bg-slate-800/50 border-gray-700 text-white placeholder-gray-500 pr-10"
                    />
                    <button
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-300"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              )}

              {mode === "login" && (
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="trust"
                    checked={trustDevice}
                    onChange={(e) => setTrustDevice(e.target.checked)}
                    className="w-4 h-4 rounded border-gray-600 bg-slate-800"
                  />
                  <label htmlFor="trust" className="text-sm text-gray-400">
                    Trust this device
                  </label>
                </div>
              )}

              {mode === "register" && (
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="terms"
                    checked={acceptTerms}
                    onChange={(e) => setAcceptTerms(e.target.checked)}
                    className="w-4 h-4 rounded border-gray-600 bg-slate-800"
                  />
                  <label htmlFor="terms" className="text-sm text-gray-400">
                    I accept the terms and privacy policy
                  </label>
                </div>
              )}

              <Button
                onClick={handlePasswordSubmit}
                disabled={loading}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2"
              >
                {loading ? "Processing..." : mode === "register" ? "Create Account" : "Sign in"}
              </Button>
            </div>
          ) : (
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-semibold text-gray-300 mb-2">
                  Email
                </label>
                <Input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-slate-800/50 border-gray-700 text-white placeholder-gray-500"
                />
              </div>
              <Button
                onClick={handleMagicLinkSubmit}
                disabled={loading}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2 flex items-center justify-center gap-2"
              >
                <Key className="w-4 h-4" />
                {loading ? "Sending..." : "Send Magic Link"}
              </Button>
            </div>
          )}

          {/* Message */}
          {message && (
            <div className="mb-6 p-3 rounded bg-purple-500/10 border border-purple-500/30 text-sm text-purple-300">
              {message}
            </div>
          )}

          {/* Divider */}
          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-700" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-slate-900 text-gray-400">
                OR CONTINUE WITH
              </span>
            </div>
          </div>

          {/* Social Login */}
          <div className="space-y-3 mb-6">
            <Button
              variant="outline"
              className="w-full border-gray-700 text-gray-300 hover:bg-slate-800"
            >
              <Mail className="w-4 h-4 mr-2" />
              Google
            </Button>
            <Button
              variant="outline"
              className="w-full border-gray-700 text-gray-300 hover:bg-slate-800"
            >
              <Github className="w-4 h-4 mr-2" />
              GitHub
            </Button>
          </div>

          {/* Biometric */}
          <Button
            onClick={handleBiometric}
            disabled={loading}
            variant="outline"
            className="w-full border-gray-700 text-gray-300 hover:bg-slate-800 mb-6"
          >
            <Fingerprint className="w-4 h-4 mr-2" />
            Use Biometrics
          </Button>

          {/* Footer */}
          <p className="text-center text-xs text-gray-500">
            Protected with 🔐 end-to-end encryption
          </p>
        </div>
      </Card>
    </div>
  );
}
