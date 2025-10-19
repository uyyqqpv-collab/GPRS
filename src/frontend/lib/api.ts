import { projectId, publicAnonKey } from '../../utils/supabase/info';

const API_BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-287cd10c`;

async function apiRequest(endpoint: string, options: RequestInit = {}) {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${publicAnonKey}`,
        ...options.headers,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      console.error(`API Error for ${endpoint}:`, data);
      throw new Error(data.error || `HTTP error! status: ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error(`Failed to fetch ${endpoint}:`, error);
    throw error;
  }
}

// Projects API
export async function getProjects() {
  try {
    const response = await fetch(
      `https://${projectId}.supabase.co/functions/v1/make-server-287cd10c/projects`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json'
        }
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Error response from server:', errorText);
      throw new Error(`Failed to fetch projects: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    console.log('Projects data received from API:', data);
    return data.data || data;
  } catch (error) {
    console.error('Error in getProjects:', error);
    throw error;
  }
}

export async function createProject(projectData: any) {
  const response = await apiRequest('/projects', {
    method: 'POST',
    body: JSON.stringify(projectData),
  });
  return response.data;
}

// Supervisors API
export async function getSupervisors() {
  try {
    const response = await fetch(
      `https://${projectId}.supabase.co/functions/v1/make-server-287cd10c/supervisors`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json'
        }
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Error response from server:', errorText);
      throw new Error(`Failed to fetch supervisors: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    console.log('Supervisors data received from API:', data);
    return data.data || data;
  } catch (error) {
    console.error('Error in getSupervisors:', error);
    throw error;
  }
}

export async function getSupervisorById(supervisorId: string) {
  try {
    console.log('🔍 [API] Fetching supervisor by ID:', supervisorId);
    
    // Try the specific endpoint first
    const response = await fetch(
      `https://${projectId}.supabase.co/functions/v1/make-server-287cd10c/supervisors/${supervisorId}`,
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
      console.log('✅ [API] Supervisor data received from specific endpoint:', data);
      return data.data || data;
    }

    // If endpoint not available, fallback to getting all supervisors and filtering
    if (response.status === 404 || response.status === 405) {
      console.log('🔄 [API] Using fallback method to find supervisor...');
    } else {
      console.warn('⚠️ [API] Specific endpoint failed, using fallback method...');
    }
    const allSupervisors = await getSupervisors();
    
    // Try to find supervisor by ID
    let supervisor = allSupervisors.find((s: any) => 
      s._id === supervisorId || 
      s._id?.toString() === supervisorId
    );
    
    // If not found by ID, try by email
    if (!supervisor && supervisorId.includes('@')) {
      supervisor = allSupervisors.find((s: any) => 
        s.email === supervisorId || 
        s.Email === supervisorId
      );
    }
    
    // If not found by ID or email, try by name
    if (!supervisor) {
      supervisor = allSupervisors.find((s: any) => 
        s.name === supervisorId || 
        s.Name === supervisorId ||
        s.name?.toLowerCase().includes(supervisorId.toLowerCase()) ||
        s.Name?.toLowerCase().includes(supervisorId.toLowerCase())
      );
    }
    
    if (supervisor) {
      console.log('✅ [API] Found supervisor using fallback method:', supervisor);
      return supervisor;
    }
    
    console.error('❌ [API] Supervisor not found with ID:', supervisorId);
    throw new Error(`Supervisor not found: ${supervisorId}`);
  } catch (error) {
    console.error('❌ [API] Error in getSupervisorById:', error);
    throw error;
  }
}

// Users API
export async function getUsers() {
  const response = await apiRequest('/users');
  return response.data;
}

export async function getUserById(userId: string) {
  const response = await apiRequest(`/users/${userId}`);
  return response.data;
}

export async function updateUser(userId: string, userData: any) {
  const response = await apiRequest(`/users/${userId}`, {
    method: 'PUT',
    body: JSON.stringify(userData),
  });
  return response.data;
}

// Import sample data to MongoDB
export async function importSampleData(projects: any[], supervisors: any[]) {
  const response = await apiRequest('/import-sample-data', {
    method: 'POST',
    body: JSON.stringify({ projects, supervisors }),
  });
  return response.data;
}
