import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { Separator } from "./ui/separator";
import { Label } from "./ui/label";
import { GoogleScholarLink } from "./GoogleScholarLink";
import { 
  ArrowLeft, 
  User, 
  Save, 
  Edit2, 
  GraduationCap,
  Plus,
  X,
  Sparkles,
  Award,
  Mail,
  Shield,
  Star,
  ExternalLink,
  CheckCircle,
  Rocket,
  Lightbulb,
  FileText,
  Calendar,
  BookOpen,
  Link as LinkIcon,
  Trash2,
  School,
  ChevronUp,
  ChevronDown,
  Users
} from "lucide-react";
import { useAuth } from "../frontend/lib/auth-context";
import { toast } from "sonner@2.0.3";
import { InteractiveBackground } from "./Backgrounds";
import { projectId, publicAnonKey } from "../utils/supabase/info";

interface SupervisorProfileProps {
  onBack: () => void;
}

// Floating particle component
const FloatingParticle = ({ delay = 0 }: { delay?: number }) => (
  <motion.div
    className="absolute w-2 h-2 bg-emerald-400/30 rounded-full"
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

export function SupervisorProfile({ onBack }: SupervisorProfileProps) {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    specialization: user?.specialization || '',
    authorId: user?.authorId || '',
    researchInterests: user?.researchInterests || [] as string[],
    researchPapers: user?.researchPapers || [] as Array<{title: string, year: number, journal?: string, doi?: string, researchInterest?: string}>
  });

  // Research Papers state
  const [showAllPapers, setShowAllPapers] = useState(false);
  const [isAddingPaper, setIsAddingPaper] = useState(false);
  const [newPaper, setNewPaper] = useState({
    title: '',
    year: new Date().getFullYear(),
    journal: '',
    doi: '',
    researchInterest: ''
  });

  // Research Publications state
  const [newInterest, setNewInterest] = useState('');
  const [showAllInterests, setShowAllInterests] = useState(false);

  useEffect(() => {
    loadSupervisorData();
  }, []);

  const loadSupervisorData = async () => {
    try {
      if (!user?.email) return;

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-287cd10c/supervisor/mongodb-profile?email=${encodeURIComponent(user.email)}`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );

      const data = await response.json();

      if (response.ok && data.success && data.supervisor) {
        console.log('📖 [SupervisorProfile] Received supervisor data:', data.supervisor);
        
        const researchInterests = data.supervisor.researchInterests || 
                                  data.supervisor.Research || 
                                  data.supervisor.research || [];
        
        setProfileData({
          name: data.supervisor.name || user?.name || '',
          email: data.supervisor.email || user?.email || '',
          specialization: data.supervisor.specialization || '',
          authorId: data.supervisor.authorId || '',
          researchInterests: Array.isArray(researchInterests) ? researchInterests : [],
          researchPapers: data.supervisor.researchPapers || []
        });
        
        updateUser({
          ...user,
          ...data.supervisor,
          researchInterests: Array.isArray(researchInterests) ? researchInterests : [],
          authorId: data.supervisor.authorId || ''
        });
      }
    } catch (error) {
      console.error('Error loading supervisor data:', error);
    }
  };

  const calculateCompletion = () => {
    let completed = 0;
    let total = 5;
    if (profileData.name) completed++;
    if (profileData.specialization) completed++;
    if (profileData.authorId) completed++;
    if (profileData.researchInterests.length > 0) completed++;
    if (profileData.researchPapers.length > 0) completed++;
    return Math.round((completed / total) * 100);
  };

  const profileCompletion = calculateCompletion();

  const handleSave = async () => {
    setLoading(true);
    
    try {
      if (!user?.email) throw new Error('User email is required');

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-287cd10c/supervisor/mongodb-profile`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`
          },
          body: JSON.stringify({
            email: user.email,
            name: profileData.name,
            specialization: profileData.specialization,
            authorId: profileData.authorId,
            researchInterests: profileData.researchInterests,
            researchPapers: profileData.researchPapers,
            publications: profileData.researchPapers.length
          })
        }
      );

      const data = await response.json();

      if (response.ok && data.success) {
        toast.success('Profile updated successfully! ✨');
        updateUser({
          ...user,
          ...profileData,
          hasProfile: true
        });
        
        setLoading(false);
        setIsEditing(false);
        
        // Show confetti effect
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 3000);
      } else {
        throw new Error(data.message || 'Failed to update profile');
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to update profile');
      setLoading(false);
    }
  };

  const handleAddPaper = () => {
    if (!newPaper.title.trim()) {
      toast.error('Please enter a paper title');
      return;
    }

    // Auto-add research interest if it exists and not already there
    let updatedResearchInterests = [...profileData.researchInterests];
    if (newPaper.researchInterest && newPaper.researchInterest.trim()) {
      const trimmedInterest = newPaper.researchInterest.trim();
      const exists = updatedResearchInterests.some(
        interest => interest.toLowerCase() === trimmedInterest.toLowerCase()
      );
      
      if (!exists) {
        updatedResearchInterests = [...updatedResearchInterests, trimmedInterest];
        toast.success('Research paper added & interest area updated automatically! ✨', {
          duration: 4000
        });
      } else {
        toast.success('Research paper added!');
      }
    } else {
      toast.success('Research paper added!');
    }

    setProfileData({
      ...profileData,
      researchPapers: [...profileData.researchPapers, { ...newPaper }],
      researchInterests: updatedResearchInterests
    });
    
    setNewPaper({
      title: '',
      year: new Date().getFullYear(),
      journal: '',
      doi: '',
      researchInterest: ''
    });
    setIsAddingPaper(false);
  };

  const handleRemovePaper = (index: number) => {
    setProfileData({
      ...profileData,
      researchPapers: profileData.researchPapers.filter((_, i) => i !== index)
    });
    toast.success('Research paper removed');
  };

  const handleAddInterest = () => {
    if (newInterest.trim() && !profileData.researchInterests.includes(newInterest.trim())) {
      setProfileData({
        ...profileData,
        researchInterests: [...profileData.researchInterests, newInterest.trim()]
      });
      setNewInterest('');
      toast.success('Research interest added!');
    }
  };

  const handleRemoveInterest = (interestToRemove: string) => {
    setProfileData({
      ...profileData,
      researchInterests: profileData.researchInterests.filter(interest => interest !== interestToRemove)
    });
    toast.success('Research interest removed');
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Interactive Background */}
      <InteractiveBackground />

      {/* Confetti Effect */}
      <AnimatePresence>
        {showConfetti && (
          <div className="absolute inset-0 pointer-events-none z-50">
            {[...Array(50)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-3 h-3 rounded-full"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: -20,
                  backgroundColor: ['#10b981', '#0891b2', '#8b5cf6', '#f59e0b'][Math.floor(Math.random() * 4)]
                }}
                initial={{ y: -20, opacity: 1, rotate: 0 }}
                animate={{ 
                  y: window.innerHeight + 20, 
                  opacity: 0,
                  rotate: 360
                }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: 2 + Math.random() * 2,
                  ease: "easeIn",
                  delay: Math.random() * 0.5
                }}
              />
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* Header */}
      <header className="bg-white/90 backdrop-blur-xl border-b border-emerald-900/10 sticky top-0 z-40 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                whileHover={{ x: -5 }}
              >
                <Button
                  variant="ghost"
                  onClick={onBack}
                  className="hover:bg-emerald-900/5 group relative overflow-hidden"
                >
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-emerald-500/0 via-emerald-500/10 to-emerald-500/0"
                    animate={{ x: [-100, 100] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                  <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform relative z-10" />
                  <span className="relative z-10">Back to Dashboard</span>
                </Button>
              </motion.div>
            </div>
            
            <div className="flex gap-2">
              {!isEditing ? (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button
                    onClick={() => setIsEditing(true)}
                    className="bg-gradient-to-r from-blue-600 via-blue-700 to-cyan-700 hover:from-blue-700 hover:via-blue-800 hover:to-cyan-800 shadow-lg hover:shadow-xl transition-all duration-300 relative overflow-hidden group"
                  >
                    <motion.div
                      className="absolute inset-0 bg-white/20"
                      animate={{ x: [-100, 100] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                    />
                    <Edit2 className="w-4 h-4 mr-2 relative z-10" />
                    <span className="relative z-10">Edit Profile</span>
                  </Button>
                </motion.div>
              ) : (
                <>
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Button
                      onClick={handleSave}
                      disabled={loading}
                      className="bg-gradient-to-r from-emerald-600 via-emerald-700 to-teal-700 hover:from-emerald-700 hover:via-emerald-800 hover:to-teal-800 shadow-lg hover:shadow-xl transition-all duration-300 relative overflow-hidden group disabled:opacity-50"
                    >
                      <motion.div
                        className="absolute inset-0 bg-white/20"
                        animate={{ x: [-100, 100] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                      />
                      <Save className="w-4 h-4 mr-2 relative z-10" />
                      <span className="relative z-10">{loading ? 'Saving...' : 'Save Changes'}</span>
                    </Button>
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Button
                      onClick={() => {
                        setProfileData({
                          name: user?.name || '',
                          email: user?.email || '',
                          specialization: user?.specialization || '',
                          authorId: user?.authorId || '',
                          researchInterests: user?.researchInterests || [],
                          researchPapers: user?.researchPapers || []
                        });
                        setIsEditing(false);
                        toast.info("Changes cancelled");
                      }}
                      variant="outline"
                      className="border-slate-300 text-slate-700 hover:bg-slate-50"
                    >
                      <X className="w-4 h-4 mr-2" />
                      Cancel
                    </Button>
                  </motion.div>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12 relative z-10">
        <div className="max-w-7xl mx-auto space-y-8">
          
          {/* Hero Profile Section */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Card className="bg-white/90 backdrop-blur-xl border-2 border-emerald-900/10 shadow-2xl shadow-emerald-500/10 overflow-hidden relative group">
              {/* Animated corner decorations */}
              <motion.div 
                className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-emerald-400/20 to-transparent rounded-bl-full"
                animate={{ opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              />
              <motion.div 
                className="absolute bottom-0 left-0 w-40 h-40 bg-gradient-to-tr from-teal-400/20 to-transparent rounded-tr-full"
                animate={{ opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
              />
              
              {/* Sparkle effects */}
              <motion.div
                className="absolute top-10 right-20"
                animate={{ 
                  scale: [0, 1, 0],
                  opacity: [0, 1, 0]
                }}
                transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
              >
                <Sparkles className="w-6 h-6 text-emerald-400" />
              </motion.div>
              <motion.div
                className="absolute bottom-10 right-32"
                animate={{ 
                  scale: [0, 1, 0],
                  opacity: [0, 1, 0]
                }}
                transition={{ duration: 2.5, repeat: Infinity, delay: 1 }}
              >
                <Star className="w-5 h-5 text-teal-400" />
              </motion.div>
              
              <CardContent className="p-8 md:p-12 relative">
                <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
                  
                  {/* Avatar with animated border */}
                  <motion.div 
                    className="relative"
                    whileHover={{ scale: 1.05 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    {/* Animated gradient border */}
                    <motion.div
                      className="absolute -inset-1 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 rounded-2xl"
                      animate={{ opacity: [0.7, 1, 0.7] }}
                      transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                    />
                    
                    <div className="w-40 h-40 rounded-2xl bg-gradient-to-br from-emerald-800 to-emerald-900 p-1 shadow-2xl shadow-emerald-500/30 relative">
                      <div className="w-full h-full rounded-2xl bg-white flex items-center justify-center relative overflow-hidden group">
                        {/* Animated shimmer */}
                        <motion.div
                          className="absolute inset-0 bg-gradient-to-r from-transparent via-emerald-400/30 to-transparent"
                          animate={{ x: ['-100%', '200%'] }}
                          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                        />
                        <Users className="w-20 h-20 text-emerald-800 relative z-10" />
                      </div>
                    </div>
                    
                    {/* Status badge */}
                    <motion.div
                      className="absolute -bottom-2 -right-2 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full p-2 shadow-lg"
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      <CheckCircle className="w-5 h-5 text-white" />
                    </motion.div>
                  </motion.div>

                  {/* Profile Info */}
                  <div className="flex-1 text-center md:text-left space-y-4">
                    <div>
                      {isEditing ? (
                        <Input
                          value={profileData.name}
                          onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                          className="text-3xl md:text-4xl bg-white/50 border-2 border-emerald-200 focus:border-emerald-500 mb-2"
                          placeholder="Your Full Name"
                        />
                      ) : (
                        <h2 className="text-3xl md:text-4xl text-slate-900 mb-2">
                          Dr. {profileData.name || 'Your Name'}
                        </h2>
                      )}
                      
                      <div className="flex flex-col md:flex-row items-center md:items-center gap-2 md:gap-4 text-slate-600">
                        <a 
                          href={`https://outlook.office.com/mail/deeplink/compose?to=${encodeURIComponent(profileData.email)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 hover:text-emerald-700 transition-colors group"
                          title="Send email via Outlook"
                        >
                          <Mail className="w-4 h-4 text-emerald-700 group-hover:scale-110 transition-transform" />
                          <span className="text-sm">{profileData.email}</span>
                          <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </a>
                        {profileData.specialization && (
                          <>
                            <span className="hidden md:inline text-slate-400">•</span>
                            <div className="flex items-center gap-2">
                              <School className="w-4 h-4 text-emerald-700" />
                              <span className="text-sm">{profileData.specialization}</span>
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Google Scholar ID Section */}
                    <div className="space-y-2">
                      {isEditing ? (
                        <div className="space-y-2">
                          <Label htmlFor="authorId" className="text-sm flex items-center gap-2">
                            <ExternalLink className="w-4 h-4" />
                            Google Scholar Author ID
                          </Label>
                          <Input
                            id="authorId"
                            value={profileData.authorId}
                            onChange={(e) => setProfileData({ ...profileData, authorId: e.target.value })}
                            className="bg-white/50 border-2 border-cyan-200 focus:border-cyan-500"
                            placeholder="e.g., abc123XYZ"
                          />
                          <p className="text-xs text-slate-500">
                            Find your ID in your Google Scholar profile URL: scholar.google.com/citations?user=<strong>YOUR_ID</strong>
                          </p>
                        </div>
                      ) : (
                        profileData.authorId && (
                          <div className="flex items-center gap-2 justify-center md:justify-start">
                            <GoogleScholarLink authorId={profileData.authorId} variant="button" />
                          </div>
                        )
                      )}
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-600 flex items-center gap-2">
                          <Rocket className="w-4 h-4" />
                          Profile Completion
                        </span>
                        <span className="text-emerald-700">{profileCompletion}%</span>
                      </div>
                      <Progress value={profileCompletion} className="h-2.5" />
                    </div>

                    {/* Quick Stats */}
                    <div className="grid grid-cols-1 gap-4 pt-4">
                      <motion.div 
                        className="bg-gradient-to-br from-emerald-50 to-teal-50 p-4 rounded-xl border border-emerald-200"
                        whileHover={{ scale: 1.05, y: -2 }}
                      >
                        <BookOpen className="w-6 h-6 text-emerald-700 mb-2" />
                        <p className="text-2xl text-slate-900">{profileData.researchInterests.length}</p>
                        <p className="text-xs text-slate-600">Research Areas</p>
                      </motion.div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Main Content Sections */}
          <div className="grid grid-cols-1 gap-8">
            
            {/* Main Column - All Info */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="space-y-6"
            >
              {/* Specialization */}
              <Card className="border-2 border-slate-200 bg-white/80 backdrop-blur-sm shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <School className="w-5 h-5 text-slate-700" />
                    Specialization
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {isEditing ? (
                    <Input
                      value={profileData.specialization}
                      onChange={(e) => setProfileData({ ...profileData, specialization: e.target.value })}
                      placeholder="e.g., Computer Science, Artificial Intelligence"
                      className="bg-white border-slate-300"
                    />
                  ) : (
                    <p className="text-slate-700">
                      {profileData.specialization || 'Not specified'}
                    </p>
                  )}
                </CardContent>
              </Card>

              {/* Research */}
              <Card className="border-2 border-emerald-200 bg-gradient-to-br from-white to-emerald-50/30 shadow-lg hover:shadow-xl transition-all duration-300">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <div className="p-2 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-lg">
                        <Lightbulb className="w-5 h-5 text-emerald-700" />
                      </div>
                      <span>Research</span>
                    </CardTitle>
                    <Badge variant="outline" className="bg-gradient-to-r from-emerald-100 to-teal-100 text-emerald-800 border-emerald-300 px-3 py-1">
                      <BookOpen className="w-3 h-3 mr-1" />
                      {profileData.researchInterests.length} Areas
                    </Badge>
                  </div>
                  {isEditing && (
                    <p className="text-xs text-slate-500 mt-2 flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-emerald-600" />
                      Click the <X className="w-3 h-3 inline mx-0.5" /> icon to remove an interest
                    </p>
                  )}
                </CardHeader>
                <CardContent className="space-y-4">
                  {isEditing && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-gradient-to-br from-emerald-50 to-teal-50 border-2 border-emerald-200 rounded-xl p-4 space-y-2"
                    >
                      <Label htmlFor="newInterest" className="text-sm flex items-center gap-2">
                        <Plus className="w-3.5 h-3.5 text-emerald-700" />
                        Add New Research Interest
                      </Label>
                      <div className="flex gap-2">
                        <Input
                          id="newInterest"
                          value={newInterest}
                          onChange={(e) => setNewInterest(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddInterest();
                            }
                          }}
                          placeholder="e.g., Machine Learning, IoT, Cybersecurity..."
                          className="bg-white border-emerald-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
                        />
                        <Button
                          onClick={handleAddInterest}
                          size="sm"
                          className="bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 shrink-0 shadow-md hover:shadow-lg transition-all"
                        >
                          <Plus className="w-4 h-4 mr-1" />
                          Add
                        </Button>
                      </div>
                    </motion.div>
                  )}

                  {profileData.researchInterests.length > 0 ? (
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 gap-2.5">
                        {(showAllInterests ? profileData.researchInterests : profileData.researchInterests.slice(0, 5)).map((interest, index) => (
                          <motion.div
                            key={index}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.08, type: "spring", stiffness: 150 }}
                            whileHover={{ x: 4 }}
                            className="group"
                          >
                            <div
                              className={`
                                relative p-3 rounded-lg
                                bg-gradient-to-r from-emerald-50 to-teal-50
                                border-l-4 border-emerald-500
                                shadow-sm hover:shadow-md
                                transition-all duration-300
                                ${isEditing 
                                  ? 'hover:from-red-50 hover:to-red-50 hover:border-red-500 cursor-pointer' 
                                  : 'hover:from-emerald-100 hover:to-teal-100'
                                }
                              `}
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div className="flex-1 flex items-center gap-2 min-w-0">
                                  {/* Decorative dot */}
                                  <div className="flex-shrink-0">
                                    <motion.div
                                      className="w-2 h-2 bg-emerald-500 rounded-full"
                                      animate={{ scale: [1, 1.2, 1], opacity: [0.7, 1, 0.7] }}
                                      transition={{ duration: 2, repeat: Infinity }}
                                    />
                                  </div>
                                  
                                  {/* Interest text with proper wrapping */}
                                  <p className="text-sm text-emerald-900 leading-relaxed break-words">
                                    {interest}
                                  </p>
                                </div>

                                {isEditing && (
                                  <motion.button
                                    onClick={() => handleRemoveInterest(interest)}
                                    className="flex-shrink-0 p-1.5 rounded-full bg-emerald-100 text-emerald-600 hover:bg-red-100 hover:text-red-600 transition-all opacity-0 group-hover:opacity-100"
                                    aria-label="Remove interest"
                                    whileHover={{ scale: 1.15, rotate: 90 }}
                                    whileTap={{ scale: 0.9 }}
                                  >
                                    <X className="w-4 h-4" />
                                  </motion.button>
                                )}
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                      
                      {profileData.researchInterests.length > 5 && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.3 }}
                        >
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setShowAllInterests(!showAllInterests)}
                            className="w-full text-emerald-700 hover:text-emerald-800 hover:bg-emerald-50/50 border border-transparent hover:border-emerald-200 transition-all"
                          >
                            {showAllInterests ? (
                              <>
                                <ChevronUp className="w-4 h-4 mr-1" />
                                Show Less
                              </>
                            ) : (
                              <>
                                <ChevronDown className="w-4 h-4 mr-1" />
                                Show {profileData.researchInterests.length - 5} More Interests
                              </>
                            )}
                          </Button>
                        </motion.div>
                      )}
                    </div>
                  ) : (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-gradient-to-br from-slate-50 to-emerald-50/20 border-2 border-dashed border-slate-300 rounded-xl p-8 text-center"
                    >
                      <motion.div
                        animate={{ 
                          y: [0, -5, 0],
                          rotate: [0, 5, -5, 0]
                        }}
                        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                      >
                        <Lightbulb className="w-12 h-12 text-slate-400 mx-auto mb-3" />
                      </motion.div>
                      <p className="text-sm text-slate-600 mb-1">No research interests added yet</p>
                      {isEditing && (
                        <p className="text-xs text-slate-400">Add your research areas using the field above</p>
                      )}
                    </motion.div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>

        </div>
      </main>
    </div>
  );
}