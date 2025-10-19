import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { ArrowLeft, Search, Mail, Users as UsersIcon, Sparkles, GraduationCap, Star, Loader2, ExternalLink } from "lucide-react";
import { useAuth } from "../frontend/lib/auth-context";
import { getSupervisors } from "../frontend/lib/api";
import { InteractiveBackground } from "./Backgrounds";
import { GoogleScholarLink } from "./GoogleScholarLink";

interface SupervisorProfilesProps {
  onBack: () => void;
  onViewSupervisor: (supervisorId: string) => void;
  initialSearch?: string;
}

// Mock data - Replace with actual MongoDB data
const mockSupervisors = [
  {
    _id: "1",
    name: "Dr. Ahmed Hassan",
    email: "ahmed.hassan@university.edu",
    specialization: "Artificial Intelligence & Machine Learning",
    researchInterests: ["Deep Learning", "Computer Vision", "Natural Language Processing", "Neural Networks"],
    publications: 45,
    activeProjects: 3,
    completedProjects: 28,
    availability: "Available",
    rating: 4.9,
    expertise: ["Python", "TensorFlow", "PyTorch", "Research Methodology"]
  },
  {
    _id: "2",
    name: "Dr. Fatima Ali",
    email: "fatima.ali@university.edu",
    specialization: "Healthcare Informatics",
    researchInterests: ["Medical AI", "Health Data Analytics", "Clinical Decision Support", "Telemedicine"],
    publications: 38,
    activeProjects: 2,
    completedProjects: 22,
    availability: "Available",
    rating: 4.8,
    expertise: ["Healthcare Systems", "Data Mining", "Medical Imaging", "Python"]
  },
  {
    _id: "3",
    name: "Dr. Mohammed Rashid",
    email: "mohammed.rashid@university.edu",
    specialization: "Software Engineering",
    researchInterests: ["Cloud Computing", "Microservices", "DevOps", "Software Architecture"],
    publications: 52,
    activeProjects: 4,
    completedProjects: 35,
    availability: "Limited",
    rating: 4.7,
    expertise: ["Java", "Docker", "Kubernetes", "AWS", "System Design"]
  },
  {
    _id: "4",
    name: "Dr. Nora Hassan",
    email: "nora.hassan@university.edu",
    specialization: "Blockchain Technology",
    researchInterests: ["Smart Contracts", "Distributed Systems", "Cryptocurrency", "DeFi"],
    publications: 31,
    activeProjects: 2,
    completedProjects: 18,
    availability: "Available",
    rating: 4.9,
    expertise: ["Solidity", "Ethereum", "Web3", "Cryptography"]
  },
  {
    _id: "5",
    name: "Dr. Tariq Yousef",
    email: "tariq.yousef@university.edu",
    specialization: "Virtual & Augmented Reality",
    researchInterests: ["AR/VR Applications", "3D Graphics", "Human-Computer Interaction", "Game Development"],
    publications: 29,
    activeProjects: 3,
    completedProjects: 20,
    availability: "Available",
    rating: 4.8,
    expertise: ["Unity", "Unreal Engine", "C#", "3D Modeling"]
  },
  {
    _id: "6",
    name: "Dr. Laila Mohammed",
    email: "laila.mohammed@university.edu",
    specialization: "Computer Vision & Image Processing",
    researchInterests: ["Image Recognition", "Pattern Recognition", "Agricultural AI", "Medical Imaging"],
    publications: 41,
    activeProjects: 2,
    completedProjects: 25,
    availability: "Limited",
    rating: 4.9,
    expertise: ["OpenCV", "Python", "MATLAB", "Deep Learning"]
  },
  {
    _id: "7",
    name: "Dr. Khalid Mansour",
    email: "khalid.mansour@university.edu",
    specialization: "Internet of Things",
    researchInterests: ["Smart Cities", "Industrial IoT", "Sensor Networks", "Edge Computing"],
    publications: 34,
    activeProjects: 3,
    completedProjects: 19,
    availability: "Available",
    rating: 4.7,
    expertise: ["Arduino", "Raspberry Pi", "MQTT", "Node-RED"]
  },
  {
    _id: "8",
    name: "Dr. Sara Abdullah",
    email: "sara.abdullah@university.edu",
    specialization: "Cybersecurity",
    researchInterests: ["Network Security", "Ethical Hacking", "Cryptography", "Security Analytics"],
    publications: 36,
    activeProjects: 2,
    completedProjects: 21,
    availability: "Available",
    rating: 4.8,
    expertise: ["Penetration Testing", "Security Protocols", "Encryption", "Python"]
  }
];

export function SupervisorProfiles({ onBack, onViewSupervisor, initialSearch = "" }: SupervisorProfilesProps) {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [supervisors, setSupervisors] = useState(mockSupervisors);
  const [filteredSupervisors, setFilteredSupervisors] = useState(mockSupervisors);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Log initial search for debugging
  useEffect(() => {
    console.log("🔍 [SupervisorProfiles] Component mounted with initialSearch:", initialSearch);
    console.log("🔍 [SupervisorProfiles] searchTerm state:", searchTerm);
  }, []);

  // Fetch supervisors from MongoDB
  useEffect(() => {
    async function fetchSupervisors() {
      try {
        setLoading(true);
        setError(null);
        console.log("🔍 [Frontend] Fetching supervisors from MongoDB...");
        const data = await getSupervisors();
        
        console.log("📦 [Frontend] Received data from API:", data);
        console.log("📦 [Frontend] Data type:", typeof data);
        console.log("📦 [Frontend] Is Array?:", Array.isArray(data));
        
        if (data && data.length > 0) {
          console.log(`✅ [Frontend] Successfully loaded ${data.length} supervisors from MongoDB database`);
          console.log("👨‍🏫 [Frontend] First supervisor received:", JSON.stringify(data[0], null, 2));
          console.log("👨‍🏫 [Frontend] First supervisor NAME field:", data[0].name);
          setSupervisors(data);
          setFilteredSupervisors(data);
        } else {
          console.warn("⚠️ [Frontend] MongoDB returned 0 supervisors. Database may be empty. Using sample data.");
          setError(`Database is empty (0 supervisors). Showing ${mockSupervisors.length} sample supervisors instead.`);
          setSupervisors(mockSupervisors);
          setFilteredSupervisors(mockSupervisors);
        }
      } catch (err) {
        console.error("❌ [Frontend] MongoDB Error:", err);
        setError(`Cannot connect to MongoDB: ${err.message}. Showing ${mockSupervisors.length} sample supervisors.`);
        // Use mock data on error
        setSupervisors(mockSupervisors);
        setFilteredSupervisors(mockSupervisors);
      } finally {
        setLoading(false);
      }
    }

    fetchSupervisors();
  }, []);

  // Apply initial search when supervisors are loaded
  useEffect(() => {
    if (initialSearch && supervisors.length > 0) {
      console.log("🔍 [Frontend] Applying initial search:", initialSearch);
      console.log("🔍 [Frontend] Available supervisors:", supervisors.map(s => s.name));
      filterSupervisors(initialSearch);
    }
  }, [supervisors.length, initialSearch]);

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    filterSupervisors(value);
  };

  const filterSupervisors = (search: string) => {
    let filtered = supervisors;

    if (search) {
      filtered = filtered.filter(supervisor =>
        supervisor.name.toLowerCase().includes(search.toLowerCase()) ||
        supervisor.specialization.toLowerCase().includes(search.toLowerCase()) ||
        supervisor.researchInterests?.some(interest => interest.toLowerCase().includes(search.toLowerCase())) ||
        supervisor.expertise?.some(exp => exp.toLowerCase().includes(search.toLowerCase()))
      );
    }

    setFilteredSupervisors(filtered);
  };



  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Interactive Background */}
      <InteractiveBackground />

      {/* Header */}
      <header className="bg-white/90 backdrop-blur-lg border-b border-slate-900/10 sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                onClick={onBack}
                className="hover:bg-slate-900/5 text-slate-900"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Hub
              </Button>
              <div className="hidden md:flex items-center gap-2">
                <div className="w-10 h-10 bg-gradient-to-br from-slate-800 to-cyan-700 rounded-xl flex items-center justify-center">
                  <UsersIcon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-sm text-slate-900">Find Supervisors</h2>
                  <p className="text-xs text-slate-600">Expert Guidance</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Badge className="bg-slate-900/10 text-slate-900 border-slate-900/20">
                {user?.name}
              </Badge>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12 relative z-10">
        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <Loader2 className="w-12 h-12 text-slate-700 animate-spin mx-auto mb-4" />
              <p className="text-lg text-slate-600">Loading supervisors from database...</p>
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="max-w-2xl mx-auto mb-6">
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start gap-3">
              <div className="text-amber-600">⚠️</div>
              <div>
                <p className="text-sm text-amber-800">{error}</p>
              </div>
            </div>
          </div>
        )}

        {!loading && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-7xl mx-auto"
          >
          {/* Hero Section */}
          <div className="text-center mb-12">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-slate-900/10 to-cyan-900/10 text-slate-900 px-5 py-2 rounded-full mb-6 border border-slate-800/20"
            >
              <Sparkles className="w-4 h-4" />
              <span className="text-sm">Connect with Expert Supervisors</span>
            </motion.div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl mb-4 bg-gradient-to-r from-slate-900 via-cyan-800 to-emerald-800 bg-clip-text text-transparent">
              Browse Supervisor Profiles
            </h1>
            <p className="text-lg text-slate-600 max-w-3xl mx-auto mb-8 leading-relaxed">
              Discover experienced faculty members who can guide your graduation project. Find the perfect match based on expertise, research interests, and availability
            </p>

            {/* Search Bar */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative max-w-3xl mx-auto mb-8"
            >
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-cyan-600" />
              <Input
                type="text"
                placeholder="Search by name, specialization, research interest, or expertise..."
                value={searchTerm}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-14 pr-6 py-7 text-lg border-2 border-slate-900/20 focus:border-slate-800 rounded-2xl bg-white/80 backdrop-blur-sm shadow-lg"
              />
            </motion.div>

          </div>

          {/* Search Info Badge */}
          {searchTerm && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              className="max-w-md mx-auto mb-6"
            >
              <div className="bg-cyan-50 border border-cyan-200 rounded-xl p-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Search className="w-4 h-4 text-cyan-700" />
                  <p className="text-sm text-cyan-900">
                    Searching for: <span className="font-semibold">{searchTerm}</span>
                  </p>
                </div>
                <button
                  onClick={() => {
                    setSearchTerm("");
                    filterSupervisors("");
                  }}
                  className="text-cyan-700 hover:text-cyan-900 text-xs underline"
                >
                  Clear
                </button>
              </div>
            </motion.div>
          )}

          {/* Supervisors Count - Clean Display */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex justify-center mb-8"
          >
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="flex items-center gap-3"
            >
              {/* Icon */}
              <motion.div 
                className="relative"
                animate={{ 
                  rotate: [0, 5, 0, -5, 0],
                }}
                transition={{ 
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              >
                <div className="w-12 h-12 bg-gradient-to-br from-slate-800 via-slate-700 to-cyan-700 rounded-xl flex items-center justify-center shadow-lg">
                  <UsersIcon className="w-6 h-6 text-white" />
                </div>
              </motion.div>
              
              {/* Count */}
              <div className="flex items-baseline gap-2">
                <motion.span 
                  className="text-4xl font-bold bg-gradient-to-r from-slate-900 via-cyan-800 to-slate-900 bg-clip-text text-transparent"
                  key={filteredSupervisors.length}
                  initial={{ scale: 1.3, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.4, type: "spring", bounce: 0.5 }}
                >
                  {filteredSupervisors.length}
                </motion.span>
                <span className="text-sm text-slate-600 font-normal">
                  {searchTerm ? 'Matching Supervisors' : 'Supervisors Found'}
                </span>
              </div>
            </motion.div>
          </motion.div>

          {/* No Results Message */}
          {filteredSupervisors.length === 0 && searchTerm && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-12"
            >
              <div className="max-w-md mx-auto">
                <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Search className="w-10 h-10 text-slate-400" />
                </div>
                <h3 className="text-xl text-slate-900 mb-2">No Supervisors Found</h3>
                <p className="text-slate-600 mb-4">
                  No supervisors match "<span className="font-semibold">{searchTerm}</span>". The name might be spelled differently in our database.
                </p>
                <Button
                  onClick={() => {
                    setSearchTerm("");
                    filterSupervisors("");
                  }}
                  className="bg-gradient-to-r from-slate-800 to-cyan-700 hover:from-slate-900 hover:to-cyan-800"
                >
                  View All Supervisors
                </Button>
              </div>
            </motion.div>
          )}

          {/* Supervisors Grid */}
          {filteredSupervisors.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {filteredSupervisors.map((supervisor, index) => (
                <motion.div
                  key={supervisor._id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  whileHover={{ scale: 1.02, y: -5 }}
                  onClick={() => {
                    console.log('🔍 Navigating to supervisor profile:', supervisor._id);
                    onViewSupervisor(supervisor._id);
                  }}
                  className="cursor-pointer"
                >
                  <Card className="h-full border-2 border-slate-900/10 bg-white/80 backdrop-blur-sm shadow-lg hover:shadow-2xl transition-all duration-300 hover:border-cyan-600/30 group overflow-hidden">

                    {/* Animated Background */}
                    <motion.div
                      className="absolute inset-0 opacity-0 group-hover:opacity-5"
                      style={{
                        background: 'radial-gradient(circle at 50% 50%, #0891b2 0%, transparent 70%)'
                      }}
                      animate={{
                        scale: [1, 1.2, 1]
                      }}
                      transition={{
                        duration: 3,
                        repeat: Infinity
                      }}
                    />

                    <CardHeader className="relative">
                      <div className="flex items-start gap-3 mb-3">
                        <div className="w-16 h-16 bg-gradient-to-br from-slate-800 to-cyan-700 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg">
                          <GraduationCap className="w-8 h-8 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <CardTitle className="text-xl text-slate-900 group-hover:text-cyan-900 transition-colors mb-1">
                            {supervisor.name || 'Unknown Supervisor'}
                          </CardTitle>
                          {supervisor.specialization && supervisor.specialization !== 'N/A' && (
                            <CardDescription className="text-sm line-clamp-2">
                              {supervisor.specialization}
                            </CardDescription>
                          )}
                          {/* Rating */}
                          {supervisor.rating > 0 && (
                            <div className="flex items-center gap-1 mt-2">
                              <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                              <span className="text-sm text-amber-700">{supervisor.rating}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </CardHeader>

                    <CardContent className="space-y-4 relative">
                      {/* Email - Only show if email exists and is not N/A */}
                      {supervisor.email && supervisor.email !== 'N/A' && (
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <Mail className="w-4 h-4 text-cyan-700" />
                          <a 
                            href={`https://outlook.office.com/mail/deeplink/compose?to=${encodeURIComponent(supervisor.email)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="truncate text-xs hover:text-cyan-700 hover:underline transition-colors group inline-flex items-center gap-1"
                            title="Send email via Outlook"
                          >
                            {supervisor.email}
                            <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                          </a>
                        </div>
                      )}

                      {/* Publications Count - Show if publications or researchPapers exists */}
                      {(supervisor.publications > 0 || (Array.isArray(supervisor.researchPapers) && supervisor.researchPapers.length > 0)) && (
                        <div className="flex items-center gap-2 text-sm">
                          <motion.div
                            animate={{ 
                              y: [0, -3, 0]
                            }}
                            transition={{ 
                              duration: 2,
                              repeat: Infinity,
                              ease: "easeInOut"
                            }}
                          >
                            <GraduationCap className="w-4 h-4 text-emerald-700" />
                          </motion.div>
                          <span className="text-emerald-700">
                            {Array.isArray(supervisor.researchPapers) && supervisor.researchPapers.length > 0 
                              ? supervisor.researchPapers.length 
                              : supervisor.publications
                            } Publications
                          </span>
                        </div>
                      )}

                      {/* Research Areas - New Clean List Design */}
                      {Array.isArray(supervisor.researchInterests) && supervisor.researchInterests.length > 0 && (
                        <div>
                          <div className="flex items-center gap-2 mb-3">
                            <motion.div
                              animate={{ 
                                rotate: [0, 360],
                                scale: [1, 1.1, 1]
                              }}
                              transition={{ 
                                duration: 3,
                                repeat: Infinity,
                                ease: "easeInOut"
                              }}
                              className="w-6 h-6 bg-gradient-to-br from-cyan-500 to-slate-700 rounded-lg flex items-center justify-center flex-shrink-0"
                            >
                              <Sparkles className="w-3.5 h-3.5 text-white" />
                            </motion.div>
                            <div>
                              <p className="text-sm text-slate-900">Research Areas</p>
                              <p className="text-xs text-slate-500">{supervisor.researchInterests.length} fields</p>
                            </div>
                          </div>
                          <div className="space-y-2">
                            {supervisor.researchInterests.slice(0, 3).map((interest, idx) => (
                              <motion.div
                                key={`${supervisor._id}-interest-${idx}`}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ 
                                  delay: idx * 0.08,
                                  duration: 0.3
                                }}
                                whileHover={{ 
                                  x: 3,
                                  transition: { duration: 0.2 }
                                }}
                                className="group/item"
                              >
                                <div className="flex items-start gap-2 p-2 bg-gradient-to-r from-white to-slate-50 hover:from-cyan-50 hover:to-slate-50 border border-slate-200 hover:border-cyan-300 rounded-lg transition-all duration-300 cursor-pointer">
                                  <motion.div
                                    animate={{ 
                                      scale: [1, 1.3, 1]
                                    }}
                                    transition={{ 
                                      duration: 2,
                                      repeat: Infinity,
                                      delay: idx * 0.2
                                    }}
                                    className="w-1.5 h-1.5 bg-gradient-to-r from-cyan-500 to-slate-600 rounded-full mt-1.5 flex-shrink-0"
                                  />
                                  <p className="text-xs text-slate-700 group-hover/item:text-cyan-700 transition-colors line-clamp-2">
                                    {interest}
                                  </p>
                                </div>
                              </motion.div>
                            ))}
                            {supervisor.researchInterests.length > 3 && (
                              <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.3 }}
                                className="text-center"
                              >
                                <Badge variant="secondary" className="bg-slate-100 text-slate-600 text-xs hover:bg-slate-200 transition-colors">
                                  +{supervisor.researchInterests.length - 3} more
                                </Badge>
                              </motion.div>
                            )}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          )}
        </motion.div>
        )}
      </main>
    </div>
  );
}
