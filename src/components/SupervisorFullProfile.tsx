import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Separator } from "./ui/separator";
import { GoogleScholarLink } from "./GoogleScholarLink";
import { 
  ArrowLeft, 
  User, 
  GraduationCap,
  Sparkles,
  Award,
  Mail,
  Star,
  ExternalLink,
  Lightbulb,
  FileText,
  BookOpen,
  School,
  Rocket,
  Target,
  Code,
  Users
} from "lucide-react";
import { InteractiveBackground } from "./Backgrounds";
import { getSupervisorById } from "../frontend/lib/api";
import { projectId, publicAnonKey } from "../utils/supabase/info";

interface SupervisorFullProfileProps {
  supervisorId: string;
  onBack: () => void;
}

// Floating particle component
const FloatingParticle = ({ delay = 0 }: { delay?: number }) => (
  <motion.div
    className="absolute w-2 h-2 bg-cyan-400/30 rounded-full"
    style={{
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
    }}
    animate={{
      y: [0, -30, 0],
      opacity: [0, 1, 0],
      scale: [0, 1, 0],
    }}
    transition={{
      duration: 3,
      repeat: Infinity,
      delay: delay,
      ease: "easeInOut"
    }}
  />
);

export function SupervisorFullProfile({ supervisorId, onBack }: SupervisorFullProfileProps) {
  const [supervisor, setSupervisor] = useState<any>(null);
  const [myIdeas, setMyIdeas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingIdeas, setLoadingIdeas] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchSupervisorData() {
      try {
        setLoading(true);
        setError(null);
        console.log('🔍 [SupervisorFullProfile] Fetching supervisor:', supervisorId);
        
        const data = await getSupervisorById(supervisorId);
        console.log('✅ [SupervisorFullProfile] Supervisor data:', data);
        setSupervisor(data);
        
        // Fetch My Ideas from KV store if supervisor email is available
        if (data?.email) {
          fetchMyIdeas(data.email);
        } else {
          setLoadingIdeas(false);
        }
      } catch (err) {
        console.error('❌ [SupervisorFullProfile] Error:', err);
        setError(err instanceof Error ? err.message : 'Failed to load supervisor profile');
        setLoadingIdeas(false);
      } finally {
        setLoading(false);
      }
    }

    async function fetchMyIdeas(email: string) {
      try {
        setLoadingIdeas(true);
        console.log('🔍 [SupervisorFullProfile] Fetching My Ideas for:', email);
        
        const response = await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-287cd10c/supervisor/ideas?email=${encodeURIComponent(email)}`,
          {
            method: 'GET',
            headers: {
              'Authorization': `Bearer ${publicAnonKey}`,
              'Content-Type': 'application/json'
            }
          }
        );

        if (response.ok) {
          const data = await response.json();
          console.log('✅ [SupervisorFullProfile] My Ideas loaded:', data.ideas?.length || 0);
          setMyIdeas(data.ideas || []);
        } else {
          console.warn('⚠️ [SupervisorFullProfile] Failed to load My Ideas');
          setMyIdeas([]);
        }
      } catch (err) {
        console.error('❌ [SupervisorFullProfile] Error fetching My Ideas:', err);
        setMyIdeas([]);
      } finally {
        setLoadingIdeas(false);
      }
    }

    if (supervisorId) {
      fetchSupervisorData();
    }
  }, [supervisorId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-cyan-50/30 to-emerald-50/20">
        <div className="text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-16 h-16 border-4 border-cyan-600 border-t-transparent rounded-full mx-auto mb-4"
          />
          <p className="text-lg text-slate-600">Loading supervisor profile...</p>
        </div>
      </div>
    );
  }

  if (error || !supervisor) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-cyan-50/30 to-emerald-50/20">
        <Card className="max-w-md w-full">
          <CardContent className="p-6 text-center">
            <p className="text-red-600 mb-4">{error || 'Supervisor not found'}</p>
            <Button onClick={onBack}>Back to Supervisors</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-cyan-50/30 to-emerald-50/20 relative overflow-hidden">
      <InteractiveBackground />
      
      {/* Floating particles */}
      {[...Array(8)].map((_, i) => (
        <FloatingParticle key={i} delay={i * 0.5} />
      ))}

      {/* Header */}
      <motion.header 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="relative z-10 bg-white/80 backdrop-blur-lg border-b border-slate-900/10 sticky top-0"
      >
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Button
              onClick={onBack}
              variant="ghost"
              className="gap-2 hover:bg-cyan-50"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Supervisors
            </Button>
            <Badge className="bg-cyan-600 text-white">
              Supervisor Profile
            </Badge>
          </div>
        </div>
      </motion.header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-5xl mx-auto"
        >
          {/* Profile Header Card */}
          <Card className="mb-6 border-2 border-slate-900/10 bg-white/90 backdrop-blur-sm shadow-xl overflow-hidden">
            {/* Animated Background */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <motion.div
                className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-cyan-400/10 to-transparent rounded-full blur-3xl"
                animate={{
                  scale: [1, 1.2, 1],
                  opacity: [0.3, 0.5, 0.3]
                }}
                transition={{
                  duration: 5,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              />
            </div>

            <CardContent className="p-8 relative z-10">
              <div className="flex items-start gap-6">
                {/* Avatar */}
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", duration: 0.6 }}
                  className="flex-shrink-0"
                >
                  <div className="w-32 h-32 bg-gradient-to-br from-slate-800 via-slate-700 to-cyan-700 rounded-3xl flex items-center justify-center shadow-2xl">
                    <GraduationCap className="w-16 h-16 text-white" />
                  </div>
                </motion.div>

                {/* Info */}
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <motion.h1
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                        className="text-4xl text-slate-900 mb-2"
                      >
                        {supervisor.name || 'Unknown Supervisor'}
                      </motion.h1>
                      
                      {supervisor.specialization && supervisor.specialization !== 'N/A' && (
                        <motion.p
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.3 }}
                          className="text-lg text-slate-600 mb-3"
                        >
                          {supervisor.specialization}
                        </motion.p>
                      )}

                      {/* Rating */}
                      {supervisor.rating > 0 && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.4 }}
                          className="flex items-center gap-2"
                        >
                          <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
                          <span className="text-lg text-amber-700">{supervisor.rating}</span>
                          <span className="text-sm text-slate-500">Rating</span>
                        </motion.div>
                      )}
                    </div>

                    {/* Google Scholar Link */}
                    {supervisor.authorId && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.5 }}
                      >
                        <GoogleScholarLink authorId={supervisor.authorId} />
                      </motion.div>
                    )}
                  </div>

                  {/* Email */}
                  {supervisor.email && supervisor.email !== 'N/A' && (
                    <motion.a
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.6 }}
                      href={`https://outlook.office.com/mail/deeplink/compose?to=${encodeURIComponent(supervisor.email)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 bg-cyan-50 hover:bg-cyan-100 text-cyan-700 hover:text-cyan-900 rounded-lg transition-all duration-300 border border-cyan-200 group"
                    >
                      <Mail className="w-4 h-4 group-hover:scale-110 transition-transform" />
                      <span>{supervisor.email}</span>
                      <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </motion.a>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {/* Publications */}
            {(supervisor.publications > 0 || (Array.isArray(supervisor.researchPapers) && supervisor.researchPapers.length > 0)) && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
              >
                <Card className="border-2 border-emerald-900/10 bg-white/90 backdrop-blur-sm">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-xl flex items-center justify-center">
                        <BookOpen className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <p className="text-2xl text-slate-900">
                          {Array.isArray(supervisor.researchPapers) && supervisor.researchPapers.length > 0 
                            ? supervisor.researchPapers.length 
                            : supervisor.publications
                          }
                        </p>
                        <p className="text-sm text-slate-600">Publications</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* Active Projects */}
            {supervisor.activeProjects > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
              >
                <Card className="border-2 border-cyan-900/10 bg-white/90 backdrop-blur-sm">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-cyan-700 rounded-xl flex items-center justify-center">
                        <Rocket className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <p className="text-2xl text-slate-900">{supervisor.activeProjects}</p>
                        <p className="text-sm text-slate-600">Active Projects</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* Completed Projects */}
            {supervisor.completedProjects > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9 }}
              >
                <Card className="border-2 border-slate-900/10 bg-white/90 backdrop-blur-sm">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-slate-500 to-slate-700 rounded-xl flex items-center justify-center">
                        <Award className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <p className="text-2xl text-slate-900">{supervisor.completedProjects}</p>
                        <p className="text-sm text-slate-600">Completed</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </div>

          {/* My Ideas Section (from KV store) */}
          {loadingIdeas && !error && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.0 }}
            >
              <Card className="mb-6 border-2 border-slate-200 bg-white/90 backdrop-blur-sm">
                <CardContent className="p-8 text-center">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="w-12 h-12 border-4 border-emerald-600 border-t-transparent rounded-full mx-auto mb-3"
                  />
                  <p className="text-slate-600">Loading project ideas...</p>
                </CardContent>
              </Card>
            </motion.div>
          )}
          
          {!loadingIdeas && myIdeas.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.0 }}
            >
              <Card className="mb-6 border-2 border-emerald-900/10 bg-white/90 backdrop-blur-sm shadow-xl">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-xl flex items-center justify-center">
                      <Lightbulb className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-2xl text-slate-900">Ideas</CardTitle>
                      <p className="text-sm text-slate-600 mt-1">
                        {myIdeas.length} project {myIdeas.length === 1 ? 'idea' : 'ideas'} shared by supervisor
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {myIdeas.map((idea: any, index: number) => (
                      <motion.div
                        key={idea._id || index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 1.1 + (index * 0.1) }}
                        whileHover={{ scale: 1.02, x: 5 }}
                        className="p-5 bg-gradient-to-r from-emerald-50 to-white border-2 border-emerald-200 rounded-xl hover:border-emerald-400 hover:shadow-lg transition-all duration-300 cursor-default group"
                      >
                        <div className="flex items-start gap-4">
                          <div className="w-10 h-10 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                            <Lightbulb className="w-5 h-5 text-white" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-lg text-slate-900 mb-2 group-hover:text-emerald-900 transition-colors break-words">
                              {idea.title}
                            </h4>
                            <p className="text-slate-600 leading-relaxed mb-3 break-words">
                              {idea.description}
                            </p>
                            <div className="flex items-center gap-2">
                              {idea.category && (
                                <Badge className="bg-emerald-100 text-emerald-700 border-emerald-300">
                                  {idea.category}
                                </Badge>
                              )}
                              {idea.requiredSkills && Array.isArray(idea.requiredSkills) && idea.requiredSkills.length > 0 && (
                                <div className="flex items-center gap-1 flex-wrap">
                                  {idea.requiredSkills.map((skill: string, skillIndex: number) => (
                                    <Badge 
                                      key={skillIndex}
                                      variant="secondary" 
                                      className="bg-slate-100 text-slate-700"
                                    >
                                      {skill}
                                    </Badge>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Project Ideas Section (from MongoDB - if available) */}
          {Array.isArray(supervisor.projectIdeas) && supervisor.projectIdeas.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: myIdeas.length > 0 ? 1.3 : 1.0 }}
            >
              <Card className="mb-6 border-2 border-amber-900/10 bg-white/90 backdrop-blur-sm shadow-xl">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-amber-700 rounded-xl flex items-center justify-center">
                      <Target className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-2xl text-slate-900">Suggested Topics</CardTitle>
                      <p className="text-sm text-slate-600 mt-1">
                        {supervisor.projectIdeas.length} recommended {supervisor.projectIdeas.length === 1 ? 'topic' : 'topics'}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {supervisor.projectIdeas.map((idea: string, index: number) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: (myIdeas.length > 0 ? 1.4 : 1.1) + (index * 0.1) }}
                        whileHover={{ scale: 1.02, x: 5 }}
                        className="p-4 bg-gradient-to-r from-amber-50 to-white border-2 border-amber-200 rounded-xl hover:border-amber-400 hover:shadow-lg transition-all duration-300 cursor-default group"
                      >
                        <div className="flex items-start gap-3">
                          <motion.div
                            animate={{ 
                              rotate: [0, 360],
                              scale: [1, 1.2, 1]
                            }}
                            transition={{ 
                              duration: 3,
                              repeat: Infinity,
                              delay: index * 0.2
                            }}
                            className="w-8 h-8 bg-gradient-to-br from-amber-400 to-amber-600 rounded-lg flex items-center justify-center flex-shrink-0 mt-1"
                          >
                            <Target className="w-4 h-4 text-white" />
                          </motion.div>
                          <div className="flex-1 min-w-0">
                            <p className="text-slate-700 leading-relaxed group-hover:text-amber-900 transition-colors break-words">
                              {idea}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Research Publications */}
          {Array.isArray(supervisor.researchInterests) && supervisor.researchInterests.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: myIdeas.length > 0 || supervisor.projectIdeas?.length > 0 ? 1.5 : 1.2 }}
            >
              <Card className="mb-6 border-2 border-cyan-900/10 bg-white/90 backdrop-blur-sm shadow-xl">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-cyan-700 rounded-xl flex items-center justify-center">
                      <Sparkles className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-2xl text-slate-900">Research Publications</CardTitle>
                      <p className="text-sm text-slate-600 mt-1">
                        {supervisor.researchInterests.length} research {supervisor.researchInterests.length === 1 ? 'area' : 'areas'}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-3">
                    {supervisor.researchInterests.map((interest: string, index: number) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 1.3 + (index * 0.05) }}
                        whileHover={{ scale: 1.05 }}
                        className="max-w-full"
                      >
                        <Badge className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-cyan-700 text-white hover:from-cyan-600 hover:to-cyan-800 transition-all duration-300 cursor-default break-words max-w-full inline-block">
                          {interest}
                        </Badge>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Expertise */}
          {Array.isArray(supervisor.expertise) && supervisor.expertise.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: myIdeas.length > 0 || supervisor.projectIdeas?.length > 0 ? 1.7 : 1.4 }}
            >
              <Card className="mb-6 border-2 border-slate-900/10 bg-white/90 backdrop-blur-sm shadow-xl">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-slate-500 to-slate-700 rounded-xl flex items-center justify-center">
                      <Code className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-2xl text-slate-900">Technical Expertise</CardTitle>
                      <p className="text-sm text-slate-600 mt-1">
                        {supervisor.expertise.length} {supervisor.expertise.length === 1 ? 'skill' : 'skills'}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-3">
                    {supervisor.expertise.map((skill: string, index: number) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 1.5 + (index * 0.05) }}
                        whileHover={{ scale: 1.05, rotate: 3 }}
                        className="max-w-full"
                      >
                        <Badge 
                          variant="secondary" 
                          className="px-4 py-2 bg-slate-100 text-slate-700 hover:bg-slate-200 transition-all duration-300 cursor-default break-words max-w-full inline-block"
                        >
                          {skill}
                        </Badge>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Research Papers */}
          {Array.isArray(supervisor.researchPapers) && supervisor.researchPapers.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: myIdeas.length > 0 || supervisor.projectIdeas?.length > 0 ? 1.9 : 1.6 }}
            >
              <Card className="border-2 border-emerald-900/10 bg-white/90 backdrop-blur-sm shadow-xl">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-xl flex items-center justify-center">
                      <FileText className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-2xl text-slate-900">Research Publications</CardTitle>
                      <p className="text-sm text-slate-600 mt-1">
                        {supervisor.researchPapers.length} published {supervisor.researchPapers.length === 1 ? 'paper' : 'papers'}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {supervisor.researchPapers.map((paper: any, index: number) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: (myIdeas.length > 0 || supervisor.projectIdeas?.length > 0 ? 2.0 : 1.7) + (index * 0.1) }}
                        className="p-4 bg-gradient-to-r from-emerald-50 to-white border-2 border-emerald-200 rounded-xl hover:border-emerald-400 hover:shadow-lg transition-all duration-300"
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                            <FileText className="w-4 h-4 text-white" />
                          </div>
                          <div className="flex-1">
                            <h4 className="text-slate-900 mb-2">{paper.title}</h4>
                            <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
                              {paper.year && (
                                <span className="flex items-center gap-1">
                                  <School className="w-3 h-3" />
                                  {paper.year}
                                </span>
                              )}
                              {paper.journal && (
                                <span className="text-emerald-700">{paper.journal}</span>
                              )}
                              {paper.researchInterest && (
                                <Badge variant="secondary" className="bg-emerald-100 text-emerald-700">
                                  {paper.researchInterest}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </motion.div>
      </main>
    </div>
  );
}
