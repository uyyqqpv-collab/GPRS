import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Card } from "./ui/card";
import { Checkbox } from "./ui/checkbox";
import { GraduationCap, UserCheck, Mail, Lock, Eye, EyeOff, Loader2, AlertCircle, ArrowLeft } from "lucide-react";
import { useAuth } from "../frontend/lib/auth-context";
import { toast } from "sonner@2.0.3";
import { InteractiveBackground } from "./Backgrounds";

type UserType = "student" | "supervisor";

interface LoginProps {
  onNavigateToSignUp: () => void;
  onNavigateToHome: () => void;
}

const REMEMBER_EMAIL_KEY = "gprs_remembered_email";
const REMEMBER_USER_TYPE_KEY = "gprs_remembered_user_type";
const REMEMBER_ME_KEY = "gprs_remember_me";

export function Login({ onNavigateToSignUp, onNavigateToHome }: LoginProps) {
  const { login } = useAuth();
  const [userType, setUserType] = useState<UserType>("student");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  // Load saved email on mount
  useEffect(() => {
    try {
      const savedRememberMe = localStorage.getItem(REMEMBER_ME_KEY);
      if (savedRememberMe === "true") {
        const savedEmail = localStorage.getItem(REMEMBER_EMAIL_KEY);
        const savedUserType = localStorage.getItem(REMEMBER_USER_TYPE_KEY) as UserType | null;
        
        if (savedEmail) {
          setEmail(savedEmail);
          setRememberMe(true);
          console.log("✅ Loaded saved email:", savedEmail);
        }
        
        if (savedUserType && (savedUserType === "student" || savedUserType === "supervisor")) {
          setUserType(savedUserType);
          console.log("✅ Loaded saved user type:", savedUserType);
        }
      }
    } catch (error) {
      console.error("Error loading saved email:", error);
    }
  }, []);

  // Validate Email
  const validateEmail = (email: string): boolean => {
    setEmailError("");
    
    if (!email) {
      setEmailError("Email is required");
      return false;
    }

    if (userType === "student") {
      const studentEmailRegex = /^\d+@stu\.bu\.edu\.sa$/;
      if (!studentEmailRegex.test(email)) {
        setEmailError("Student email must start with student ID and end with @stu.bu.edu.sa");
        return false;
      }
    } else {
      const supervisorEmailRegex = /^[a-zA-Z0-9._%+-]+@bu\.edu\.sa$/;
      if (!supervisorEmailRegex.test(email)) {
        setEmailError("Supervisor email must end with @bu.edu.sa");
        return false;
      }
      if (email.match(/^\d+@stu\.bu\.edu\.sa$/)) {
        setEmailError("Supervisor email should not start with numbers");
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate email
    if (!validateEmail(email)) {
      return;
    }

    if (!password) {
      toast.error("Password is required");
      return;
    }

    setLoading(true);

    try {
      await login(email, password, userType);
      
      // Save or clear email based on remember me checkbox
      if (rememberMe) {
        localStorage.setItem(REMEMBER_EMAIL_KEY, email);
        localStorage.setItem(REMEMBER_USER_TYPE_KEY, userType);
        localStorage.setItem(REMEMBER_ME_KEY, "true");
        console.log("💾 Saved email for next login:", email);
      } else {
        localStorage.removeItem(REMEMBER_EMAIL_KEY);
        localStorage.removeItem(REMEMBER_USER_TYPE_KEY);
        localStorage.removeItem(REMEMBER_ME_KEY);
        console.log("🗑️ Cleared saved email");
      }
      
      toast.success("Login successful! Welcome back");
    } catch (error: any) {
      console.error("Login error:", error);
      toast.error(error.message || "Login failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      <InteractiveBackground />
      
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md relative z-10"
      >
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={onNavigateToHome}
          className="mb-4 hover:bg-emerald-900/5"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Home
        </Button>

        {/* Header */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200 }}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-emerald-900/10 to-slate-700/10 text-emerald-900 px-4 py-2 rounded-full mb-4 border border-emerald-800/20"
          >
            <Lock className="w-4 h-4" />
            <span className="text-sm">Secure Login</span>
          </motion.div>

          <h1 className="text-3xl md:text-4xl mb-3 bg-gradient-to-r from-emerald-900 via-slate-800 to-teal-900 bg-clip-text text-transparent">
            Login to GPRS
          </h1>
          <p className="text-slate-600">
            Access your GPRS dashboard
          </p>
        </div>

        <Card className="border-2 border-emerald-900/10 shadow-xl p-6 bg-white/95 backdrop-blur-sm">
          {/* User Type Toggle */}
          <div className="flex gap-3 mb-6">
            <motion.button
              type="button"
              onClick={() => {
                setUserType("student");
                // Only clear email if it's not the saved email or if remember me is unchecked
                const savedEmail = localStorage.getItem(REMEMBER_EMAIL_KEY);
                const savedUserType = localStorage.getItem(REMEMBER_USER_TYPE_KEY);
                if (!rememberMe || savedUserType !== "student" || email !== savedEmail) {
                  setEmail("");
                }
                setEmailError("");
              }}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 transition-all duration-300 ${
                userType === "student"
                  ? "bg-gradient-to-r from-emerald-800 to-emerald-900 text-white border-emerald-800 shadow-lg"
                  : "bg-slate-50 text-slate-600 border-slate-200 hover:border-emerald-700 hover:bg-slate-100"
              }`}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <GraduationCap className="w-5 h-5" />
              <span className="text-sm">Student</span>
            </motion.button>

            <motion.button
              type="button"
              onClick={() => {
                setUserType("supervisor");
                // Only clear email if it's not the saved email or if remember me is unchecked
                const savedEmail = localStorage.getItem(REMEMBER_EMAIL_KEY);
                const savedUserType = localStorage.getItem(REMEMBER_USER_TYPE_KEY);
                if (!rememberMe || savedUserType !== "supervisor" || email !== savedEmail) {
                  setEmail("");
                }
                setEmailError("");
              }}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 transition-all duration-300 ${
                userType === "supervisor"
                  ? "bg-gradient-to-r from-slate-800 to-slate-900 text-white border-slate-800 shadow-lg"
                  : "bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-700 hover:bg-slate-100"
              }`}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <UserCheck className="w-5 h-5" />
              <span className="text-sm">Supervisor</span>
            </motion.button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* University Email */}
            <div className="space-y-2">
              <Label htmlFor="email" className="text-slate-700">
                University Email
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <Input
                  id="email"
                  type="email"
                  placeholder={
                    userType === "student" 
                      ? "123456789@stu.bu.edu.sa" 
                      : "professor@bu.edu.sa"
                  }
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setEmailError("");
                  }}
                  onBlur={() => validateEmail(email)}
                  className={`pl-10 pr-4 py-6 bg-slate-50 border-slate-200 focus:border-emerald-800 focus:ring-emerald-800 ${
                    emailError ? "border-red-500 focus:border-red-500" : ""
                  }`}
                  required
                />
              </div>
              {emailError && (
                <div className="flex items-start gap-2 text-xs text-red-600 bg-red-50 p-2 rounded-lg">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>{emailError}</span>
                </div>
              )}
              <p className="text-xs text-slate-500">
                {userType === "student" 
                  ? "✓ Must start with student ID and end with @stu.bu.edu.sa"
                  : "✓ Must end with @bu.edu.sa"}
              </p>
            </div>

            {/* Password */}
            <div className="space-y-2">
              <Label htmlFor="password" className="text-slate-700">
                Password
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 pr-12 py-6 bg-slate-50 border-slate-200 focus:border-emerald-800 focus:ring-emerald-800"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center space-x-2">
              <Checkbox
                id="remember"
                checked={rememberMe}
                onCheckedChange={(checked) => setRememberMe(checked as boolean)}
                className="border-emerald-800 data-[state=checked]:bg-emerald-800 data-[state=checked]:text-white"
              />
              <label
                htmlFor="remember"
                className="text-sm text-slate-600 cursor-pointer select-none"
              >
                Remember my email for next time
              </label>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={loading || !!emailError}
              className={`w-full py-6 text-lg shadow-lg hover:shadow-xl transition-all duration-300 ${
                userType === "student"
                  ? "bg-gradient-to-r from-emerald-800 to-emerald-900 hover:from-emerald-900 hover:to-slate-800"
                  : "bg-gradient-to-r from-slate-800 to-slate-900 hover:from-slate-900 hover:to-emerald-800"
              }`}
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Logging in...
                </>
              ) : (
                `Login as ${userType === "student" ? "Student" : "Supervisor"}`
              )}
            </Button>

            {/* Sign Up Link */}
            <div className="text-center pt-2">
              <button
                type="button"
                onClick={onNavigateToSignUp}
                className="text-sm text-slate-600 hover:text-emerald-800 transition-colors"
              >
                Don't have an account?{" "}
                <span className="text-emerald-800 underline">Sign up</span>
              </button>
            </div>
          </form>
        </Card>
      </motion.div>
    </div>
  );
}
