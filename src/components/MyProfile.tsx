import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { Separator } from "./ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { IdeaDetailModal } from "./IdeaDetailModal";
import { 
  ArrowLeft, 
  User, 
  Code, 
  Save, 
  Edit2, 
  GraduationCap,
  Users,
  Plus,
  X,
  Crown,
  Sparkles,
  Award,
  Target,
  Zap,
  Briefcase,
  Mail,
  Shield,
  TrendingUp,
  Star,
  ExternalLink,
  CheckCircle,
  Trophy,
  Flame,
  Rocket,
  Heart,
  Coffee,
  Lightbulb,
  FileText,
  Download,
  Eye,
  Calendar,
  BarChart
} from "lucide-react";
import { useAuth } from "../frontend/lib/auth-context";
import { toast } from "sonner@2.0.3";
import { InteractiveBackground } from "./Backgrounds";
import { TeamManagement } from "./TeamManagement";
import { TeamInvitations } from "./TeamInvitations";
import { projectId, publicAnonKey } from "../utils/supabase/info";

interface MyProfileProps {
  onBack: () => void;
  onViewMember?: (memberId: string) => void;
}

interface GroupMember {
  id: string;
  name: string;
  email: string;
  isLeader: boolean;
  status?: 'pending' | 'accepted' | 'rejected';
  invitedBy?: string;
  invitedAt?: string;
}

interface TeamInvitation {
  id: string;
  teamName: string;
  invitedBy: string;
  invitedByName: string;
  invitedAt: string;
  status: 'pending' | 'accepted' | 'rejected';
  members: GroupMember[];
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

// Helper function to ensure array from old string data
const ensureArray = (value: any): string[] => {
  if (Array.isArray(value)) return value.filter(Boolean);
  if (typeof value === 'string' && value.trim()) {
    // Split by comma and clean up
    return value.split(',').map(s => s.trim()).filter(Boolean);
  }
  return [];
};

export function MyProfile({ onBack, onViewMember }: MyProfileProps) {
  const { user, updateProfile, refreshUserData, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [activeTab, setActiveTab] = useState<string>("personal");
  const [isEditing, setIsEditing] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null);
  
  const [name, setName] = useState(user?.name || '');
  const [skills, setSkills] = useState<string[]>(ensureArray(user?.skills));
  const [frameworks, setFrameworks] = useState<string[]>(ensureArray(user?.frameworks));
  const [newSkill, setNewSkill] = useState('');
  const [newFramework, setNewFramework] = useState('');
  const [teamInvitations, setTeamInvitations] = useState<TeamInvitation[]>(user?.teamInvitations || []);
  const [groupName, setGroupName] = useState(user?.groupName || '');
  const [groupMembers, setGroupMembers] = useState<GroupMember[]>(user?.groupMembers || []);

  // Update state when user data changes (e.g., after refresh)
  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setSkills(ensureArray(user.skills));
      setFrameworks(ensureArray(user.frameworks));
      setGroupName(user.groupName || '');
      setGroupMembers(user.groupMembers || []);
      setTeamInvitations(user.teamInvitations || []);
    }
  }, [user]);

  // Team sync: Check for updates every 10 seconds
  useEffect(() => {
    if (!user) return;

    let isActive = true;
    let consecutiveErrors = 0;
    const MAX_ERRORS = 3; // Stop retrying after 3 consecutive errors

    const checkForTeamUpdates = async () => {
      if (!isActive || consecutiveErrors >= MAX_ERRORS) return;
      
      try {
        setIsSyncing(true);
        
        const response = await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-287cd10c/auth/get-user`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${publicAnonKey}`
            },
            body: JSON.stringify({ userId: user._id })
          }
        );

        if (!isActive) return;

        if (response.ok) {
          const responseData = await response.json();
          if (!responseData.success || !responseData.user) {
            console.warn('⚠️ [MyProfile] Invalid response from server');
            return;
          }
          const latestUser = responseData.user;
          
          if (!isActive) return;
          
          // Reset error counter on success
          consecutiveErrors = 0;
          
          // Update last sync time
          setLastSyncTime(new Date());
          
          // Check if team data has changed
          const currentMembers = user.groupMembers || [];
          const latestMembers = latestUser.groupMembers || [];
          const currentInvitations = user.teamInvitations || [];
          const latestInvitations = latestUser.teamInvitations || [];
          
          const hasChanges = 
            JSON.stringify(currentMembers) !== JSON.stringify(latestMembers) ||
            user.groupName !== latestUser.groupName ||
            JSON.stringify(currentInvitations) !== JSON.stringify(latestInvitations);
          
          if (hasChanges && isActive) {
            console.log('🔄 [MyProfile] Team updates detected, syncing...');
            
            // Update local state
            setGroupMembers(latestMembers);
            setGroupName(latestUser.groupName || '');
            setTeamInvitations(latestInvitations);
            
            // Update auth context
            updateUser({
              groupMembers: latestMembers,
              groupName: latestUser.groupName,
              teamInvitations: latestInvitations
            });
            
            // Show detailed notifications
            const addedMembers = latestMembers.filter(
              (m: GroupMember) => !currentMembers.some((cm: GroupMember) => cm.email === m.email)
            );
            const removedMembers = currentMembers.filter(
              (m: GroupMember) => !latestMembers.some((lm: GroupMember) => lm.email === m.email)
            );
            
            // Check for leader changes
            const currentLeader = currentMembers.find((m: GroupMember) => m.isLeader);
            const newLeader = latestMembers.find((m: GroupMember) => m.isLeader);
            const leaderChanged = currentLeader?.email !== newLeader?.email;
            
            // Check for group name changes
            const groupNameChanged = user.groupName !== latestUser.groupName;
            
            // Check for new invitations
            const newInvitations = latestInvitations.filter(
              (inv: TeamInvitation) => !currentInvitations.some((ci: TeamInvitation) => ci.id === inv.id)
            );
            
            // Notifications priority: New Invitations > Added > Removed > Leader > Group Name
            if (newInvitations.length > 0) {
              toast.info(`You have ${newInvitations.length} new team invitation(s)! 📬`, {
                duration: 5000
              });
            } else if (addedMembers.length > 0) {
              toast.info(`${addedMembers.map(m => m.name).join(', ')} joined the team! ✨`);
            } else if (removedMembers.length > 0) {
              toast.info(`${removedMembers.map(m => m.name).join(', ')} left the team! 👋`);
            } else if (leaderChanged && newLeader) {
              toast.info(`${newLeader.name} is now the team leader! 👑`);
            } else if (groupNameChanged) {
              toast.info(`📝 تم تحديث اسم الفريق • Team name updated: "${latestUser.groupName}"`);
            } else {
              toast.info(`Team data updated! 🔄`);
            }
          }
        }
      } catch (error) {
        // Only log errors if component is still active
        if (isActive) {
          consecutiveErrors++;
          
          // Check if this is a network/connection error
          if (error instanceof TypeError && error.message === 'Failed to fetch') {
            // Network error - silently fail (backend not deployed)
            // Don't spam console - user will notice when trying to use team features
            if (consecutiveErrors >= MAX_ERRORS) {
              // Stop polling after max errors
              console.info('ℹ️ [MyProfile] Team sync disabled. Deploy backend to enable real-time team updates.');
            }
          } else {
            // Other unexpected errors should be logged (but only first 2 times)
            if (consecutiveErrors <= 2) {
              console.error('❌ [MyProfile] Error checking team updates:', error);
            }
          }
        }
      } finally {
        if (isActive) {
          setIsSyncing(false);
        }
      }
    };

    // Initial check after 2 seconds
    const initialTimeout = setTimeout(checkForTeamUpdates, 2000);

    // Set up polling interval (every 10 seconds)
    const interval = setInterval(checkForTeamUpdates, 10000);

    return () => {
      isActive = false;
      clearTimeout(initialTimeout);
      clearInterval(interval);
    };
  }, [user?._id]);

  const calculateCompletion = () => {
    let completed = 0;
    let total = 4;
    if (name) completed++;
    if (skills.length > 0) completed++;
    if (frameworks.length > 0) completed++;
    if (groupName) completed++;
    return Math.round((completed / total) * 100);
  };

  const profileCompletion = calculateCompletion();

  // Saved Ideas from Analysis
  const [savedIdeas, setSavedIdeas] = useState<any[]>(user?.savedIdeas || [
    {
      id: '1',
      title: 'AI-Powered Student Performance Tracking',
      date: '2025-01-15',
      status: 'Analyzed',
      score: 85,
      keywords: ['AI', 'Education', 'Analytics'],
      description: 'A comprehensive system using machine learning to track and predict student performance patterns, providing early intervention recommendations.',
      strengths: [
        'Novel application of AI in education sector',
        'Clear measurable outcomes and KPIs',
        'High market demand and practical applicability'
      ],
      improvements: [
        'Need to address data privacy concerns',
        'Consider scalability for large institutions',
        'Define clear ethical guidelines for AI predictions'
      ],
      recommendedSupervisors: [
        'Dr. Ahmed Al-Mansouri - AI & Machine Learning',
        'Dr. Fatima Hassan - Educational Technology',
        'Dr. Omar Khalid - Data Science'
      ]
    },
    {
      id: '2',
      title: 'Smart Campus Navigation System',
      date: '2025-01-10',
      status: 'Reviewed',
      score: 78,
      keywords: ['IoT', 'Mobile', 'Navigation'],
      description: 'An IoT-based indoor navigation system for university campus using beacons and mobile application with real-time updates.',
      strengths: [
        'Solves a real campus problem',
        'Good technical feasibility',
        'Integration with existing campus systems'
      ],
      improvements: [
        'Battery optimization for mobile app',
        'Cost analysis for beacon deployment',
        'Accessibility features for disabled students'
      ],
      recommendedSupervisors: [
        'Dr. Mohammed Rashid - IoT Systems',
        'Dr. Sara Abdullah - Mobile Computing'
      ]
    }
  ]);
  const [selectedIdea, setSelectedIdea] = useState<any>(null);
  const [showIdeaDetail, setShowIdeaDetail] = useState(false);

  const handleExportIdeas = () => {
    const dataStr = JSON.stringify(savedIdeas, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `saved-ideas-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    toast.success("Ideas exported successfully!");
  };

  const handleDeleteIdea = (ideaId: string) => {
    setSavedIdeas(prevIdeas => prevIdeas.filter(idea => idea.id !== ideaId));
    toast.success("Idea deleted successfully!");
  };

  const handleSave = async () => {
    setLoading(true);
    
    try {
      const profileData = {
        name,
        skills,
        frameworks,
        groupName,
        groupMembers,
      };

      console.log('💾 [MyProfile] Saving profile data:', {
        name,
        skillsCount: skills.length,
        frameworksCount: frameworks.length,
        hasGroup: !!groupName
      });

      await updateProfile(profileData);
      
      console.log('✅ [MyProfile] Profile saved successfully');
      
      setLoading(false);
      setIsEditing(false);
      
      // Show confetti effect
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 3000);
      
      toast.success("Profile updated successfully! تم تحديث الملف الشخصي بنجاح");
      
      // Switch back to personal tab after saving
      setActiveTab("personal");
    } catch (error) {
      console.error('❌ [MyProfile] Error saving profile:', error);
      setLoading(false);
      toast.error(error instanceof Error ? error.message : "Failed to update profile. حدث خطأ في تحديث الملف الشخصي");
    }
  };

  const handleAddSkill = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill('');
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkills(skills.filter(skill => skill !== skillToRemove));
  };

  const handleAddFramework = () => {
    if (newFramework.trim() && !frameworks.includes(newFramework.trim())) {
      setFrameworks([...frameworks, newFramework.trim()]);
      setNewFramework('');
    }
  };

  const handleRemoveFramework = (frameworkToRemove: string) => {
    setFrameworks(frameworks.filter(framework => framework !== frameworkToRemove));
  };

  // Team management functions moved to TeamManagement component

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
                  <span className="relative z-10">Back to Hub</span>
                </Button>
              </motion.div>
              
              {/* Sync Indicator */}
              <AnimatePresence>
                {isSyncing && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    className="flex items-center gap-2 text-xs text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200"
                  >
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                    </motion.div>
                    <span>Syncing...</span>
                  </motion.div>
                )}
              </AnimatePresence>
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
                      onClick={async () => {
                        setLoading(true);
                        
                        try {
                          const profileData = {
                            name,
                            skills,
                            frameworks,
                            groupName,
                            groupMembers,
                          };

                          console.log('💾 [MyProfile] Quick save - Saving profile data:', {
                            name,
                            skillsCount: skills.length,
                            frameworksCount: frameworks.length,
                            hasGroup: !!groupName
                          });

                          await updateProfile(profileData);
                          
                          console.log('✅ [MyProfile] Quick save - Profile saved successfully');
                          
                          setLoading(false);
                          setIsEditing(false);
                          
                          // Show confetti effect
                          setShowConfetti(true);
                          setTimeout(() => setShowConfetti(false), 3000);
                          
                          toast.success("Profile saved successfully! تم حفظ الملف الشخصي بنجاح");
                        } catch (error) {
                          console.error('❌ [MyProfile] Quick save - Error saving profile:', error);
                          setLoading(false);
                          toast.error(error instanceof Error ? error.message : "Failed to update profile. حدث خطأ في تحديث الملف الشخصي");
                        }
                      }}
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
                        // Reset to original values
                        setName(user?.name || '');
                        setSkills(ensureArray(user?.skills));
                        setFrameworks(ensureArray(user?.frameworks));
                        setGroupName(user?.groupName || '');
                        setGroupMembers(user?.groupMembers || []);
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
                        <User className="w-20 h-20 text-emerald-800 relative z-10" />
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

                  {/* Info Section */}
                  <div className="flex-1 text-center md:text-left">
                    <motion.h1 
                      className="text-3xl md:text-4xl mb-3 bg-gradient-to-r from-emerald-900 via-teal-800 to-cyan-800 bg-clip-text text-transparent relative inline-block"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                    >
                      {user?.name}
                    </motion.h1>
                    
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 }}
                      className="flex flex-wrap items-center justify-center md:justify-start gap-3 mb-6"
                    >
                      <Badge className="bg-gradient-to-r from-emerald-600 to-emerald-700 text-white px-4 py-2 text-sm shadow-lg hover:shadow-xl hover:scale-105 transition-all">
                        <GraduationCap className="w-4 h-4 mr-2" />
                        {user?.role === 'student' ? 'Student' : 'Supervisor'}
                      </Badge>
                      {user?.specialization && (
                        <Badge className="bg-gradient-to-r from-teal-600 to-cyan-700 text-white px-4 py-2 text-sm shadow-lg hover:shadow-xl hover:scale-105 transition-all">
                          <Target className="w-4 h-4 mr-2" />
                          {user.specialization}
                        </Badge>
                      )}
                      <a 
                        href={`https://outlook.office.com/mail/deeplink/compose?to=${encodeURIComponent(user?.email || '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group"
                        title="Send email via Outlook"
                      >
                        <Badge variant="outline" className="border-emerald-700 text-emerald-800 px-4 py-2 text-sm hover:bg-emerald-50 transition-all cursor-pointer flex items-center gap-2">
                          <Mail className="w-4 h-4 group-hover:scale-110 transition-transform" />
                          {user?.email}
                          <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </Badge>
                      </a>
                    </motion.div>

                    {/* Quick Stats */}
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3, duration: 0.5 }}
                      className="max-w-md mx-auto md:mx-0 mb-5"
                    >
                      <div className="grid grid-cols-2 gap-3">
                        {/* Team Size Card */}
                        <motion.div
                          whileHover={{ scale: 1.05, y: -3 }}
                          transition={{ type: "spring", stiffness: 300 }}
                          className="relative bg-gradient-to-br from-emerald-600 to-emerald-700 border-2 border-emerald-700 rounded-lg p-3 shadow-lg hover:shadow-xl transition-all overflow-hidden group"
                        >
                          {/* Animated background glow */}
                          <motion.div
                            className="absolute inset-0 bg-gradient-to-r from-emerald-500/30 to-teal-500/30 opacity-0 group-hover:opacity-100"
                            animate={{ x: ['-100%', '100%'] }}
                            transition={{ duration: 2, repeat: Infinity }}
                          />
                          
                          <div className="relative z-10">
                            <div className="flex items-center gap-2 mb-1">
                              <motion.div
                                className="w-6 h-6 rounded-md bg-white/20 flex items-center justify-center"
                                animate={{ rotate: [0, 5, -5, 0] }}
                                transition={{ duration: 3, repeat: Infinity }}
                              >
                                <Users className="w-3.5 h-3.5 text-white" />
                              </motion.div>
                              <span className="text-xs text-emerald-100">Team Size</span>
                            </div>
                            <motion.div 
                              className="text-2xl text-white"
                              key={groupMembers.length}
                              initial={{ scale: 1.3, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              transition={{ type: "spring", stiffness: 200 }}
                            >
                              {groupMembers.length}
                            </motion.div>
                          </div>
                          
                          {/* Corner decoration */}
                          <motion.div
                            className="absolute top-1 right-1"
                            animate={{ opacity: [0.3, 1, 0.3] }}
                            transition={{ duration: 2, repeat: Infinity }}
                          >
                            <Sparkles className="w-3 h-3 text-emerald-300" />
                          </motion.div>
                        </motion.div>

                        {/* Analyzed Ideas Card */}
                        <motion.div
                          whileHover={{ scale: 1.05, y: -3 }}
                          transition={{ type: "spring", stiffness: 300 }}
                          className="relative bg-gradient-to-br from-slate-600 to-slate-700 border-2 border-slate-700 rounded-lg p-3 shadow-lg hover:shadow-xl transition-all overflow-hidden group"
                        >
                          {/* Animated background glow */}
                          <motion.div
                            className="absolute inset-0 bg-gradient-to-r from-slate-500/30 to-slate-600/30 opacity-0 group-hover:opacity-100"
                            animate={{ x: ['-100%', '100%'] }}
                            transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
                          />
                          
                          <div className="relative z-10">
                            <div className="flex items-center gap-2 mb-1">
                              <motion.div
                                className="w-6 h-6 rounded-md bg-white/20 flex items-center justify-center"
                                animate={{ rotate: [0, -5, 5, 0] }}
                                transition={{ duration: 3, repeat: Infinity, delay: 0.5 }}
                              >
                                <Lightbulb className="w-3.5 h-3.5 text-white" />
                              </motion.div>
                              <span className="text-xs text-slate-100">Analyzed Ideas</span>
                            </div>
                            <motion.div 
                              className="text-2xl text-white"
                              key={savedIdeas.length}
                              initial={{ scale: 1.3, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              transition={{ type: "spring", stiffness: 200 }}
                            >
                              {savedIdeas.length}
                            </motion.div>
                          </div>
                          
                          {/* Corner decoration */}
                          <motion.div
                            className="absolute top-1 right-1"
                            animate={{ opacity: [0.3, 1, 0.3] }}
                            transition={{ duration: 2, repeat: Infinity, delay: 1 }}
                          >
                            <Star className="w-3 h-3 text-slate-300" />
                          </motion.div>
                        </motion.div>
                      </div>
                    </motion.div>

                    {/* Profile Completion */}
                    <motion.div
                      initial={{ opacity: 0, scaleX: 0 }}
                      animate={{ opacity: 1, scaleX: 1 }}
                      transition={{ delay: 0.4, duration: 0.6 }}
                      className="max-w-md mx-auto md:mx-0"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <Target className="w-5 h-5 text-emerald-700" />
                          <span className="text-sm text-slate-700">Profile Completion</span>
                        </div>
                        <motion.span 
                          className="text-3xl bg-gradient-to-r from-emerald-700 to-teal-600 bg-clip-text text-transparent"
                          animate={{ scale: [1, 1.1, 1] }}
                          transition={{ duration: 2, repeat: Infinity }}
                        >
                          {profileCompletion}%
                        </motion.span>
                      </div>
                      <div className="h-4 bg-gradient-to-r from-slate-200 to-slate-100 rounded-full overflow-hidden border-2 border-emerald-900/20 shadow-inner">
                        <motion.div
                          className="h-full bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 rounded-full relative overflow-hidden"
                          initial={{ width: 0 }}
                          animate={{ width: `${profileCompletion}%` }}
                          transition={{ delay: 0.6, duration: 1.5, ease: "easeOut" }}
                        >
                          <motion.div
                            className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/40 to-white/0"
                            animate={{ x: ['-100%', '200%'] }}
                            transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                          />
                        </motion.div>
                      </div>
                      {profileCompletion < 100 && (
                        <motion.p 
                          className="text-xs text-slate-500 mt-2 flex items-center gap-1"
                          animate={{ opacity: [0.5, 1, 0.5] }}
                          transition={{ duration: 2, repeat: Infinity }}
                        >
                          <Lightbulb className="w-3 h-3" />
                          Complete all sections to unlock achievements
                        </motion.p>
                      )}
                    </motion.div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Tabs Navigation */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >

            
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <div className="relative">
                <TabsList className="grid w-full max-w-2xl mx-auto grid-cols-2 h-16 bg-white/90 backdrop-blur-xl border-2 border-emerald-900/10 shadow-xl rounded-2xl p-2 relative overflow-hidden">
                  {/* Background glow effect */}
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 via-teal-500/5 to-emerald-500/5"
                    animate={{ opacity: [0.3, 0.6, 0.3] }}
                    transition={{ duration: 3, repeat: Infinity }}
                  />
                  
                  <TabsTrigger 
                    value="personal" 
                    className="relative data-[state=active]:bg-gradient-to-r data-[state=active]:from-emerald-600 data-[state=active]:to-teal-700 data-[state=active]:text-white data-[state=active]:shadow-lg hover:bg-emerald-50 text-slate-700 data-[state=active]:border-0 transition-all duration-300 rounded-xl flex items-center justify-center gap-2 group z-10"
                  >
                    <motion.div
                      className="flex items-center gap-2"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <User className="w-5 h-5" />
                      <span className="hidden sm:inline">Personal Info</span>
                      <span className="sm:hidden">Info</span>
                    </motion.div>
                    {activeTab === "personal" && (
                      <motion.div
                        className="absolute inset-0 bg-white/20 rounded-xl"
                        animate={{ opacity: [0, 0.3, 0] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      />
                    )}
                  </TabsTrigger>
                  
                  <TabsTrigger 
                    value="ideas" 
                    className="relative data-[state=active]:bg-gradient-to-r data-[state=active]:from-emerald-600 data-[state=active]:to-teal-700 data-[state=active]:text-white data-[state=active]:shadow-lg hover:bg-emerald-50 text-slate-700 data-[state=active]:border-0 transition-all duration-300 rounded-xl flex items-center justify-center gap-2 group z-10"
                  >
                    <motion.div
                      className="flex items-center gap-2"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Lightbulb className="w-5 h-5" />
                      <span className="hidden sm:inline">Analyzed Ideas</span>
                      <span className="sm:hidden">Ideas</span>
                      {savedIdeas.length > 0 && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className={`text-xs px-2 py-0.5 rounded-full ${
                            activeTab === "ideas" 
                              ? "bg-white/20 text-white" 
                              : "bg-emerald-100 text-emerald-800"
                          }`}
                        >
                          {savedIdeas.length}
                        </motion.div>
                      )}
                    </motion.div>
                    {activeTab === "ideas" && (
                      <motion.div
                        className="absolute inset-0 bg-white/20 rounded-xl"
                        animate={{ opacity: [0, 0.3, 0] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      />
                    )}
                  </TabsTrigger>
                </TabsList>
              </div>

              {/* Personal Information Tab */}
              <TabsContent value="personal" className="mt-8">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left Column - Personal Information */}
            <div className="lg:col-span-2 space-y-8">
              
              {/* Academic Information */}
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                whileHover={{ y: -5 }}
              >
                <Card className="bg-white/90 backdrop-blur-xl border-2 border-emerald-900/10 shadow-xl hover:shadow-2xl transition-all duration-500 overflow-hidden group relative">
                  {/* Corner decoration */}
                  <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-emerald-500/10 to-transparent rounded-bl-full opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  
                  {/* Animated border */}
                  <motion.div
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
                    style={{
                      background: 'linear-gradient(90deg, transparent, rgba(16, 185, 129, 0.1), transparent)',
                    }}
                    animate={{ x: ['-100%', '200%'] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                  
                  <CardContent className="p-6 relative">
                    <div className="flex items-center gap-3 mb-6">
                      <motion.div
                        className="w-14 h-14 rounded-xl bg-gradient-to-br from-emerald-600 to-emerald-800 flex items-center justify-center shadow-lg relative overflow-hidden group"
                        whileHover={{ scale: 1.05 }}
                        transition={{ duration: 0.3 }}
                      >
                        <motion.div
                          className="absolute inset-0 bg-white/20"
                          animate={{ opacity: [0.3, 0.6, 0.3] }}
                          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                        />
                        <Award className="w-7 h-7 text-white relative z-10" />
                      </motion.div>
                      <div>
                        <h2 className="text-2xl bg-gradient-to-r from-emerald-900 to-teal-700 bg-clip-text text-transparent">
                          Academic Information
                        </h2>
                        <p className="text-xs text-slate-500 flex items-center gap-1">
                          <Coffee className="w-3 h-3" />
                          Your educational background
                        </p>
                      </div>
                    </div>

                    <Separator className="mb-6 bg-gradient-to-r from-transparent via-emerald-900/30 to-transparent" />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <motion.div 
                        className="space-y-2"
                        whileHover={{ scale: 1.02 }}
                      >
                        <label className="text-sm text-slate-600 flex items-center gap-2">
                          <User className="w-4 h-4 text-emerald-700" />
                          Full Name
                        </label>
                        <Input
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Enter your full name"
                          disabled={!isEditing}
                          className={`border-2 ${isEditing ? 'border-emerald-900/20 focus:border-emerald-700 bg-white hover:border-emerald-600' : 'border-slate-200 bg-slate-50 cursor-not-allowed'} transition-all`}
                        />
                      </motion.div>

                      <motion.div 
                        className="space-y-2"
                        whileHover={{ scale: 1.02 }}
                      >
                        <label className="text-sm text-slate-600 flex items-center gap-2">
                          <Mail className="w-4 h-4 text-emerald-700" />
                          Email
                        </label>
                        <div className="p-3 bg-gradient-to-br from-slate-50 to-emerald-50/40 rounded-lg border border-emerald-900/20 hover:border-emerald-600/40 transition-all group">
                          <p className="text-emerald-900 group-hover:text-emerald-700 transition-colors">{user?.email || 'Not specified'}</p>
                        </div>
                      </motion.div>

                      <motion.div 
                        className="space-y-2 md:col-span-2"
                        whileHover={{ scale: 1.02 }}
                      >
                        <label className="text-sm text-slate-600 flex items-center gap-2">
                          <Target className="w-4 h-4 text-teal-700" />
                          Specialization
                        </label>
                        <div className="p-3 bg-gradient-to-br from-teal-50/50 to-cyan-100/30 rounded-lg border border-teal-900/20 hover:border-teal-600/40 transition-all group">
                          <div className="flex items-center gap-2">
                            <GraduationCap className="w-5 h-5 text-teal-700" />
                            <p className="text-teal-900 group-hover:text-teal-700 transition-colors">
                              {user?.specialization || 'Not specified'}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Skills & Technologies */}
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                whileHover={{ y: -5 }}
              >
                <Card className="bg-white/90 backdrop-blur-xl border-2 border-teal-900/10 shadow-xl hover:shadow-2xl transition-all duration-500 overflow-hidden group relative">
                  <div className="absolute top-0 left-0 w-32 h-32 bg-gradient-to-br from-teal-500/10 to-transparent rounded-br-full opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  
                  <CardContent className="p-6 relative">
                    <div className="flex items-center gap-3 mb-6">
                      <motion.div
                        className="w-14 h-14 rounded-xl bg-gradient-to-br from-teal-600 to-cyan-700 flex items-center justify-center shadow-lg relative overflow-hidden"
                        whileHover={{ scale: 1.05 }}
                        transition={{ duration: 0.3 }}
                      >
                        <motion.div
                          className="absolute inset-0 bg-white/20"
                          animate={{ opacity: [0.3, 0.6, 0.3] }}
                          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                        />
                        <Code className="w-7 h-7 text-white relative z-10" />
                      </motion.div>
                      <div>
                        <h2 className="text-2xl bg-gradient-to-r from-teal-900 to-cyan-700 bg-clip-text text-transparent">
                          Skills & Technologies
                        </h2>
                        <p className="text-xs text-slate-500 flex items-center gap-1">
                          <Zap className="w-3 h-3" />
                          Your technical expertise
                        </p>
                      </div>
                    </div>

                    <Separator className="mb-6 bg-gradient-to-r from-transparent via-teal-900/30 to-transparent" />

                    <div className="space-y-6">
                      <div className="space-y-3">
                        <label className="text-sm text-slate-600 flex items-center gap-2">
                          <Star className="w-4 h-4 text-emerald-700" />
                          <span>Skills</span>
                          {skills && skills.length > 0 && (
                            <Badge variant="secondary" className="ml-auto bg-emerald-100 text-emerald-800 text-xs">
                              {skills.length} skills
                            </Badge>
                          )}
                        </label>
                        
                        {/* Add new skill - Only visible when editing */}
                        {isEditing && (
                          <>
                            <div className="flex gap-2">
                              <Input
                                value={newSkill}
                                onChange={(e) => setNewSkill(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSkill())}
                                placeholder="Add a skill (e.g., Teamwork, Time Management)"
                                className="border-2 border-emerald-900/20 focus:border-emerald-700 bg-white hover:border-emerald-600 transition-all"
                              />
                              <Button
                                type="button"
                                onClick={handleAddSkill}
                                className="bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white shadow-lg shrink-0"
                              >
                                <Plus className="w-4 h-4" />
                              </Button>
                            </div>
                            <p className="text-xs text-slate-500 flex items-center gap-1">
                              <Sparkles className="w-3 h-3" />
                              Press Enter or + to add • Click X to remove
                            </p>
                          </>
                        )}
                        
                        {/* Display added skills */}
                        <div className="flex flex-wrap gap-2 p-3 bg-gradient-to-br from-slate-50 to-emerald-50/40 rounded-lg border border-emerald-900/20 min-h-[60px]">
                          {skills.length > 0 ? (
                            skills.map((skill, i) => (
                              <motion.div
                                key={i}
                                initial={{ opacity: 0, scale: 0 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0 }}
                                transition={{ delay: i * 0.05, type: "spring" }}
                                whileHover={{ scale: isEditing ? 1.05 : 1 }}
                              >
                                <Badge className={`bg-gradient-to-r from-emerald-600 to-emerald-700 text-white shadow-md px-3 py-1.5 flex items-center gap-2 ${isEditing ? 'cursor-pointer hover:shadow-lg' : ''} transition-all`}>
                                  <span>{skill}</span>
                                  {isEditing && (
                                    <motion.div
                                      whileHover={{ scale: 1.2, rotate: 90 }}
                                      whileTap={{ scale: 0.9 }}
                                    >
                                      <X
                                        className="w-3.5 h-3.5 cursor-pointer hover:text-red-200 transition-colors"
                                        onClick={() => handleRemoveSkill(skill)}
                                      />
                                    </motion.div>
                                  )}
                                </Badge>
                              </motion.div>
                            ))
                          ) : (
                            <p className="text-slate-400 text-sm">No skills added yet</p>
                          )}
                        </div>
                      </div>

                      <div className="space-y-3">
                        <label className="text-sm text-slate-600 flex items-center gap-2">
                          <TrendingUp className="w-4 h-4 text-teal-700" />
                          <span>Technologies</span>
                          {frameworks && frameworks.length > 0 && (
                            <Badge variant="secondary" className="ml-auto bg-teal-100 text-teal-800 text-xs">
                              {frameworks.length} tools
                            </Badge>
                          )}
                        </label>
                        
                        {/* Add new framework - Only visible when editing */}
                        {isEditing && (
                          <>
                            <div className="flex gap-2">
                              <Input
                                value={newFramework}
                                onChange={(e) => setNewFramework(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddFramework())}
                                placeholder="Add a tool (e.g., Java, HTML, CSS)"
                                className="border-2 border-teal-900/20 focus:border-teal-700 bg-white hover:border-teal-600 transition-all"
                              />
                              <Button
                                type="button"
                                onClick={handleAddFramework}
                                className="bg-gradient-to-r from-teal-600 to-cyan-700 hover:from-teal-700 hover:to-cyan-800 text-white shadow-lg shrink-0"
                              >
                                <Plus className="w-4 h-4" />
                              </Button>
                            </div>
                            <p className="text-xs text-slate-500 flex items-center gap-1">
                              <Sparkles className="w-3 h-3" />
                              Press Enter or + to add • Click X to remove
                            </p>
                          </>
                        )}
                        
                        {/* Display added frameworks */}
                        <div className="flex flex-wrap gap-2 p-3 bg-gradient-to-br from-slate-50 to-teal-50/40 rounded-lg border border-teal-900/20 min-h-[60px]">
                          {frameworks.length > 0 ? (
                            frameworks.map((framework, i) => (
                              <motion.div
                                key={i}
                                initial={{ opacity: 0, scale: 0 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0 }}
                                transition={{ delay: i * 0.05, type: "spring" }}
                                whileHover={{ scale: isEditing ? 1.05 : 1 }}
                              >
                                <Badge className={`bg-gradient-to-r from-teal-600 to-cyan-700 text-white shadow-md px-3 py-1.5 flex items-center gap-2 ${isEditing ? 'cursor-pointer hover:shadow-lg' : ''} transition-all`}>
                                  <span>{framework}</span>
                                  {isEditing && (
                                    <motion.div
                                      whileHover={{ scale: 1.2, rotate: 90 }}
                                      whileTap={{ scale: 0.9 }}
                                    >
                                      <X
                                        className="w-3.5 h-3.5 cursor-pointer hover:text-red-200 transition-colors"
                                        onClick={() => handleRemoveFramework(framework)}
                                      />
                                    </motion.div>
                                  )}
                                </Badge>
                              </motion.div>
                            ))
                          ) : (
                            <p className="text-slate-400 text-sm">No frameworks added yet</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>

            {/* Right Column - Team */}
            <div className="space-y-8">
              <motion.div
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
                whileHover={{ y: -5 }}
              >
                <Card className="bg-white/90 backdrop-blur-xl border-2 border-emerald-900/10 shadow-xl hover:shadow-2xl transition-all duration-500 overflow-hidden group sticky top-24 relative">
                  <div className="absolute bottom-0 right-0 w-32 h-32 bg-gradient-to-tl from-emerald-500/10 to-transparent rounded-tl-full opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  
                  <CardContent className="p-6 relative">
                    <div className="flex items-center gap-3 mb-6">
                      <motion.div
                        className="w-14 h-14 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 flex items-center justify-center shadow-lg relative overflow-hidden"
                        whileHover={{ scale: 1.05 }}
                        transition={{ duration: 0.3 }}
                      >
                        <motion.div
                          className="absolute inset-0 bg-white/20"
                          animate={{ scale: [1, 1.5, 1] }}
                          transition={{ duration: 2, repeat: Infinity }}
                        />
                        <Users className="w-7 h-7 text-white relative z-10" />
                      </motion.div>
                      <div>
                        <h2 className="text-2xl bg-gradient-to-r from-emerald-900 to-teal-700 bg-clip-text text-transparent">
                          Team
                        </h2>
                        <p className="text-xs text-slate-500 flex items-center gap-1">
                          <Heart className="w-3 h-3" />
                          Your project team
                        </p>
                      </div>
                    </div>

                    <Separator className="mb-6 bg-gradient-to-r from-transparent via-emerald-900/30 to-transparent" />

                    {/* Team Invitations */}
                    {teamInvitations && teamInvitations.length > 0 && (
                      <div className="mb-6">
                        <TeamInvitations
                          invitations={teamInvitations}
                          currentUserId={user?._id || ''}
                          currentUserEmail={user?.email || ''}
                          onInvitationResponse={(invitationId, action) => {
                            // Remove invitation from list after response
                            setTeamInvitations(prev => prev.filter(inv => inv.id !== invitationId));
                            // Refresh user data to get updated team info
                            refreshUserData();
                          }}
                        />
                      </div>
                    )}

                    <TeamManagement
                      currentUserEmail={user?.email || ''}
                      currentUserId={user?._id}
                      groupName={groupName}
                      groupMembers={groupMembers}
                      onMembersUpdate={(members) => setGroupMembers(members)}
                      onGroupNameUpdate={(name) => setGroupName(name)}
                      onViewMember={onViewMember}
                      showGroupName={true}
                      readOnly={!isEditing}
                    />
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </div>
                </motion.div>
              </TabsContent>

              {/* Analyzed Ideas Tab */}
              <TabsContent value="ideas" className="mt-8">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                >
            <Card className="bg-white/90 backdrop-blur-xl border-2 border-emerald-900/10 shadow-xl hover:shadow-2xl transition-all duration-500 overflow-hidden group relative">
              <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-emerald-500/10 to-transparent rounded-bl-full opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              
              <CardContent className="p-6 relative">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <motion.div
                      className="w-14 h-14 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 flex items-center justify-center shadow-lg relative overflow-hidden"
                      whileHover={{ rotate: [0, -10, 10, -10, 0] }}
                      transition={{ duration: 0.5 }}
                    >
                      <FileText className="w-7 h-7 text-white relative z-10" />
                    </motion.div>
                    <div>
                      <div className="flex items-center gap-3">
                        <h2 className="text-2xl bg-gradient-to-r from-emerald-900 to-teal-700 bg-clip-text text-transparent">
                          Analyzed Ideas
                        </h2>
                        <Badge className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-3 py-1">
                          <Lightbulb className="w-3 h-3 mr-1" />
                          {savedIdeas.length}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                        <Sparkles className="w-3 h-3" />
                        Your saved ideas from Smart Analysis
                      </p>
                    </div>
                  </div>
                  
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Button
                      onClick={handleExportIdeas}
                      variant="outline"
                      className="border-emerald-300 text-emerald-700 hover:bg-emerald-50"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Export All
                    </Button>
                  </motion.div>
                </div>

                <Separator className="mb-6 bg-gradient-to-r from-transparent via-emerald-900/30 to-transparent" />

                <div className="space-y-3">
                  {savedIdeas.length > 0 ? (
                    savedIdeas.map((idea, index) => (
                      <motion.div
                        key={idea.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        whileHover={{ scale: 1.02, x: 5 }}
                        className="p-4 bg-gradient-to-br from-slate-50 to-emerald-50/40 rounded-xl border-2 border-emerald-900/20 hover:border-emerald-500/50 transition-all duration-300 group relative overflow-hidden"
                      >
                        <motion.div
                          className="absolute inset-0 bg-gradient-to-r from-emerald-400/0 via-emerald-400/5 to-emerald-400/0 opacity-0 group-hover:opacity-100"
                          animate={{ x: ['-100%', '100%'] }}
                          transition={{ duration: 1.5, repeat: Infinity }}
                        />
                        
                        <div className="flex items-start justify-between gap-4 relative z-10">
                          <div className="flex-1">
                            <div className="flex items-start gap-3 mb-2">
                              <motion.div 
                                className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-600 to-teal-600 flex items-center justify-center text-white shadow-md flex-shrink-0"
                                whileHover={{ scale: 1.1 }}
                                transition={{ duration: 0.3 }}
                              >
                                <FileText className="w-5 h-5" />
                              </motion.div>
                              <div className="flex-1">
                                <h3 className="text-emerald-900 mb-1 group-hover:text-emerald-700 transition-colors">
                                  {idea.title}
                                </h3>
                                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                                  <span className="flex items-center gap-1">
                                    <Calendar className="w-3 h-3" />
                                    {new Date(idea.date).toLocaleDateString('en-US', { 
                                      month: 'short', 
                                      day: 'numeric',
                                      year: 'numeric'
                                    })}
                                  </span>
                                  <span className="w-1 h-1 bg-slate-400 rounded-full" />
                                  <Badge variant="outline" className="border-emerald-300 text-emerald-700 text-xs px-2 py-0">
                                    {idea.status}
                                  </Badge>
                                  <span className="w-1 h-1 bg-slate-400 rounded-full" />
                                  <span className="flex items-center gap-1 text-emerald-700">
                                    <BarChart className="w-3 h-3" />
                                    Score: {idea.score}%
                                  </span>
                                </div>
                                <div className="flex flex-wrap gap-1.5 mt-2">
                                  {idea.keywords.map((keyword: string, i: number) => (
                                    <Badge 
                                      key={i}
                                      variant="secondary"
                                      className="bg-emerald-100 text-emerald-800 text-xs px-2 py-0.5"
                                    >
                                      {keyword}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex gap-1">
                            <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => {
                                  setSelectedIdea(idea);
                                  setShowIdeaDetail(true);
                                }}
                                className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                                title="View Details"
                              >
                                <Eye className="w-4 h-4" />
                              </Button>
                            </motion.div>
                            <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleDeleteIdea(idea.id)}
                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                title="Delete Idea"
                              >
                                <X className="w-4 h-4" />
                              </Button>
                            </motion.div>
                          </div>
                        </div>
                      </motion.div>
                    ))
                  ) : (
                    <div className="text-center py-12">
                      <motion.div
                        animate={{ y: [0, -10, 0] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      >
                        <FileText className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                      </motion.div>
                      <p className="text-slate-500 mb-2">No analyzed ideas yet</p>
                      <p className="text-xs text-slate-400">Ideas from Smart Analysis will appear here</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
                </motion.div>
              </TabsContent>
            </Tabs>
          </motion.div>

          {/* Action Buttons section removed - Save button is now in header */}
        </div>
      </main>
      
      {/* Idea Detail Modal */}
      <IdeaDetailModal
        idea={selectedIdea}
        isOpen={showIdeaDetail}
        onClose={() => {
          setShowIdeaDetail(false);
          setSelectedIdea(null);
        }}
      />

      {/* Custom Scrollbar Styles */}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(241, 245, 249, 0.6);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: linear-gradient(to bottom, #10b981, #0d9488);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(to bottom, #059669, #0f766e);
        }
      `}</style>
    </div>
  );
}
