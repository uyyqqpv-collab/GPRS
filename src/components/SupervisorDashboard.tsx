import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Label } from "./ui/label";
import { Badge } from "./ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import { 
  Archive, 
  User, 
  Lightbulb, 
  PlusCircle, 
  Search, 
  LogOut, 
  Mail, 
  BookOpen, 
  Award, 
  Save, 
  Loader2, 
  GraduationCap, 
  Briefcase, 
  FileText, 
  Users, 
  ExternalLink, 
  Plus, 
  Trash2, 
  Calendar, 
  Link as LinkIcon,
  Sparkles,
  TrendingUp,
  Target,
  Zap,
  Brain,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  Home,
  ArrowRight,
  Activity,
  BarChart3,
  Clock,
  Eye,
  Heart,
  MessageSquare,
  Share2,
  Bookmark,
  Edit,
  Settings,
  Star,
  Rocket,
  Shield
} from "lucide-react";
import { useAuth } from "../frontend/lib/auth-context";
import { InteractiveBackground, SimpleInteractiveBackground } from "./Backgrounds";
import { StudentFullProfile } from "./StudentFullProfile";
import { ProjectArchive } from "./ProjectArchive";
import { SupervisorProfile } from "./SupervisorProfile";
import { projectId, publicAnonKey } from "../utils/supabase/info";
import { toast } from "sonner@2.0.3";

interface ProjectIdea {
  _id?: string;
  title: string;
  description: string;
  category: string;
  supervisorId?: string;
  createdAt?: string;
}

interface StudentProfile {
  _id: string;
  name: string;
  email: string;
  role: string;
  specialization?: string;
  skills?: string[];
  frameworks?: string[];
  groupName?: string;
  groupMembers?: any[];
  savedIdeas?: any[];
  hasProfile?: boolean;
  createdAt?: string;
}

export function SupervisorDashboard() {
  const { user, logout, updateUser } = useAuth();
  const [currentView, setCurrentView] = useState<'hub' | 'archive' | 'profile' | 'ideas' | 'students'>('hub');
  const [loading, setLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);

  // Profile state - ربط Research من MongoDB
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    specialization: user?.specialization || '',
    researchInterests: user?.researchInterests || [] as string[], // من MongoDB Research field
    researchPapers: user?.researchPapers || [] as Array<{title: string, year: number, journal?: string, doi?: string, researchInterest?: string}>
  });
  const [showAllResearch, setShowAllResearch] = useState(false);
  
  // Research Papers state
  const [showAllPapers, setShowAllPapers] = useState(false);
  const [showAllInterests, setShowAllInterests] = useState(false);
  const [isAddingPaper, setIsAddingPaper] = useState(false);
  const [newPaper, setNewPaper] = useState({
    title: '',
    year: new Date().getFullYear(),
    journal: '',
    doi: '',
    researchInterest: ''
  });

  // Project Ideas state
  const [myIdeas, setMyIdeas] = useState<ProjectIdea[]>([]);
  const [newIdea, setNewIdea] = useState<ProjectIdea>({
    title: '',
    description: '',
    category: ''
  });
  const [editingIdea, setEditingIdea] = useState<ProjectIdea | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  // Student Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [students, setStudents] = useState<StudentProfile[]>([]);
  const [filteredStudents, setFilteredStudents] = useState<StudentProfile[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<StudentProfile | null>(null);
  const [isStudentDialogOpen, setIsStudentDialogOpen] = useState(false);
  const [viewingStudentProfile, setViewingStudentProfile] = useState(false);
  const [loadingMemberProfile, setLoadingMemberProfile] = useState(false);

  // Load data
  useEffect(() => {
    loadSupervisorData();
    loadMyIdeas();
    loadStudents();
    
    // Hide welcome after 3 seconds
    const timer = setTimeout(() => {
      setShowWelcome(false);
    }, 3000);
    
    const interval = setInterval(() => {
      loadStudents();
    }, 30000);
    
    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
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
        console.log('📖 [SupervisorDashboard] Received supervisor data:', data.supervisor);
        
        // ربط Research interests من MongoDB
        const researchInterests = data.supervisor.researchInterests || 
                                  data.supervisor.Research || 
                                  data.supervisor.research || [];
        
        console.log('🔍 [SupervisorDashboard] Research fields check:');
        console.log('  - data.supervisor.researchInterests:', data.supervisor.researchInterests);
        console.log('  - data.supervisor.Research:', data.supervisor.Research);
        console.log('  - data.supervisor.research:', data.supervisor.research);
        console.log('  - Final researchInterests:', researchInterests);
        console.log('  - Is Array?', Array.isArray(researchInterests));
        
        setProfileData({
          name: data.supervisor.name || user?.name || '',
          email: data.supervisor.email || user?.email || '',
          specialization: data.supervisor.specialization || '',
          researchInterests: Array.isArray(researchInterests) ? researchInterests : [],
          researchPapers: data.supervisor.researchPapers || [],
          publications: data.supervisor.researchPapers?.length || 0
        });
        
        console.log('✅ [SupervisorDashboard] Profile data set with researchInterests count:', Array.isArray(researchInterests) ? researchInterests.length : 0);
        
        updateUser({
          ...user,
          ...data.supervisor,
          researchInterests: Array.isArray(researchInterests) ? researchInterests : []
        });
      } else {
        setProfileData({
          name: user?.name || '',
          email: user?.email || '',
          specialization: user?.specialization || '',
          researchInterests: user?.researchInterests || [],
          researchPapers: user?.researchPapers || [],
          publications: user?.researchPapers?.length || 0
        });
      }
    } catch (error) {
      console.error('Error loading supervisor data:', error);
    }
  };

  const loadMyIdeas = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-287cd10c/supervisor/ideas?email=${user?.email}`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        setMyIdeas(data.ideas || []);
      }
    } catch (error) {
      console.error('Error loading ideas:', error);
    }
  };

  const loadStudents = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-287cd10c/students`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        const studentsWithProfiles = (data.students || []).filter((s: StudentProfile) => s.hasProfile);
        setStudents(studentsWithProfiles);
        setFilteredStudents(studentsWithProfiles);
      }
    } catch (error) {
      console.error('Error loading students:', error);
    }
  };

  const handleSaveProfile = async () => {
    setSaveLoading(true);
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
            researchInterests: profileData.researchInterests,
            researchPapers: profileData.researchPapers,
            publications: profileData.researchPapers.length
          })
        }
      );

      const data = await response.json();

      if (response.ok && data.success) {
        toast.success('Profile updated successfully!');
        updateUser({
          ...user,
          ...profileData,
          hasProfile: true
        });
      } else {
        throw new Error(data.message || 'Failed to update profile');
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to update profile');
    } finally {
      setSaveLoading(false);
    }
  };

  const handleAddPaper = () => {
    if (!newPaper.title.trim()) {
      toast.error('Please enter a paper title');
      return;
    }

    // Auto-add research interest to Research Publications if it exists and not already there
    let updatedResearchInterests = [...profileData.researchInterests];
    if (newPaper.researchInterest && newPaper.researchInterest.trim()) {
      const trimmedInterest = newPaper.researchInterest.trim();
      // Check if this interest is not already in the list (case-insensitive)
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
      researchInterests: updatedResearchInterests,
      publications: profileData.researchPapers.length + 1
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
      researchPapers: profileData.researchPapers.filter((_, i) => i !== index),
      publications: profileData.researchPapers.length - 1
    });
    toast.success('Research paper removed');
  };

  const handleSubmitIdea = async () => {
    if (!newIdea.title?.trim() || !newIdea.description?.trim() || !newIdea.category?.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoading(true);
    console.log('💾 [Dashboard] Submitting idea:', { isEditing, ideaId: editingIdea?._id });

    try {
      if (isEditing && editingIdea?._id) {
        // Update existing idea
        console.log('✏️ [Dashboard] Updating idea');
        console.log('   Idea ID:', editingIdea._id);
        console.log('   Title:', newIdea.title.trim());
        console.log('   Category:', newIdea.category.trim());
        
        const requestBody = {
          action: 'update',
          ideaId: editingIdea._id,
          ideaData: {
            title: newIdea.title.trim(),
            description: newIdea.description.trim(),
            category: newIdea.category.trim(),
            supervisorEmail: user?.email
          }
        };
        
        console.log('📤 [Dashboard] Request body:', {
          action: requestBody.action,
          ideaId: requestBody.ideaId,
          supervisorEmail: requestBody.ideaData.supervisorEmail
        });
        
        const response = await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-287cd10c/supervisor/ideas/manage`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${publicAnonKey}`
            },
            body: JSON.stringify(requestBody)
          }
        );

        console.log('📡 [Dashboard] Update response status:', response.status);

        const contentType = response.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
          const text = await response.text();
          console.error('❌ [Dashboard] Non-JSON response:', text);
          throw new Error('Server returned invalid response. Please try again.');
        }

        const data = await response.json();
        console.log('📡 [Dashboard] Update response data:', data);

        if (response.ok && data.success) {
          toast.success('Project idea updated successfully!');
          setNewIdea({
            title: '',
            description: '',
            category: ''
          });
          setIsEditing(false);
          setEditingIdea(null);
          await loadMyIdeas();
        } else {
          console.error('❌ [Dashboard] Server error:', data.message);
          
          // If idea not found, reload ideas and cancel edit
          if (response.status === 404 || data.message?.includes('not found')) {
            console.log('💡 [Dashboard] Idea not found, refreshing list...');
            toast.error('This idea no longer exists. Refreshing list...');
            setIsEditing(false);
            setEditingIdea(null);
            setNewIdea({
              title: '',
              description: '',
              category: ''
            });
            await loadMyIdeas();
          } else {
            throw new Error(data.message || 'Failed to update project idea');
          }
        }
      } else {
        // Add new idea
        console.log('➕ [Dashboard] Adding new idea');
        
        const response = await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-287cd10c/supervisor/ideas`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${publicAnonKey}`
            },
            body: JSON.stringify({
              title: newIdea.title.trim(),
              description: newIdea.description.trim(),
              category: newIdea.category.trim(),
              supervisorEmail: user?.email
            })
          }
        );

        console.log('📡 [Dashboard] Add response status:', response.status);

        const contentType = response.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
          const text = await response.text();
          console.error('❌ [Dashboard] Non-JSON response:', text);
          throw new Error('Server returned invalid response. Please try again.');
        }

        const data = await response.json();
        console.log('📡 [Dashboard] Add response data:', data);

        if (response.ok && data.success) {
          toast.success('Project idea added successfully!');
          setNewIdea({
            title: '',
            description: '',
            category: ''
          });
          await loadMyIdeas();
          setCurrentView('hub');
        } else {
          throw new Error(data.message || 'Failed to add project idea');
        }
      }
    } catch (error: any) {
      console.error('❌ [Dashboard] Error submitting idea:', error);
      toast.error(error.message || 'Failed to save project idea');
    } finally {
      setLoading(false);
    }
  };

  const handleEditIdea = (idea: ProjectIdea) => {
    setEditingIdea(idea);
    setNewIdea({
      title: idea.title,
      description: idea.description,
      category: idea.category
    });
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setEditingIdea(null);
    setNewIdea({
      title: '',
      description: '',
      category: ''
    });
    setIsEditing(false);
  };

  const handleDeleteIdea = async (ideaId: string) => {
    if (!confirm('Are you sure you want to delete this project idea?')) {
      return;
    }

    console.log('🗑️ [Dashboard] Deleting idea:', ideaId);

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-287cd10c/supervisor/ideas/manage`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`
          },
          body: JSON.stringify({
            action: 'delete',
            ideaId: ideaId
          })
        }
      );

      console.log('📡 [Dashboard] Delete response status:', response.status);
      
      const contentType = response.headers.get('content-type');
      console.log('📡 [Dashboard] Response content-type:', contentType);

      if (!contentType || !contentType.includes('application/json')) {
        const text = await response.text();
        console.error('❌ [Dashboard] Non-JSON response:', text);
        throw new Error('Server returned invalid response. Please try again.');
      }

      const data = await response.json();
      console.log('📡 [Dashboard] Delete response data:', data);

      if (response.ok && data.success) {
        toast.success('Project idea deleted successfully!');
        await loadMyIdeas();
      } else {
        throw new Error(data.message || 'Failed to delete project idea');
      }
    } catch (error: any) {
      console.error('❌ [Dashboard] Error deleting idea:', error);
      toast.error(error.message || 'Failed to delete project idea');
    }
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim() === '') {
      setFilteredStudents(students);
    } else {
      const filtered = students.filter(student => {
        const searchTerm = query.toLowerCase();
        return (
          student.name.toLowerCase().includes(searchTerm) ||
          student.email.toLowerCase().includes(searchTerm) ||
          (student.specialization && student.specialization.toLowerCase().includes(searchTerm)) ||
          (student.groupName && student.groupName.toLowerCase().includes(searchTerm)) ||
          (student.skills && student.skills.some(skill => skill.toLowerCase().includes(searchTerm))) ||
          (student.frameworks && student.frameworks.some(fw => fw.toLowerCase().includes(searchTerm)))
        );
      });
      setFilteredStudents(filtered);
    }
  };

  const handleViewMember = async (memberEmail: string) => {
    console.log('👤 [Dashboard] View member profile:', memberEmail);
    setLoadingMemberProfile(true);
    
    try {
      // Fetch student data from MongoDB by email
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-287cd10c/students`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        console.log('📡 [Dashboard] Students data received');
        
        // Find student by email
        const student = data.students?.find((s: StudentProfile) => s.email === memberEmail);
        
        if (student) {
          console.log('✅ [Dashboard] Found student:', student.name);
          setSelectedStudent(student);
          setViewingStudentProfile(true);
        } else {
          console.warn('⚠️ [Dashboard] Student not found:', memberEmail);
          toast.error('Student profile not found');
        }
      } else {
        throw new Error('Failed to load student data');
      }
    } catch (error: any) {
      console.error('❌ [Dashboard] Error loading member profile:', error);
      toast.error(error.message || 'Failed to load student profile');
    } finally {
      setLoadingMemberProfile(false);
    }
  };

  // Show full student profile
  if (viewingStudentProfile && selectedStudent) {
    return (
      <StudentFullProfile
        student={selectedStudent}
        onBack={() => {
          setViewingStudentProfile(false);
          loadStudents();
        }}
        onViewMember={handleViewMember}
      />
    );
  }

  // Show Archive
  if (currentView === 'archive') {
    return <ProjectArchive onBack={() => setCurrentView('hub')} />;
  }

  // Hub View - Landing Page Style
  if (currentView === 'hub') {
    return (
      <div className="min-h-screen relative overflow-hidden bg-white">
        <SimpleInteractiveBackground />

        {/* Welcome Animation - English */}
        <AnimatePresence>
          {showWelcome && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-white/95 backdrop-blur-xl"
            >
              <motion.div
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 1.2, opacity: 0 }}
                transition={{ type: "spring", duration: 0.8 }}
                className="text-center"
              >
                <motion.div
                  animate={{
                    rotate: [0, 360],
                    scale: [1, 1.2, 1]
                  }}
                  transition={{
                    duration: 2,
                    ease: "easeInOut"
                  }}
                  className="inline-block mb-6"
                >
                  <div className="w-32 h-32 bg-gradient-to-br from-slate-800 via-emerald-900 to-slate-900 rounded-3xl flex items-center justify-center shadow-2xl">
                    <GraduationCap className="w-16 h-16 text-white" />
                  </div>
                </motion.div>
                
                <motion.h1
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="text-5xl mb-3 bg-gradient-to-r from-slate-900 via-emerald-800 to-slate-800 bg-clip-text text-transparent"
                >
                  Welcome, {profileData.name ? `Dr. ${profileData.name.split(' ')[profileData.name.split(' ').length - 1]}` : 'Professor'}
                </motion.h1>
                
                <motion.p
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="text-xl text-slate-600"
                >
                  {profileData.specialization || 'Albaha University'}
                </motion.p>

                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.7, type: "spring" }}
                  className="mt-8"
                >
                  <Sparkles className="w-8 h-8 text-slate-600 mx-auto animate-pulse" />
                </motion.div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Top Navigation */}
        <header className="bg-white/95 backdrop-blur-xl border-b border-slate-200/50 sticky top-0 z-40 shadow-sm">
          <div className="container mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              {/* Logo */}
              <motion.div 
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                className="flex items-center gap-3"
              >
                <div className="w-12 h-12 bg-gradient-to-br from-slate-800 to-emerald-900 rounded-2xl flex items-center justify-center shadow-lg">
                  <GraduationCap className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h1 className="text-xl bg-gradient-to-r from-slate-900 to-emerald-800 bg-clip-text text-transparent">
                    GPRS Portal
                  </h1>
                  <p className="text-xs text-slate-600">Supervisor Dashboard</p>
                </div>
              </motion.div>

              {/* Actions */}
              <div className="flex items-center gap-3">
                {/* Profile Icon */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setCurrentView('profile')}
                  className="relative w-11 h-11 bg-gradient-to-br from-slate-800 to-emerald-900 rounded-xl flex items-center justify-center shadow-lg hover:shadow-xl transition-shadow group"
                  title="My Profile"
                >
                  <User className="w-6 h-6 text-white" />
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-slate-500 rounded-full flex items-center justify-center">
                    <Edit className="w-2.5 h-2.5 text-white" />
                  </div>
                </motion.button>

                {/* Logout */}
                <Button
                  variant="ghost"
                  onClick={logout}
                  className="text-slate-700 hover:text-red-600 hover:bg-red-50"
                  size="sm"
                >
                  <LogOut className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </header>

        {/* Hero Section - Landing Style */}
        <section className="relative py-16 overflow-hidden">
          <div className="container mx-auto px-6">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-center mb-12"
            >
              <h2 className="text-4xl md:text-5xl mb-4 bg-gradient-to-r from-slate-900 via-emerald-800 to-teal-900 bg-clip-text text-transparent">
                Your Academic direction centre
              </h2>
              <p className="text-xl text-slate-600 max-w-2xl mx-auto">
                Manage projects, connect with students, and showcase your research
              </p>
            </motion.div>

            {/* Stats Overview */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16"
            >
              {/* Ideas */}
              <Card className="border-2 border-slate-200 hover:border-slate-400 hover:shadow-xl transition-all bg-gradient-to-br from-white to-slate-50/30">
                <CardContent className="p-6 text-center">
                  <div className="w-14 h-14 bg-gradient-to-br from-slate-800 to-emerald-900 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg">
                    <Lightbulb className="w-7 h-7 text-white" />
                  </div>
                  <p className="text-3xl text-slate-900 mb-1">{myIdeas.length}</p>
                  <p className="text-sm text-slate-600">Project Ideas</p>
                </CardContent>
              </Card>

              {/* Research */}
              <Card className="border-2 border-emerald-200 hover:border-emerald-400 hover:shadow-xl transition-all bg-gradient-to-br from-white to-emerald-50/30">
                <CardContent className="p-6 text-center">
                  <div className="w-14 h-14 bg-gradient-to-br from-emerald-800 to-teal-900 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg">
                    <BookOpen className="w-7 h-7 text-white" />
                  </div>
                  <p className="text-3xl text-slate-900 mb-1">{profileData.researchInterests.length}</p>
                  <p className="text-sm text-slate-600">Research Areas</p>
                </CardContent>
              </Card>
            </motion.div>

            {/* Main Actions Grid - Landing Style */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left Column - Quick Actions */}
              <div className="space-y-6">
                <h3 className="text-2xl text-slate-900 mb-4 flex items-center gap-2">
                  <Zap className="w-6 h-6 text-slate-700" />
                  Quick Actions
                </h3>

                {/* Project Ideas (Combined) */}
                <motion.div
                  whileHover={{ x: 5 }}
                  onClick={() => setCurrentView('ideas')}
                  className="cursor-pointer"
                >
                  <Card className="border-2 border-slate-200 hover:border-slate-400 hover:shadow-2xl transition-all bg-gradient-to-r from-slate-800 to-emerald-900 text-white overflow-hidden group">
                    <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
                    <CardContent className="p-6 relative z-10">
                      <div className="flex items-start justify-between mb-4">
                        <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center shadow-lg">
                          <Lightbulb className="w-7 h-7 text-white" />
                        </div>
                        <ArrowRight className="w-6 h-6 text-white/70 group-hover:translate-x-2 transition-transform" />
                      </div>
                      <h4 className="text-xl mb-2">Project Ideas</h4>
                      <p className="text-sm text-slate-100">Manage & add project ideas ({myIdeas.length})</p>
                    </CardContent>
                  </Card>
                </motion.div>

                {/* Archive */}
                <motion.div
                  whileHover={{ x: 5 }}
                  onClick={() => setCurrentView('archive')}
                  className="cursor-pointer"
                >
                  <Card className="border-2 border-slate-200 hover:border-slate-400 hover:shadow-2xl transition-all bg-gradient-to-br from-white to-slate-50/50 group">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="w-14 h-14 bg-gradient-to-br from-slate-800 to-slate-600 rounded-2xl flex items-center justify-center shadow-lg">
                          <Archive className="w-7 h-7 text-white" />
                        </div>
                        <ArrowRight className="w-6 h-6 text-slate-600 group-hover:translate-x-2 transition-transform" />
                      </div>
                      <h4 className="text-xl text-slate-900 mb-2">Browse Archive</h4>
                      <p className="text-sm text-slate-600">Explore graduation projects database</p>
                    </CardContent>
                  </Card>
                </motion.div>

                {/* Search Students */}
                <motion.div
                  whileHover={{ x: 5 }}
                  onClick={() => setCurrentView('students')}
                  className="cursor-pointer"
                >
                  <Card className="border-2 border-emerald-200 hover:border-emerald-400 hover:shadow-2xl transition-all bg-gradient-to-br from-white to-emerald-50/50 group">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="w-14 h-14 bg-gradient-to-br from-emerald-800 to-teal-900 rounded-2xl flex items-center justify-center shadow-lg">
                          <Search className="w-7 h-7 text-white" />
                        </div>
                        <ArrowRight className="w-6 h-6 text-emerald-600 group-hover:translate-x-2 transition-transform" />
                      </div>
                      <h4 className="text-xl text-slate-900 mb-2">Search Students</h4>
                      <p className="text-sm text-slate-600">{students.length} student profiles available</p>
                    </CardContent>
                  </Card>
                </motion.div>
              </div>

              {/* Right Column - Research */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 }}
                className="space-y-6"
              >
                <h3 className="text-2xl text-slate-900 mb-4 flex items-center gap-2">
                  <BookOpen className="w-6 h-6 text-emerald-700" />
                  Research
                </h3>

                <Card className="border-2 border-emerald-200 bg-gradient-to-br from-white to-emerald-50/30 shadow-lg hover:shadow-xl transition-all">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center gap-2 text-lg">
                        <div className="p-2 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-lg">
                          <Sparkles className="w-4 h-4 text-emerald-700" />
                        </div>
                        <span>Research</span>
                      </CardTitle>
                      <Badge variant="outline" className="bg-gradient-to-r from-emerald-100 to-teal-100 text-emerald-800 border-emerald-300 px-2 py-1">
                        {profileData.researchInterests.length}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {profileData.researchInterests.length > 0 ? (
                      <>
                        <div className="flex flex-wrap gap-2 max-h-64 overflow-y-auto custom-scrollbar pr-1">
                          {(showAllInterests ? profileData.researchInterests : profileData.researchInterests.slice(0, 5)).map((interest, index) => (
                            <motion.div
                              key={index}
                              initial={{ opacity: 0, scale: 0.9 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ delay: index * 0.05 }}
                            >
                              <Badge 
                                variant="secondary" 
                                className="px-3 py-1.5 bg-gradient-to-r from-emerald-100 to-teal-100 text-emerald-800 border-2 border-emerald-300 hover:border-emerald-400 hover:shadow-md transition-all cursor-default text-xs break-words max-w-full"
                                style={{ wordBreak: 'break-word', hyphens: 'auto' }}
                              >
                                <Sparkles className="w-3 h-3 mr-1 flex-shrink-0" />
                                <span className="break-words">{interest}</span>
                              </Badge>
                            </motion.div>
                          ))}
                        </div>
                        
                        {profileData.researchInterests.length > 5 && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setShowAllInterests(!showAllInterests)}
                            className="w-full text-emerald-700 hover:text-emerald-800 hover:bg-emerald-50/50 border border-transparent hover:border-emerald-200 transition-all mt-2"
                          >
                            {showAllInterests ? (
                              <>
                                <ChevronUp className="w-4 h-4 mr-1" />
                                Show Less
                              </>
                            ) : (
                              <>
                                <ChevronDown className="w-4 h-4 mr-1" />
                                Show {profileData.researchInterests.length - 5} More
                              </>
                            )}
                          </Button>
                        )}
                      </>
                    ) : (
                      <div className="bg-gradient-to-br from-slate-50 to-emerald-50/20 border-2 border-dashed border-slate-300 rounded-xl p-6 text-center">
                        <BookOpen className="w-10 h-10 text-slate-400 mx-auto mb-2" />
                        <p className="text-xs text-slate-600">No research interests added yet</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </div>
        </section>

        <style>{`
          .custom-scrollbar::-webkit-scrollbar {
            width: 6px;
          }
          .custom-scrollbar::-webkit-scrollbar-track {
            background: #f1f5f9;
            border-radius: 10px;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb {
            background: #334155;
            border-radius: 10px;
          }
          .custom-scrollbar::-webkit-scrollbar-thumb:hover {
            background: #1e293b;
          }
        `}</style>
      </div>
    );
  }

  // Profile View
  if (currentView === 'profile') {
    return <SupervisorProfile onBack={() => setCurrentView('hub')} />;
  }

  // Project Ideas View (Combined - View & Add)
  if (currentView === 'ideas') {
    return (
      <div className="min-h-screen relative overflow-hidden bg-white">
        <SimpleInteractiveBackground />

        <header className="bg-white/95 backdrop-blur-xl border-b border-slate-900/10 sticky top-0 z-50 shadow-sm">
          <div className="container mx-auto px-4 py-3">
            <div className="flex items-center justify-between">
              <Button
                variant="ghost"
                onClick={() => setCurrentView('hub')}
                className="text-slate-900"
              >
                <Home className="w-4 h-4 mr-2" />
                Back to Dashboard
              </Button>
              <h1 className="text-xl bg-gradient-to-r from-slate-900 to-emerald-800 bg-clip-text text-transparent">
                Project Ideas ({myIdeas.length})
              </h1>
              <div className="w-32" />
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-8 max-w-7xl">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Add New Idea Form */}
            <div className="lg:col-span-1">
              <div className="sticky top-24">
                <Card className="border-2 border-slate-200 shadow-xl">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <PlusCircle className="w-5 h-5 text-slate-800" />
                      {isEditing ? 'Edit Idea' : 'Add New Idea'}
                    </CardTitle>
                    <CardDescription>
                      {isEditing ? 'Update your project concept' : 'Share a project concept with students'}
                    </CardDescription>
                  </CardHeader>
                  
                  <CardContent className="space-y-4">
                    {isEditing && (
                      <div className="bg-emerald-50 border-2 border-emerald-300 rounded-lg p-3 mb-2">
                        <div className="flex items-center gap-2 text-emerald-800 text-sm">
                          <Edit className="w-4 h-4" />
                          <span>Editing: {editingIdea?.title}</span>
                        </div>
                      </div>
                    )}
                    <div className="space-y-2">
                      <Label className="text-sm">Project Title *</Label>
                      <Input
                        placeholder="e.g., AI Medical System"
                        value={newIdea.title}
                        onChange={(e) => setNewIdea({ ...newIdea, title: e.target.value })}
                        className="bg-slate-50"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm">Category *</Label>
                      <Input
                        placeholder="e.g., Machine Learning"
                        value={newIdea.category}
                        onChange={(e) => setNewIdea({ ...newIdea, category: e.target.value })}
                        className="bg-slate-50"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm">Description *</Label>
                      <Textarea
                        placeholder="Describe objectives and outcomes..."
                        value={newIdea.description}
                        onChange={(e) => setNewIdea({ ...newIdea, description: e.target.value })}
                        className="bg-slate-50 min-h-24 text-sm"
                      />
                    </div>

                    <div className="space-y-2">
                      <Button
                        onClick={handleSubmitIdea}
                        disabled={loading}
                        className="w-full bg-gradient-to-r from-slate-800 to-emerald-900 hover:from-slate-900 hover:to-emerald-800"
                      >
                        {loading ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            {isEditing ? 'Updating...' : 'Adding...'}
                          </>
                        ) : (
                          <>
                            {isEditing ? (
                              <>
                                <Save className="w-4 h-4 mr-2" />
                                Update Idea
                              </>
                            ) : (
                              <>
                                <PlusCircle className="w-4 h-4 mr-2" />
                                Add Idea
                              </>
                            )}
                          </>
                        )}
                      </Button>
                      {isEditing && (
                        <Button
                          onClick={handleCancelEdit}
                          variant="outline"
                          className="w-full border-slate-300"
                        >
                          Cancel Edit
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Right Column - Ideas Grid */}
            <div className="lg:col-span-2">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-2xl text-slate-900 mb-1">My Ideas</h2>
                  <p className="text-sm text-slate-600">Projects shared with students</p>
                </div>
                <Badge className="bg-slate-100 text-slate-800 border-slate-300">
                  {myIdeas.length} {myIdeas.length === 1 ? 'Idea' : 'Ideas'}
                </Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {myIdeas.length === 0 ? (
                  <div className="col-span-full text-center py-20 bg-gradient-to-br from-slate-50 to-emerald-50/30 border-2 border-dashed border-slate-200 rounded-2xl">
                    <Lightbulb className="w-20 h-20 text-slate-300 mx-auto mb-4" />
                    <p className="text-slate-600 text-lg mb-2">No project ideas yet</p>
                    <p className="text-sm text-slate-500">Use the form to add your first idea</p>
                  </div>
                ) : (
                  myIdeas.map((idea, index) => (
                    <motion.div
                      key={idea._id || index}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      whileHover={{ y: -5 }}
                    >
                      <Card className="border-2 border-slate-200 hover:border-slate-400 hover:shadow-xl transition-all h-full group">
                        <CardHeader>
                          <div className="flex items-start justify-between mb-2">
                            <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-300 text-xs">
                              {idea.category}
                            </Badge>
                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleEditIdea(idea);
                                }}
                                className="h-7 w-7 p-0 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (idea._id) handleDeleteIdea(idea._id);
                                }}
                                className="h-7 w-7 p-0 text-slate-600 hover:text-red-600 hover:bg-red-50"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </Button>
                            </div>
                          </div>
                          <CardTitle className="text-lg">{idea.title}</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <p className="text-sm text-slate-600 line-clamp-3">{idea.description}</p>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Students View
  if (currentView === 'students') {
    return (
      <div className="min-h-screen relative overflow-hidden bg-white">
        <SimpleInteractiveBackground />

        <header className="bg-white/95 backdrop-blur-xl border-b border-slate-900/10 sticky top-0 z-50 shadow-sm">
          <div className="container mx-auto px-4 py-3">
            <div className="flex items-center justify-between">
              <Button
                variant="ghost"
                onClick={() => setCurrentView('hub')}
                className="text-slate-900"
              >
                <Home className="w-4 h-4 mr-2" />
                Back to Dashboard
              </Button>
              <h1 className="text-xl bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent">
                Search Students ({filteredStudents.length})
              </h1>
              <div className="w-32" />
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-8 max-w-6xl">
          <div className="mb-6">
            <div className="relative max-w-xl mx-auto">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <Input
                placeholder="Search by name, email, skills, or specialization..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-10 bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredStudents.length === 0 ? (
              <div className="col-span-full text-center py-20">
                <Users className="w-20 h-20 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500 text-lg">No students found</p>
              </div>
            ) : (
              filteredStudents.map((student, index) => (
                <motion.div
                  key={student._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card
                    className="border-2 border-slate-200 hover:border-slate-400 hover:shadow-xl transition-all cursor-pointer h-full"
                    onClick={() => {
                      setSelectedStudent(student);
                      setIsStudentDialogOpen(true);
                    }}
                  >
                    <CardHeader>
                      <CardTitle className="text-base">{student.name}</CardTitle>
                      <a 
                        href={`mailto:${student.email}`}
                        onClick={(e) => e.stopPropagation()}
                        className="hover:underline hover:text-cyan-700 transition-colors inline-block"
                      >
                        <CardDescription className="text-xs">{student.email}</CardDescription>
                      </a>
                    </CardHeader>
                    <CardContent>
                      {student.specialization && (
                        <p className="text-sm text-slate-600 mb-2">{student.specialization}</p>
                      )}
                      {student.skills && student.skills.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {student.skills.slice(0, 3).map((skill, i) => (
                            <Badge key={i} variant="outline" className="text-xs">
                              {skill}
                            </Badge>
                          ))}
                          {student.skills.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{student.skills.length - 3}
                            </Badge>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              ))
            )}
          </div>
        </main>

        {/* Student Dialog */}
        <Dialog open={isStudentDialogOpen} onOpenChange={setIsStudentDialogOpen}>
          <DialogContent className="max-w-2xl">
            {selectedStudent && (
              <>
                <DialogHeader>
                  <DialogTitle>{selectedStudent.name}</DialogTitle>
                  <a 
                    href={`mailto:${selectedStudent.email}`}
                    className="hover:underline hover:text-cyan-700 transition-colors inline-block"
                  >
                    <DialogDescription>{selectedStudent.email}</DialogDescription>
                  </a>
                </DialogHeader>

                <div className="space-y-4">
                  {selectedStudent.specialization && (
                    <div>
                      <Label className="text-sm text-slate-500">Specialization</Label>
                      <p>{selectedStudent.specialization}</p>
                    </div>
                  )}

                  {selectedStudent.skills && selectedStudent.skills.length > 0 && (
                    <div>
                      <Label className="text-sm text-slate-500">Skills</Label>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {selectedStudent.skills.map((skill, i) => (
                          <Badge key={i} variant="secondary">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  <Button
                    onClick={() => {
                      setViewingStudentProfile(true);
                      setIsStudentDialogOpen(false);
                    }}
                    className="w-full bg-slate-800"
                  >
                    <ExternalLink className="w-4 h-4 mr-2" />
                    View Full Profile
                  </Button>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  return null;
}
