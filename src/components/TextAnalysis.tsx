import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { ArrowLeft, Sparkles, Loader2, CheckCircle2, AlertCircle, Target, TrendingUp, Users as UsersIcon, Lightbulb, AlertTriangle } from "lucide-react";
import { InteractiveBackground } from "./Backgrounds";
import { useAuth } from "../frontend/lib/auth-context";
import { projectId, publicAnonKey } from "../utils/supabase/info";

interface TextAnalysisProps {
  onBack: () => void;
}

interface AnalysisResult {
  project_title: string;
  summary: string;
  domain: string;
  scope: string;
  required_skills: string[];
  skills_comparison: {
    student_skills: string[];
    matching_skills: string[];
    missing_skills: string[];
    compatibility_level: string;
  };
  swot_analysis: {
    strengths: string[];
    weaknesses: string[];
    opportunities: string[];
    threats: string[];
  };
  implementation_plan: string[];
  recommended_technologies: string[];
  recommended_supervisors: Array<{
    name: string;
    department: string;
    reason: string;
    relation: string;
  }>;
  similar_projects_analysis: Array<{
    project_title: string;
    similarity_reason: string;
    summary: string;
  }>;
  target_audience: string;
  final_summary: string;
}

export function TextAnalysis({ onBack }: TextAnalysisProps) {
  const { user } = useAuth(); // جلب بيانات المستخدم المسجل
  const [projectIdea, setProjectIdea] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Supabase API configuration
  const API_BASE_URL = `https://${projectId}.supabase.co/functions/v1`;

  const handleAnalyze = async () => {
    if (!projectIdea.trim()) {
      setError("Please enter your project idea");
      return;
    }

    // التحقق من أن المستخدم مسجل دخول
    if (!user?.email) {
      setError("Please login to use this feature");
      return;
    }

    // التحقق من الحد الأدنى للكلمات
    const wordCount = projectIdea.trim().split(/\s+/).length;
    if (wordCount < 20) {
      setError(`Your project description is too short. Please provide at least 20 words (current: ${wordCount})`);
      return;
    }

    setAnalyzing(true);
    setError(null);

    try {
      console.log("📤 Sending analysis request...");
      console.log("📧 User email:", user.email);
      console.log("📝 Project summary length:", projectIdea.trim().length);
      
      const response = await fetch(`${API_BASE_URL}/make-server-287cd10c/save-idea-analysis`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${publicAnonKey}`,
        },
        body: JSON.stringify({
          email: user.email,
          projectSummary: projectIdea.trim()
        })
      });

      console.log("📥 Response status:", response.status);
      console.log("📥 Response headers:", Object.fromEntries(response.headers.entries()));
      
      // Get response text first
      const responseText = await response.text();
      console.log("📥 Raw response:", responseText);
      
      // Try to parse JSON
      let data;
      try {
        data = JSON.parse(responseText);
      } catch (parseError) {
        console.error("❌ JSON parse error:", parseError);
        console.error("❌ Response text:", responseText);
        throw new Error(`Server returned invalid JSON. Response: ${responseText.substring(0, 200)}`);
      }
      
      console.log("📥 Parsed API Response:", data);

      if (!response.ok || data.status === 'error') {
        throw new Error(data.message || "Failed to analyze project idea");
      }

      // استخراج التحليل من الـ response
      const analysis = data.analysis_results?.openai_analysis?.[0];
      
      if (!analysis) {
        console.error("❌ No analysis found in response:", data);
        throw new Error("Invalid response format from server");
      }

      setResult(analysis);
      console.log("✅ Analysis completed successfully");

    } catch (err: any) {
      console.error("❌ Analysis error:", err);
      setError(err.message || "Failed to analyze your project. Please try again.");
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      <InteractiveBackground />
      
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-lg border-b border-emerald-900/10 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              onClick={onBack}
              className="hover:bg-emerald-900/5"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Hub
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-4xl mx-auto"
        >
          {/* Title Section */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-emerald-900/10 to-slate-700/10 text-emerald-900 px-4 py-2 rounded-full mb-4 border border-emerald-800/20">
              <Sparkles className="w-4 h-4" />
              <span className="text-sm">AI-Powered Analysis</span>
            </div>
            <h1 className="text-4xl md:text-5xl mb-4 bg-gradient-to-r from-emerald-900 via-slate-800 to-teal-900 bg-clip-text text-transparent">
              Smart Analysis
            </h1>
            <p className="text-lg text-slate-600">
              Enter your project idea and get comprehensive AI-powered insights
            </p>
            {user && (
              <p className="text-sm text-emerald-800 mt-2">
                Analyzing as: {user.name || user.email}
              </p>
            )}
          </div>

          {/* Error Message */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6"
            >
              <Card className="border-2 border-red-300 bg-red-50">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-red-800 font-medium">Error</p>
                      <p className="text-red-700 text-sm">{error}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Input Section */}
          {!result && (
            <Card className="border-2 border-emerald-900/10 shadow-lg mb-8">
              <CardHeader>
                <CardTitle>Describe Your Project Idea</CardTitle>
                <CardDescription>
                  Provide a detailed description of your graduation project idea (minimum 20 words)
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  placeholder="Example: I want to build an AI-powered healthcare diagnosis system that uses machine learning to analyze medical images and provide accurate diagnostic recommendations to doctors. The system will integrate computer vision and deep learning to detect diseases from X-rays and CT scans..."
                  value={projectIdea}
                  onChange={(e) => {
                    setProjectIdea(e.target.value);
                    setError(null);
                  }}
                  className="min-h-[200px] border-emerald-900/20 focus:border-emerald-800"
                  disabled={analyzing}
                />
                <div className="flex items-center justify-between text-sm text-slate-600">
                  <span>
                    {projectIdea.trim().split(/\s+/).filter(Boolean).length} / 20 words minimum
                  </span>
                  {projectIdea.trim().split(/\s+/).filter(Boolean).length >= 20 && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  )}
                </div>
                <Button
                  onClick={handleAnalyze}
                  disabled={!projectIdea.trim() || analyzing || !user}
                  className="w-full text-lg py-6 bg-gradient-to-r from-emerald-800 to-emerald-900 hover:from-emerald-900 hover:to-slate-800 shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  {analyzing ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Analyzing your idea... (this may take 30-60 seconds)
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5 mr-2" />
                      Analyze Project
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Results Section */}
          <AnimatePresence>
            {result && (
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -30 }}
                transition={{ duration: 0.6 }}
                className="space-y-6"
              >
                {/* New Analysis Button */}
                <div className="flex justify-center mb-6">
                  <Button
                    onClick={() => {
                      setResult(null);
                      setProjectIdea("");
                      setError(null);
                    }}
                    variant="outline"
                    className="border-emerald-800 text-emerald-900 hover:bg-emerald-900/5"
                  >
                    Start New Analysis
                  </Button>
                </div>

                {/* Project Title */}
                <Card className="border-2 border-emerald-900/20 shadow-lg bg-gradient-to-br from-emerald-50 to-white">
                  <CardHeader>
                    <CardTitle className="text-2xl text-emerald-900">
                      {result.project_title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-slate-700">{result.summary}</p>
                    <div className="mt-4 flex gap-3">
                      <Badge className="bg-emerald-900 text-white">
                        {result.domain}
                      </Badge>
                      <Badge variant="outline" className="border-emerald-800 text-emerald-900">
                        {result.scope}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>

                {/* Skills Comparison */}
                <Card className="border-2 border-emerald-900/10 shadow-lg">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Target className="w-5 h-5 text-emerald-800" />
                      Skills Analysis
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Student Skills */}
                    <div>
                      <h4 className="text-sm font-semibold text-slate-700 mb-2">Your Current Skills:</h4>
                      <div className="flex flex-wrap gap-2">
                        {result.skills_comparison.student_skills.map((skill) => (
                          <Badge key={skill} variant="secondary" className="bg-slate-100">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {/* Matching Skills */}
                    <div>
                      <h4 className="text-sm font-semibold text-emerald-700 mb-2 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4" />
                        Matching Skills:
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {result.skills_comparison.matching_skills.map((skill) => (
                          <Badge key={skill} className="bg-emerald-900/10 text-emerald-900">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {/* Missing Skills */}
                    <div>
                      <h4 className="text-sm font-semibold text-orange-700 mb-2 flex items-center gap-2">
                        <AlertCircle className="w-4 h-4" />
                        Skills to Develop:
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {result.skills_comparison.missing_skills.map((skill) => (
                          <Badge key={skill} variant="outline" className="border-orange-500 text-orange-700">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {/* Compatibility Level */}
                    <div className="pt-3 border-t border-emerald-900/10">
                      <p className="text-sm text-slate-600">
                        Compatibility Level: 
                        <span className="ml-2 font-semibold text-emerald-900">
                          {result.skills_comparison.compatibility_level}
                        </span>
                      </p>
                    </div>
                  </CardContent>
                </Card>

                {/* Required Skills */}
                <Card className="border-2 border-emerald-900/10 shadow-lg">
                  <CardHeader>
                    <CardTitle>Required Skills for This Project</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {result.required_skills.map((skill) => (
                        <Badge key={skill} variant="secondary" className="bg-slate-100 text-slate-800">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* SWOT Analysis */}
                <Card className="border-2 border-emerald-900/10 shadow-lg">
                  <CardHeader>
                    <CardTitle>SWOT Analysis</CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="flex items-center gap-2 mb-3 text-emerald-900">
                        <CheckCircle2 className="w-4 h-4" />
                        Strengths
                      </h4>
                      <ul className="space-y-2">
                        {result.swot_analysis.strengths.map((item, i) => (
                          <li key={i} className="text-sm text-slate-700 pl-4 border-l-2 border-emerald-800">
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="flex items-center gap-2 mb-3 text-orange-700">
                        <AlertCircle className="w-4 h-4" />
                        Weaknesses
                      </h4>
                      <ul className="space-y-2">
                        {result.swot_analysis.weaknesses.map((item, i) => (
                          <li key={i} className="text-sm text-slate-700 pl-4 border-l-2 border-orange-500">
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="flex items-center gap-2 mb-3 text-blue-700">
                        <TrendingUp className="w-4 h-4" />
                        Opportunities
                      </h4>
                      <ul className="space-y-2">
                        {result.swot_analysis.opportunities.map((item, i) => (
                          <li key={i} className="text-sm text-slate-700 pl-4 border-l-2 border-blue-500">
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="flex items-center gap-2 mb-3 text-red-700">
                        <AlertCircle className="w-4 h-4" />
                        Threats
                      </h4>
                      <ul className="space-y-2">
                        {result.swot_analysis.threats.map((item, i) => (
                          <li key={i} className="text-sm text-slate-700 pl-4 border-l-2 border-red-500">
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </CardContent>
                </Card>

                {/* Implementation Plan */}
                <Card className="border-2 border-emerald-900/10 shadow-lg">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Lightbulb className="w-5 h-5 text-emerald-800" />
                      Implementation Plan
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ol className="space-y-3">
                      {result.implementation_plan.map((step, i) => (
                        <li key={i} className="flex gap-3">
                          <span className="flex-shrink-0 w-6 h-6 rounded-full bg-emerald-900 text-white text-sm flex items-center justify-center">
                            {i + 1}
                          </span>
                          <span className="text-slate-700">{step}</span>
                        </li>
                      ))}
                    </ol>
                  </CardContent>
                </Card>

                {/* Recommended Technologies */}
                <Card className="border-2 border-emerald-900/10 shadow-lg">
                  <CardHeader>
                    <CardTitle>Recommended Technologies</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {result.recommended_technologies.map((tech) => (
                        <Badge key={tech} className="bg-teal-900/10 text-teal-900">
                          {tech}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Suggested Supervisors */}
                <Card className="border-2 border-emerald-900/10 shadow-lg">
                  <CardHeader>
                    <CardTitle>Suggested Supervisors</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {result.recommended_supervisors.map((supervisor, index) => (
                      <div key={index} className="p-4 bg-slate-50 rounded-lg space-y-2">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-semibold text-emerald-900">{supervisor.name}</p>
                            <p className="text-sm text-slate-600">{supervisor.department}</p>
                          </div>
                          <Badge className={
                            supervisor.relation.includes('ضمن') 
                              ? "bg-emerald-900 text-white" 
                              : "bg-slate-600 text-white"
                          }>
                            {supervisor.relation}
                          </Badge>
                        </div>
                        <p className="text-sm text-slate-700">{supervisor.reason}</p>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                {/* Similar Projects */}
                <Card className="border-2 border-emerald-900/10 shadow-lg">
                  <CardHeader>
                    <CardTitle>Similar Projects</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {result.similar_projects_analysis.map((project, index) => (
                      <div key={index} className="p-4 bg-slate-50 rounded-lg space-y-2">
                        <p className="font-semibold text-slate-900">{project.project_title}</p>
                        <p className="text-sm text-emerald-700">{project.similarity_reason}</p>
                        <p className="text-sm text-slate-600">{project.summary}</p>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                {/* Target Audience */}
                <Card className="border-2 border-emerald-900/10 shadow-lg">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <UsersIcon className="w-5 h-5 text-emerald-800" />
                      Target Audience
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-slate-700">{result.target_audience}</p>
                  </CardContent>
                </Card>

                {/* Final Summary */}
                <Card className="border-2 border-emerald-800/30 shadow-lg bg-gradient-to-br from-emerald-50 to-slate-50">
                  <CardHeader>
                    <CardTitle className="text-emerald-900">Final Summary</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-slate-700 leading-relaxed">{result.final_summary}</p>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </main>
    </div>
  );
}
