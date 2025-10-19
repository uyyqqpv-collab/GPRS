import { useEffect, useState, Component, ErrorInfo, ReactNode } from "react";
import { AuthProvider, useAuth } from "./frontend/lib/auth-context";
import { 
  Header, Hero, Features, HowItWorks, CTA, Footer
} from "./components/LandingComponents";
import { ProfileSetup } from "./components/ProfileSetup";
import { SmartHub } from "./components/SmartHub";
import { ProjectArchive } from "./components/ProjectArchive";
import { TextAnalysis } from "./components/TextAnalysis";
import { SupervisorProfiles } from "./components/SupervisorProfiles";
import { SupervisorFullProfile } from "./components/SupervisorFullProfile";
import { MyProfile } from "./components/MyProfile";
import { MemberProfile } from "./components/MemberProfile";
import { Login } from "./components/Login";
import { SignUp } from "./components/SignUp";
import { SupervisorDashboard } from "./components/SupervisorDashboard";
import { AdminUpdateSupervisor } from "./components/AdminUpdateSupervisor";
import { DatabaseMigration } from "./components/DatabaseMigration";
import { Toaster } from "./components/ui/sonner";

// Error Boundary Component
interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("❌ Error caught by boundary:", error);
    console.error("📍 Component stack:", errorInfo.componentStack);
    console.error("🔍 Error details:", {
      name: error.name,
      message: error.message,
      stack: error.stack
    });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-red-100 p-4">
          <div className="max-w-md w-full bg-white rounded-lg shadow-xl p-6">
            <h1 className="text-2xl font-bold text-red-600 mb-4">Something went wrong</h1>
            <p className="text-gray-700 mb-4">
              {this.state.error?.message || "An unknown error occurred"}
            </p>
            <details className="mb-4 text-sm text-gray-600">
              <summary className="cursor-pointer font-semibold mb-2">Error Details</summary>
              <pre className="bg-gray-100 p-3 rounded overflow-auto text-xs">
                {this.state.error?.stack || "No stack trace available"}
              </pre>
            </details>
            <button
              onClick={() => window.location.reload()}
              className="w-full bg-red-600 text-white py-2 px-4 rounded hover:bg-red-700 transition"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

type StudentPage = 'hub' | 'archive' | 'analysis' | 'supervisors' | 'supervisor-profile' | 'profile' | 'member-profile';
type AuthPage = 'login' | 'signup' | 'home' | 'admin-update' | 'db-migration';

function AppContent() {
  try {
    const { isAuthenticated, user } = useAuth();
    const [authPage, setAuthPage] = useState<AuthPage>('home');
    const [studentPage, setStudentPage] = useState<StudentPage>('hub');
    const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
    const [selectedSupervisorId, setSelectedSupervisorId] = useState<string | null>(null);
    const [supervisorSearch, setSupervisorSearch] = useState<string>("");

  // Check URL for admin access on mount
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const isAdminRoute = urlParams.get('admin') === 'update-supervisor';
    const isMigrationRoute = urlParams.get('admin') === 'db-migration';
    
    if (isAdminRoute) {
      setAuthPage('admin-update');
    } else if (isMigrationRoute) {
      setAuthPage('db-migration');
    }
  }, []);

  // Check if student needs profile setup based on user.hasProfile
  const needsProfileSetup = isAuthenticated && user?.role === 'student' && !user?.hasProfile;
  
  // Debug logging
  if (isAuthenticated && user?.role === 'student') {
    console.log('🔍 [App] Student auth state:', {
      isAuthenticated,
      role: user.role,
      hasProfile: user.hasProfile,
      needsProfileSetup,
      userName: user.name
    });
  }

  // Find selected member data (will be fetched from MongoDB via MemberProfile)
  const getSelectedMember = () => {
    if (!selectedMemberId || !user?.groupMembers) return null;
    const member = user.groupMembers.find(m => m.id === selectedMemberId);
    if (!member) return null;
    
    // Return basic member info, MemberProfile will fetch full details
    return {
      ...member,
      _id: member.id,
      email: member.email,
      name: member.name
    };
  };

  // If authenticated student without profile, show Profile Setup
  if (needsProfileSetup) {
    return (
      <ProfileSetup 
        onComplete={() => {
          // Profile setup is complete, user.hasProfile will be updated by auth context
          // No need to do anything here, the component will re-render automatically
        }} 
      />
    );
  }

  // If authenticated, show appropriate dashboard
  if (isAuthenticated && user) {
    // Supervisor Dashboard (supervisors go directly to dashboard - all sections in one page)
    if (user.role === 'supervisor') {
      return <SupervisorDashboard />;
    }

    // Student Dashboard
    switch (studentPage) {
      case 'archive':
        return (
          <ProjectArchive 
            onBack={() => setStudentPage('hub')} 
            onNavigate={(page, searchTerm) => {
              console.log("🚀 [App.tsx] Navigation triggered:", { page, searchTerm });
              if (searchTerm) {
                console.log("💾 [App.tsx] Setting supervisor search:", searchTerm);
                setSupervisorSearch(searchTerm);
              }
              setStudentPage(page);
            }}
          />
        );
      case 'analysis':
        return <TextAnalysis onBack={() => setStudentPage('hub')} />;
      case 'supervisors':
        return (
          <SupervisorProfiles 
            onBack={() => {
              setSupervisorSearch("");
              setStudentPage('hub');
            }}
            onViewSupervisor={(supervisorId) => {
              setSelectedSupervisorId(supervisorId);
              setStudentPage('supervisor-profile');
            }}
            initialSearch={supervisorSearch}
          />
        );
      case 'supervisor-profile':
        if (!selectedSupervisorId) {
          setStudentPage('supervisors');
          return null;
        }
        return (
          <SupervisorFullProfile
            supervisorId={selectedSupervisorId}
            onBack={() => {
              setSelectedSupervisorId(null);
              setStudentPage('supervisors');
            }}
          />
        );
      case 'profile':
        return (
          <MyProfile 
            onBack={() => setStudentPage('hub')} 
            onViewMember={(memberId) => {
              setSelectedMemberId(memberId);
              setStudentPage('member-profile');
            }}
          />
        );
      case 'member-profile':
        const memberData = getSelectedMember();
        if (!memberData) {
          setStudentPage('profile');
          return null;
        }
        return (
          <MemberProfile 
            member={memberData}
            onBack={() => setStudentPage('profile')}
          />
        );
      default:
        return <SmartHub onNavigate={(page) => setStudentPage(page)} />;
    }
  }

  // Auth Pages (Login/SignUp)
  if (authPage === 'login') {
    return (
      <Login 
        onNavigateToSignUp={() => setAuthPage('signup')}
        onNavigateToHome={() => setAuthPage('home')}
      />
    );
  }

  if (authPage === 'signup') {
    return (
      <SignUp 
        onNavigateToLogin={() => setAuthPage('login')}
        onNavigateToHome={() => setAuthPage('home')}
      />
    );
  }

  if (authPage === 'admin-update') {
    return (
      <AdminUpdateSupervisor 
        onNavigateToHome={() => setAuthPage('home')}
      />
    );
  }
  
  // Database migration page (admin only - accessible via ?admin=db-migration)
  if (authPage === 'db-migration') {
    return <DatabaseMigration />;
  }

  // Default: Show Landing Page
  return (
    <div className="min-h-screen">
      <Header 
        onOpenAuthModal={() => setAuthPage('login')}
        isAuthModalOpen={false}
        onCloseAuthModal={() => {}}
      />
      <main>
        <Hero onOpenAuth={() => setAuthPage('login')} />
        <Features />
        <HowItWorks />
        <CTA onOpenAuth={() => setAuthPage('login')} />
      </main>
      <Footer />
    </div>
  );
  } catch (error) {
    console.error('❌ [AppContent] Runtime error:', error);
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-red-100 p-4">
        <div className="max-w-md w-full bg-white rounded-lg shadow-xl p-6">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Application Error</h1>
          <p className="text-gray-700 mb-4">
            {error instanceof Error ? error.message : 'An unknown error occurred'}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="w-full bg-red-600 text-white py-2 px-4 rounded hover:bg-red-700 transition"
          >
            Reload Page
          </button>
        </div>
      </div>
    );
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppContent />
        <Toaster position="top-right" />
      </AuthProvider>
    </ErrorBoundary>
  );
}