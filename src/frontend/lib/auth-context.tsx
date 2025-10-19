import React, { createContext, useContext, useState, useEffect } from 'react';
import { projectId, publicAnonKey } from '../../utils/supabase/info';

interface GroupMember {
  id: string;
  name: string;
  email: string;
  isLeader: boolean;
  status?: 'pending' | 'accepted' | 'rejected'; // Status for team invitations
  invitedBy?: string; // Email of who invited this member
  invitedAt?: string; // Timestamp of invitation
}

interface TeamInvitation {
  id: string;
  teamName: string;
  invitedBy: string;
  invitedByName: string;
  invitedAt: string;
  status: 'pending' | 'accepted' | 'rejected';
  members: GroupMember[]; // Current team members
}

interface SavedIdea {
  id: string;
  title: string;
  date: string;
  status: string;
  score: number;
  keywords: string[];
}

interface User {
  _id: string;
  name: string;
  email: string;
  role: 'student' | 'supervisor';
  
  // Academic Specialization (Student & Supervisor)
  specialization?: string;
  
  // Skills and Technologies (Student)
  skills?: string[];
  frameworks?: string[];
  
  // Group Information (Student)
  groupName?: string;
  groupMembers?: GroupMember[];
  teamInvitations?: TeamInvitation[]; // Pending invitations
  
  // Saved Ideas from Analysis (Student)
  savedIdeas?: SavedIdea[];
  
  // Supervisor-specific fields
  office?: string;
  researchInterests?: string[];
  publications?: number;
  activeProjects?: number;
  
  hasProfile?: boolean;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string, role: 'student' | 'supervisor') => Promise<void>;
  signup: (email: string, password: string, name: string, role: 'student' | 'supervisor') => Promise<void>;
  logout: () => void;
  updateProfile: (data: Partial<User>) => Promise<void>;
  updateUser: (data: Partial<User>) => void;
  refreshUserData: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Helper function to sanitize user data with safe defaults
const sanitizeUserData = (userData: any): User => {
  if (!userData || typeof userData !== 'object') {
    throw new Error('Invalid user data provided to sanitizeUserData');
  }
  
  if (!userData._id || !userData.email || !userData.role) {
    throw new Error('Missing required user fields (_id, email, or role)');
  }
  
  return {
    ...userData,
    skills: Array.isArray(userData.skills) ? userData.skills : [],
    frameworks: Array.isArray(userData.frameworks) ? userData.frameworks : [],
    groupMembers: Array.isArray(userData.groupMembers) ? userData.groupMembers : [],
    teamInvitations: Array.isArray(userData.teamInvitations) ? userData.teamInvitations : [],
    savedIdeas: Array.isArray(userData.savedIdeas) ? userData.savedIdeas : [],
    researchInterests: Array.isArray(userData.researchInterests) ? userData.researchInterests : []
  };
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Check if user is already logged in (from localStorage)
    try {
      const savedUser = localStorage.getItem('gprs_user');
      if (savedUser) {
        try {
          const userData = JSON.parse(savedUser);
          const sanitizedUser = sanitizeUserData(userData);
          setUser(sanitizedUser);
          setIsAuthenticated(true);
          console.log('✅ [Auth] User loaded from localStorage:', userData.email);
        } catch (parseError) {
          console.error('❌ [Auth] Error parsing saved user:', parseError);
          localStorage.removeItem('gprs_user');
        }
      }
    } catch (error) {
      console.error('❌ [Auth] Unexpected error in useEffect:', error);
      // Don't crash the app, just log the error
    }
  }, []);

  const login = async (email: string, password: string, role: 'student' | 'supervisor') => {
    try {
      console.log('🔐 [Auth] Login attempt:', { email, role });

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-287cd10c/auth/login`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`
          },
          body: JSON.stringify({ email, password, role })
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Login failed');
      }

      const { user: userData } = await response.json();
      console.log('✅ [Auth] Login successful:', userData);

      const sanitizedUser = sanitizeUserData(userData);
      setUser(sanitizedUser);
      setIsAuthenticated(true);
      localStorage.setItem('gprs_user', JSON.stringify(sanitizedUser));
    } catch (error: any) {
      console.error('❌ [Auth] Login error:', error);
      throw error;
    }
  };

  const signup = async (email: string, password: string, name: string, role: 'student' | 'supervisor') => {
    try {
      console.log('📝 [Auth] Signup attempt:', { email, name, role });

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-287cd10c/auth/signup`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`
          },
          body: JSON.stringify({ email, password, name, role })
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Account creation failed');
      }

      const { user: userData } = await response.json();
      console.log('✅ [Auth] Signup successful:', userData);

      const sanitizedUser = sanitizeUserData(userData);
      setUser(sanitizedUser);
      setIsAuthenticated(true);
      localStorage.setItem('gprs_user', JSON.stringify(sanitizedUser));
    } catch (error: any) {
      console.error('❌ [Auth] Signup error:', error);
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('gprs_user');
  };

  const updateProfile = async (data: Partial<User>) => {
    try {
      if (!user) {
        console.error('❌ [Auth] Cannot update profile: No user logged in');
        throw new Error('You must be logged in to update your profile');
      }

      console.log('📝 [Auth] Updating profile for user:', { 
        userId: user._id, 
        email: user.email,
        role: user.role,
        dataKeys: Object.keys(data)
      });

      // Log detailed data being sent
      if (data.specialization) {
        console.log('🎓 [Auth] Updating specialization to:', data.specialization);
      }
      if (data.skills) {
        console.log('🔧 [Auth] Updating skills:', data.skills);
      }
      if (data.frameworks) {
        console.log('⚙️ [Auth] Updating frameworks:', data.frameworks);
      }

      const requestBody = { 
        userId: user._id, 
        ...data 
      };
      
      console.log('📤 [Auth] Full request body:', JSON.stringify(requestBody, null, 2));

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-287cd10c/auth/update-profile`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`
          },
          body: JSON.stringify(requestBody)
        }
      );

      const responseData = await response.json();
      console.log('📥 [Auth] Server response:', { 
        ok: response.ok, 
        status: response.status,
        success: responseData.success,
        message: responseData.message 
      });

      if (!response.ok) {
        console.error('❌ [Auth] Server returned error:', {
          status: response.status,
          message: responseData.message,
          fullResponse: responseData
        });
        throw new Error(responseData.message || 'Profile update failed');
      }

      const { user: updatedUser } = responseData;
      
      if (!updatedUser) {
        console.error('❌ [Auth] Server response missing user data');
        throw new Error('Invalid response from server');
      }
      
      console.log('✅ [Auth] Profile updated successfully');
      console.log('📊 [Auth] Updated user data:', {
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        specialization: updatedUser.specialization,
        hasProfile: updatedUser.hasProfile
      });

      const finalUser = { ...updatedUser, hasProfile: true };
      console.log('💾 [Auth] Saving updated user to state and localStorage');
      setUser(finalUser);
      localStorage.setItem('gprs_user', JSON.stringify(finalUser));
      
      console.log('✅ [Auth] Update profile completed successfully');
    } catch (error: any) {
      console.error('❌ [Auth] Update profile error:', {
        error: error?.message || error,
        stack: error?.stack,
        name: error?.name
      });
      throw error;
    }
  };

  // Quick local update without API call (for immediate UI updates)
  const updateUser = (data: Partial<User>) => {
    if (!user) return;
    const updatedUser = { ...user, ...data };
    setUser(updatedUser);
    localStorage.setItem('gprs_user', JSON.stringify(updatedUser));
  };

  // Refresh user data from server (for sync purposes)
  const refreshUserData = async () => {
    if (!user) return;
    
    try {
      console.log('🔄 [Auth] Refreshing user data from server');
      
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

      if (response.ok) {
        const responseData = await response.json();
        if (!responseData.success || !responseData.user) {
          console.warn('⚠️ [Auth] Invalid response from server');
          return;
        }
        const refreshedUser = responseData.user;
        
        if (refreshedUser) {
          console.log('✅ [Auth] User data refreshed successfully');
          setUser(refreshedUser);
          localStorage.setItem('gprs_user', JSON.stringify(refreshedUser));
        }
      }
    } catch (error: any) {
      // Check if this is a network error (backend not running)
      if (error instanceof TypeError && error.message === 'Failed to fetch') {
        // Silently fail - backend not deployed yet, which is fine
        // User will notice when trying to use features that require backend
      } else {
        console.error('❌ [Auth] Refresh user data error:', error);
      }
      // Silently fail to avoid disrupting the UI
    }
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, login, signup, logout, updateProfile, updateUser, refreshUserData }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
