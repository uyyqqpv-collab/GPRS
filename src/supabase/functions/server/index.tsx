import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";
import * as mongodb from "./mongodb.tsx";

const app = new Hono();

// Helper function to safely get error message
const getErrorMessage = (error: unknown): string => {
  if (error instanceof Error) return error.message;
  return String(error);
};

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-287cd10c/health", (c) => {
  return c.json({ status: "ok" });
});

// Get all projects
app.get("/make-server-287cd10c/projects", async (c) => {
  try {
    const projects = await mongodb.getProjects();
    return c.json({ success: true, data: projects });
  } catch (error) {
    console.error("Error in /projects endpoint:", error);
    return c.json({ success: false, error: getErrorMessage(error) }, 500);
  }
});

// Get all supervisors
app.get("/make-server-287cd10c/supervisors", async (c) => {
  try {
    const supervisors = await mongodb.getSupervisors();
    return c.json({ success: true, data: supervisors });
  } catch (error) {
    console.error("Error in /supervisors endpoint:", error);
    return c.json({ success: false, error: getErrorMessage(error) }, 500);
  }
});

// Get all users
app.get("/make-server-287cd10c/users", async (c) => {
  try {
    const users = await mongodb.getUsers();
    return c.json({ success: true, data: users });
  } catch (error) {
    console.error("Error in /users endpoint:", error);
    return c.json({ success: false, error: getErrorMessage(error) }, 500);
  }
});

// Get user by ID
app.get("/make-server-287cd10c/users/:id", async (c) => {
  try {
    const userId = c.req.param("id");
    const user = await mongodb.getUserById(userId);
    
    if (!user) {
      return c.json({ success: false, error: "User not found" }, 404);
    }
    
    return c.json({ success: true, data: user });
  } catch (error) {
    console.error("Error in /users/:id endpoint:", error);
    return c.json({ success: false, error: getErrorMessage(error) }, 500);
  }
});

// Create a new project
app.post("/make-server-287cd10c/projects", async (c) => {
  try {
    const projectData = await c.req.json();
    const result = await mongodb.createProject(projectData);
    return c.json({ success: true, data: result });
  } catch (error) {
    console.error("Error in POST /projects endpoint:", error);
    return c.json({ success: false, error: getErrorMessage(error) }, 500);
  }
});

// Update user
app.put("/make-server-287cd10c/users/:id", async (c) => {
  try {
    const userId = c.req.param("id");
    const userData = await c.req.json();
    
    const result = await mongodb.updateUser(userId, userData);
    return c.json({ success: true, data: result });
  } catch (error) {
    console.error("Error in PUT /users/:id endpoint:", error);
    return c.json({ success: false, error: getErrorMessage(error) }, 500);
  }
});

// ============== DATA IMPORT ENDPOINTS ==============

// Import sample data
app.post("/make-server-287cd10c/import-sample-data", async (c) => {
  try {
    const { projects, supervisors } = await c.req.json();
    
    if (!projects || !Array.isArray(projects) || !supervisors || !Array.isArray(supervisors)) {
      return c.json({ 
        success: false, 
        error: "Invalid data format. Expected { projects: [], supervisors: [] }" 
      }, 400);
    }
    
    const result = await mongodb.importSampleData(projects, supervisors);
    return c.json({ success: true, data: result });
  } catch (error) {
    console.error("Error in POST /import-sample-data endpoint:", error);
    return c.json({ success: false, error: getErrorMessage(error) }, 500);
  }
});

// ============== Authentication Endpoints ==============

// Login endpoint
app.post("/make-server-287cd10c/auth/login", async (c) => {
  try {
    const { email, password, role } = await c.req.json();
    console.log('🔐 [Server] Login request:', { email, role });

    if (!email || !password || !role) {
      return c.json({ 
        success: false, 
        message: "Email, password, and user type are required" 
      }, 400);
    }

    const user = await mongodb.getUserByEmail(email);
    
    if (!user) {
      console.log('❌ [Server] User not found:', email);
      return c.json({ 
        success: false, 
        message: "Incorrect email or password" 
      }, 401);
    }

    if (user.password !== password) {
      console.log('❌ [Server] Incorrect password');
      return c.json({ 
        success: false, 
        message: "Incorrect email or password" 
      }, 401);
    }

    if (user.role !== role) {
      console.log('❌ [Server] Role mismatch:', { expected: role, actual: user.role });
      return c.json({ 
        success: false, 
        message: `This account is registered as ${user.role === 'student' ? 'Student' : 'Supervisor'}` 
      }, 401);
    }

    console.log('✅ [Server] Login successful:', user._id);

    const { password: _, ...userWithoutPassword } = user;
    
    return c.json({ 
      success: true, 
      user: userWithoutPassword 
    });
  } catch (error) {
    console.error("❌ [Server] Error in /auth/login endpoint:", error);
    return c.json({ success: false, message: getErrorMessage(error) }, 500);
  }
});

// Signup endpoint
app.post("/make-server-287cd10c/auth/signup", async (c) => {
  try {
    const { email, password, name, role } = await c.req.json();
    console.log('📝 [Server] Signup request:', { email, name, role });

    if (!email || !password || !name || !role) {
      return c.json({ 
        success: false, 
        message: "All fields are required" 
      }, 400);
    }

    const existingUser = await mongodb.getUserByEmail(email);
    
    if (existingUser) {
      console.log('❌ [Server] User already exists:', email);
      return c.json({ 
        success: false, 
        message: "Email is already in use" 
      }, 409);
    }

    const newUser = {
      name,
      email,
      password,
      role,
      hasProfile: role === 'supervisor' ? true : false,
      createdAt: new Date().toISOString(),
      ...(role === 'supervisor' && {
        department: '',
        office: '',
        researchInterests: [],
        publications: 0,
        activeProjects: 0
      })
    };

    const createdUser = await mongodb.createUser(newUser);
    console.log('✅ [Server] User created:', createdUser._id);

    const { password: _, ...userWithoutPassword } = createdUser;
    
    return c.json({ 
      success: true, 
      user: userWithoutPassword 
    });
  } catch (error) {
    console.error("❌ [Server] Error in /auth/signup endpoint:", error);
    return c.json({ success: false, message: getErrorMessage(error) }, 500);
  }
});

// Update profile endpoint
app.post("/make-server-287cd10c/auth/update-profile", async (c) => {
  try {
    const { userId, ...profileData } = await c.req.json();
    console.log('📝 [Server] Update profile request:', userId);

    if (!userId) {
      return c.json({ 
        success: false, 
        message: "User ID is required" 
      }, 400);
    }

    const updatedUser = await mongodb.updateUser(userId, {
      ...profileData,
      hasProfile: true
    });

    if (!updatedUser) {
      return c.json({ 
        success: false, 
        message: "User not found" 
      }, 404);
    }

    console.log('✅ [Server] Profile updated:', updatedUser._id);

    // Sync team if user is part of one
    const groupMembers = updatedUser.groupMembers;
    const groupName = updatedUser.groupName;
    
    if (groupMembers && Array.isArray(groupMembers) && groupMembers.length > 0) {
      try {
        await mongodb.syncTeamToAllMembers(groupName, groupMembers);
      } catch (syncError) {
        console.error('❌ [Server] Error during team sync:', syncError);
      }
    }

    const { password: _, ...userWithoutPassword } = updatedUser;
    
    return c.json({ 
      success: true, 
      user: userWithoutPassword 
    });
  } catch (error) {
    console.error("❌ [Server] Error in /auth/update-profile endpoint:", error);
    return c.json({ success: false, message: getErrorMessage(error) }, 500);
  }
});

// Get user data
app.post("/make-server-287cd10c/auth/get-user", async (c) => {
  try {
    const { userId } = await c.req.json();

    if (!userId) {
      return c.json({ success: false, message: "User ID is required" }, 400);
    }

    const user = await mongodb.getUserById(userId);
    
    if (!user) {
      return c.json({ success: false, message: "User not found" }, 404);
    }

    const { password: _, ...userWithoutPassword } = user;
    
    return c.json({ 
      success: true, 
      user: userWithoutPassword 
    });
  } catch (error) {
    console.error("❌ [Server] Error in /auth/get-user endpoint:", error);
    return c.json({ success: false, message: getErrorMessage(error) }, 500);
  }
});

// Get supervisor profile
app.get("/make-server-287cd10c/supervisor/profile", async (c) => {
  try {
    const email = c.req.query('email');

    if (!email) {
      return c.json({ success: false, message: "Email is required" }, 400);
    }

    const supervisor = await mongodb.getUserByEmail(email);
    
    if (!supervisor || supervisor.role !== 'supervisor') {
      return c.json({ success: false, message: "Supervisor not found" }, 404);
    }

    const { password: _, ...supervisorWithoutPassword } = supervisor;
    
    return c.json({ 
      success: true, 
      supervisor: supervisorWithoutPassword 
    });
  } catch (error) {
    console.error("❌ [Server] Error getting supervisor profile:", error);
    return c.json({ success: false, message: getErrorMessage(error) }, 500);
  }
});

// Update supervisor profile
app.put("/make-server-287cd10c/supervisor/profile", async (c) => {
  try {
    const { email, ...profileData } = await c.req.json();

    if (!email) {
      return c.json({ success: false, message: "Email is required" }, 400);
    }

    const supervisor = await mongodb.getUserByEmail(email);
    
    if (!supervisor || supervisor.role !== 'supervisor') {
      return c.json({ success: false, message: "Supervisor not found" }, 404);
    }

    const updatedSupervisor = await mongodb.updateUser(supervisor._id.toString(), {
      ...profileData,
      hasProfile: true
    });

    const { password: _, ...supervisorWithoutPassword } = updatedSupervisor;
    
    return c.json({ 
      success: true, 
      supervisor: supervisorWithoutPassword 
    });
  } catch (error) {
    console.error("❌ [Server] Error updating supervisor profile:", error);
    return c.json({ success: false, message: getErrorMessage(error) }, 500);
  }
});

// Get supervisor project ideas
app.get("/make-server-287cd10c/supervisor/ideas", async (c) => {
  try {
    const email = c.req.query('email');

    if (!email) {
      return c.json({ success: false, message: "Email is required" }, 400);
    }

    const ideas = await kv.getByPrefix(`ideas:${email}:`);
    
    return c.json({ 
      success: true, 
      ideas: ideas || []
    });
  } catch (error) {
    console.error("❌ [Server] Error getting supervisor ideas:", error);
    return c.json({ success: false, message: getErrorMessage(error) }, 500);
  }
});

// Add supervisor project idea
app.post("/make-server-287cd10c/supervisor/ideas", async (c) => {
  try {
    const ideaData = await c.req.json();

    if (!ideaData.supervisorEmail || !ideaData.title || !ideaData.description) {
      return c.json({ 
        success: false, 
        message: "Required fields missing" 
      }, 400);
    }

    const ideaId = `ideas:${ideaData.supervisorEmail}:${Date.now()}`;
    
    const newIdea = {
      ...ideaData,
      _id: ideaId,
      createdAt: new Date().toISOString()
    };

    await kv.set(ideaId, newIdea);
    
    return c.json({ 
      success: true, 
      idea: newIdea 
    });
  } catch (error) {
    console.error("❌ [Server] Error adding project idea:", error);
    return c.json({ success: false, message: getErrorMessage(error) }, 500);
  }
});

// Manage supervisor project ideas (Update/Delete)
app.post("/make-server-287cd10c/supervisor/ideas/manage", async (c) => {
  try {
    const { action, ideaId, ideaData } = await c.req.json();

    if (!action) {
      return c.json({ 
        success: false, 
        message: "Action is required" 
      }, 400);
    }

    if (action === 'update') {
      if (!ideaId || !ideaData?.title || !ideaData?.description) {
        return c.json({ 
          success: false, 
          message: "Idea ID, title and description are required" 
        }, 400);
      }

      const existingIdea = await kv.get(ideaId);
      
      if (!existingIdea) {
        return c.json({ 
          success: false, 
          message: "Idea not found" 
        }, 404);
      }

      const updatedIdea = {
        ...existingIdea,
        ...ideaData,
        _id: ideaId,
        updatedAt: new Date().toISOString()
      };

      await kv.set(ideaId, updatedIdea);
      
      return c.json({ 
        success: true, 
        message: "Idea updated successfully",
        idea: updatedIdea 
      });

    } else if (action === 'delete') {
      if (!ideaId) {
        return c.json({ 
          success: false, 
          message: "Idea ID is required" 
        }, 400);
      }

      await kv.del(ideaId);
      
      return c.json({ 
        success: true, 
        message: "Idea deleted successfully" 
      });

    } else {
      return c.json({ 
        success: false, 
        message: `Invalid action '${action}'` 
      }, 400);
    }
  } catch (error) {
    console.error("❌ [Server] Error managing project idea:", error);
    return c.json({ success: false, message: getErrorMessage(error) }, 500);
  }
});

// Get all students
app.get("/make-server-287cd10c/students", async (c) => {
  try {
    const allUsers = await mongodb.getAllUsers();
    const students = allUsers.filter(user => user.role === 'student');

    const studentsWithoutPasswords = students.map(({ password, ...student }) => student);
    
    return c.json({ 
      success: true, 
      students: studentsWithoutPasswords 
    });
  } catch (error) {
    console.error("❌ [Server] Error getting students:", error);
    return c.json({ success: false, message: getErrorMessage(error) }, 500);
  }
});

// ============== Supervisor Collection Endpoints ==============

// Get supervisor from Supervisor collection
app.get("/make-server-287cd10c/supervisor/mongodb-profile", async (c) => {
  try {
    const email = c.req.query('email');

    if (!email) {
      return c.json({ success: false, message: "Email is required" }, 400);
    }

    const supervisor = await mongodb.getSupervisorFromCollection(email);
    
    if (!supervisor) {
      return c.json({ 
        success: false, 
        message: "Supervisor not found" 
      }, 404);
    }
    
    return c.json({ 
      success: true, 
      supervisor: supervisor 
    });
  } catch (error) {
    console.error("❌ [Server] Error getting supervisor:", error);
    return c.json({ success: false, message: getErrorMessage(error) }, 500);
  }
});

// Update supervisor in Supervisor collection
app.put("/make-server-287cd10c/supervisor/mongodb-profile", async (c) => {
  try {
    const { email, ...profileData } = await c.req.json();

    if (!email) {
      return c.json({ success: false, message: "Email is required" }, 400);
    }

    const updatedSupervisor = await mongodb.updateSupervisorInCollection(email, profileData);
    
    return c.json({ 
      success: true, 
      supervisor: updatedSupervisor 
    });
  } catch (error) {
    console.error("❌ [Server] Error updating supervisor:", error);
    return c.json({ success: false, message: getErrorMessage(error) }, 500);
  }
});

// ============== Team Management Endpoints ==============

// Sync team data
app.post("/make-server-287cd10c/team/sync", async (c) => {
  try {
    const { groupName, groupMembers } = await c.req.json();

    if (!groupMembers || !Array.isArray(groupMembers)) {
      return c.json({ 
        success: false, 
        message: "Group members array is required" 
      }, 400);
    }

    // Check maximum team size (5 members)
    if (groupMembers.length > 5) {
      return c.json({ 
        success: false, 
        message: "⚠️ Maximum team size is 5 members. Cannot sync team with more than 5 members." 
      }, 400);
    }

    // Check for conflicts
    const allUsers = await mongodb.getAllUsers();
    const conflictingMembers: any[] = [];
    
    for (const member of groupMembers) {
      const existingUser = allUsers.find(u => u.email === member.email);
      if (existingUser?.groupMembers?.length > 0) {
        const isInDifferentTeam = !existingUser.groupMembers.some((em: any) => 
          groupMembers.some((gm: any) => gm.email === em.email)
        );
        
        if (isInDifferentTeam) {
          conflictingMembers.push({
            email: member.email,
            name: member.name,
            currentTeam: existingUser.groupName || 'Unknown Team'
          });
        }
      }
    }

    if (conflictingMembers.length > 0) {
      return c.json({ 
        success: false, 
        message: `Cannot add members: ${conflictingMembers.map(m => `${m.name} is already in team "${m.currentTeam}"`).join(', ')}`,
        conflictingMembers
      }, 400);
    }

    const results = await mongodb.syncTeamToAllMembers(groupName || '', groupMembers);
    
    return c.json({ 
      success: true, 
      message: `Team synced successfully`,
      results 
    });
  } catch (error) {
    console.error("❌ [Team Sync] Error:", error);
    return c.json({ success: false, message: getErrorMessage(error) }, 500);
  }
});

// Remove member from team
app.post("/make-server-287cd10c/team/remove-member", async (c) => {
  try {
    const { memberEmailToRemove, groupMembers, groupName } = await c.req.json();

    if (!memberEmailToRemove) {
      return c.json({ 
        success: false, 
        message: "Member email is required" 
      }, 400);
    }

    const updatedMembers = groupMembers.filter((m: any) => m.email !== memberEmailToRemove);

    const result = await mongodb.removeMemberAndSync(
      memberEmailToRemove,
      updatedMembers,
      groupName || ''
    );
    
    return c.json({ 
      success: true, 
      message: 'Member removed successfully',
      results: result.syncResults
    });
  } catch (error) {
    console.error("❌ [Team Remove] Error:", error);
    return c.json({ success: false, message: getErrorMessage(error) }, 500);
  }
});

// Update team leader
app.post("/make-server-287cd10c/team/update-leader", async (c) => {
  try {
    const { newLeaderId, groupMembers, groupName } = await c.req.json();

    if (!newLeaderId || !groupMembers) {
      return c.json({ 
        success: false, 
        message: "New leader ID and group members are required" 
      }, 400);
    }

    const result = await mongodb.updateLeaderAndSync(
      newLeaderId,
      groupMembers,
      groupName || ''
    );
    
    return c.json({ 
      success: true, 
      message: 'Team leader updated successfully',
      results: result.syncResults
    });
  } catch (error) {
    console.error("❌ [Team Leader] Error:", error);
    return c.json({ success: false, message: getErrorMessage(error) }, 500);
  }
});

// Send team invitation
app.post("/make-server-287cd10c/team/send-invitation", async (c) => {
  try {
    const { recipientEmail, invitedBy, invitedByName, teamName, members } = await c.req.json();

    if (!recipientEmail || !invitedBy || !teamName) {
      return c.json({ 
        success: false, 
        message: "Missing required fields" 
      }, 400);
    }

    const invitation = {
      id: `inv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      teamName: teamName,
      invitedBy: invitedBy,
      invitedByName: invitedByName || 'Team member',
      invitedAt: new Date().toISOString(),
      status: 'pending',
      members: members || []
    };

    await mongodb.sendTeamInvitation(recipientEmail, invitation);
    
    return c.json({ 
      success: true, 
      message: `Invitation sent`,
      invitationId: invitation.id
    });
  } catch (error) {
    console.error("❌ [Team Invite] Error:", error);
    return c.json({ success: false, message: getErrorMessage(error) }, 500);
  }
});

// Accept team invitation
app.post("/make-server-287cd10c/team/accept-invitation", async (c) => {
  try {
    const { userId, userEmail, invitationId, teamName, members } = await c.req.json();

    if (!userId || !userEmail || !invitationId) {
      return c.json({ 
        success: false, 
        message: "Missing required fields" 
      }, 400);
    }

    const updatedMembers = members.map((m: any) => ({
      ...m,
      status: m.email === userEmail ? 'accepted' : m.status,
      isLeader: m.email === userEmail && members.filter((mem: any) => mem.status === 'accepted').length === 0 
        ? true
        : m.isLeader || false
    }));

    const acceptedMembers = updatedMembers.filter((m: any) => m.status === 'accepted');

    // Check maximum team size (5 members)
    if (acceptedMembers.length > 5) {
      return c.json({ 
        success: false, 
        message: "⚠️ Cannot accept invitation: Maximum team size is 5 members." 
      }, 400);
    }

    const syncResults = await mongodb.syncTeamToAllMembers(teamName, acceptedMembers);
    await mongodb.removeInvitation(userEmail, invitationId);
    
    return c.json({ 
      success: true, 
      message: 'Invitation accepted successfully',
      results: syncResults
    });
  } catch (error) {
    console.error("❌ [Team Accept] Error:", error);
    return c.json({ success: false, message: getErrorMessage(error) }, 500);
  }
});

// Reject team invitation
app.post("/make-server-287cd10c/team/reject-invitation", async (c) => {
  try {
    const { userId, userEmail, invitationId, teamName, members } = await c.req.json();

    if (!userId || !userEmail || !invitationId) {
      return c.json({ 
        success: false, 
        message: "Missing required fields" 
      }, 400);
    }

    const updatedMembers = members.filter((m: any) => m.email !== userEmail);

    if (updatedMembers.length > 0) {
      await mongodb.syncTeamToAllMembers(teamName, updatedMembers);
    }

    await mongodb.removeInvitation(userEmail, invitationId);
    
    return c.json({ 
      success: true, 
      message: 'Invitation rejected successfully'
    });
  } catch (error) {
    console.error("❌ [Team Reject] Error:", error);
    return c.json({ success: false, message: getErrorMessage(error) }, 500);
  }
});

// ============== AI IDEA ANALYSIS ENDPOINTS ==============

// Helper: Generate embedding using Gemini
async function generateEmbedding(text: string): Promise<number[] | null> {
  if (!text || text.trim().length === 0) {
    console.warn("⚠️ Empty text for embedding");
    return null;
  }
  
  const apiKey = Deno.env.get("GEMINI_API_KEY");
  
  if (!apiKey) {
    console.error("❌ GEMINI_API_KEY not found in environment variables");
    return null;
  }
  
  try {
    console.log("🔄 Generating embedding with Gemini...");
    
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/text-embedding-004:embedContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "models/text-embedding-004",
          content: { parts: [{ text }] }
        })
      }
    );
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`❌ Gemini API error (${response.status}):`, errorText);
      throw new Error(`Gemini API error: ${response.status} - ${errorText}`);
    }
    
    const data = await response.json();
    
    if (!data.embedding || !data.embedding.values) {
      console.error("❌ Invalid embedding response:", data);
      return null;
    }
    
    console.log(`✅ Embedding generated: ${data.embedding.values.length} dimensions`);
    return data.embedding.values;
  } catch (error) {
    console.error("❌ Error generating embedding:", error);
    console.error("Error details:", error instanceof Error ? error.message : String(error));
    return null;
  }
}

// Helper: Search Qdrant for similar projects
async function searchSimilarProjects(embedding: number[], limit: number = 3) {
  try {
    const response = await fetch(
      `${Deno.env.get("QDRANT_URL")}/collections/projects2/points/query`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "api-key": Deno.env.get("QDRANT_API_KEY") || ""
        },
        body: JSON.stringify({
          query: embedding,
          limit: limit,
          with_payload: true
        })
      }
    );
    
    if (!response.ok) {
      console.error("Qdrant response:", await response.text());
      return [];
    }
    
    const data = await response.json();
    return data.result.points.map((match: any) => ({
      id: match.id,
      score: match.score,
      project_title: match.payload?.title || match.payload?.projrct_title,
      year: match.payload?.year,
      abstract: match.payload?.abstract?.substring(0, 300)
    }));
  } catch (error) {
    console.error("❌ Qdrant error in similar projects:", error);
    return [];
  }
}

// Helper: Search Qdrant for supervisors
async function searchSupervisors(
  embedding: number[], 
  department: string | null,
  sameDeptLimit: number = 3,
  otherDeptLimit: number = 2
) {
  const sameDeptSup = [];
  const otherDeptSup = [];
  
  try {
    if (department) {
      // Search same department
      const sameDeptResponse = await fetch(
        `${Deno.env.get("QDRANT_URL")}/collections/supervisors2/points/query`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "api-key": Deno.env.get("QDRANT_API_KEY") || ""
          },
          body: JSON.stringify({
            query: embedding,
            filter: {
              must: [{ key: "Department", match: { value: department } }]
            },
            limit: sameDeptLimit,
            with_payload: true
          })
        }
      );
      
      if (sameDeptResponse.ok) {
        const data = await sameDeptResponse.json();
        sameDeptSup.push(...data.result.points.map((match: any) => ({
          id: match.id,
          score: match.score,
          Name: match.payload?.Name,
          Department: match.payload?.Department,
          Research_interests: match.payload?.Research_interests || []
        })));
      }
      
      // Search other departments
      const otherDeptResponse = await fetch(
        `${Deno.env.get("QDRANT_URL")}/collections/supervisors2/points/query`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "api-key": Deno.env.get("QDRANT_API_KEY") || ""
          },
          body: JSON.stringify({
            query: embedding,
            filter: {
              must_not: [{ key: "Department", match: { value: department } }]
            },
            limit: otherDeptLimit,
            with_payload: true
          })
        }
      );
      
      if (otherDeptResponse.ok) {
        const data = await otherDeptResponse.json();
        otherDeptSup.push(...data.result.points.map((match: any) => ({
          id: match.id,
          score: match.score,
          Name: match.payload?.Name,
          Department: match.payload?.Department,
          Research_interests: match.payload?.Research_interests || []
        })));
      }
    }
  } catch (error) {
    console.error("❌ Error searching supervisors:", error);
  }
  
  return [...sameDeptSup, ...otherDeptSup];
}

// Helper: Analyze idea using Gemini
async function analyzeIdeaWithGemini(
  studentName: string,
  studentDepartment: string,
  studentSkills: string[],
  projectSummary: string,
  similarProjects: any[],
  suggestedSupervisors: any[]
) {
  const projectsText = similarProjects.length > 0
    ? similarProjects.map(proj => 
        `- ${proj.project_title} (${proj.year}): ${proj.abstract} (تشابه: ${proj.score.toFixed(2)})`
      ).join("\n")
    : "لا توجد مشاريع مشابهة.";
  
  const supervisorsText = suggestedSupervisors.length > 0
    ? suggestedSupervisors.map(sup => 
        `- ${sup.Name} (${sup.Department}): ${sup.Research_interests.join(', ')} (تشابه: ${sup.score.toFixed(2)})`
      ).join("\n")
    : "لا يوجد مشرفين مقترحين.";
  
  const analysisPrompt = `
الدور: مساعد ذكي لتحليل أفكار مشاريع التخرج وكتابة تقرير أكاديمي منسق باللغة العربية.

📥 **المدخلات:**
- اسم الطالب: ${studentName}
- التخصص: ${studentDepartment}
- مهارات الطالب: ${studentSkills.length > 0 ? studentSkills.join(', ') : 'غير متوفر'}
- ملخص فكرة المشروع:
${projectSummary}

📚 **المشاريع المشابهة (Top 3):**
${projectsText}

🎓 **المشرفون المقترحون (Top 5):**
${supervisorsText}

📌 **تعليمات التحليل:**
استخدم البيانات أعلاه فقط. لا تضف أي معلومات غير موجودة.
حلل الفكرة مقارنة بالمشاريع والمشرفين المقترحين وارجع النتيجة بتنسيق JSON صالح فقط.

📋 **أعد النتيجة وفق هذا الهيكل:**

{
  "project_title": "اسم مقترح للمشروع (5-10 كلمات)",
  "summary": "ملخص قصير للفكرة",
  "domain": "المجال الأكاديمي للفكرة",
  "scope": "النطاق العام للفكرة",
  "required_skills": ["مهارة 1", "مهارة 2", "مهارة 3"],
  "skills_comparison": {
    "student_skills": ${JSON.stringify(studentSkills)},
    "matching_skills": ["المهارات المشتركة"],
    "missing_skills": ["المهارات الناقصة"],
    "compatibility_level": "عالية/متوسطة/منخفضة"
  },
  "swot_analysis": {
    "strengths": ["نقاط القوة"],
    "weaknesses": ["نقاط الضعف"],
    "opportunities": ["الفرص"],
    "threats": ["التهديدات"]
  },
  "implementation_plan": ["الخطوة 1", "الخطوة 2", "الخطوة 3", "الخطوة 4", "الخطوة 5"],
  "recommended_technologies": ["تقنية 1", "تقنية 2", "تقنية 3"],
  "recommended_supervisors": [
    {
      "name": "اسم المشرف",
      "department": "القسم",
      "reason": "سبب الترشيح",
      "relation": "ضمن التخصص/خارج التخصص"
    }
  ],
  "similar_projects_analysis": [
    {
      "project_title": "اسم المشروع",
      "similarity_reason": "سبب التشابه",
      "summary": "ملخص قصير"
    }
  ],
  "target_audience": "الجمهور المستهدف",
  "final_summary": "ملخص نهائي"
}
`;

  try {
    const geminiApiKey = Deno.env.get("GEMINI_API_KEY");
    
    if (!geminiApiKey) {
      console.error("❌ GEMINI_API_KEY not found in environment");
      throw new Error("Gemini API key not configured");
    }
    
    console.log("🤖 Calling Gemini API...");
    
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent?key=${geminiApiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: analysisPrompt }] }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 4096,
            responseMimeType: "application/json"
          }
        })
      }
    );
    
    console.log("📥 Gemini response status:", response.status);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error("❌ Gemini API error:", errorText);
      throw new Error(`Gemini API error: ${response.statusText} - ${errorText}`);
    }
    
    const data = await response.json();
    console.log("📥 Gemini raw response:", JSON.stringify(data).substring(0, 500));
    
    const geminiOutput = data.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!geminiOutput) {
      console.error("❌ No text in Gemini response:", data);
      throw new Error("Gemini returned empty response");
    }
    
    console.log("📝 Gemini text output:", geminiOutput.substring(0, 500));
    
    try {
      // Clean up markdown code blocks if present
      let cleanJson = geminiOutput.trim();
      if (cleanJson.startsWith("```json")) {
        cleanJson = cleanJson.replace(/```json\n?/g, "").replace(/```\n?$/g, "");
      } else if (cleanJson.startsWith("```")) {
        cleanJson = cleanJson.replace(/```\n?/g, "");
      }
      
      const parsed = JSON.parse(cleanJson.trim());
      console.log("✅ Successfully parsed Gemini JSON");
      return parsed;
    } catch (parseError) {
      console.error("❌ Failed to parse Gemini JSON:", parseError);
      console.error("❌ Raw output:", geminiOutput);
      return {
        project_title: "تحليل الفكرة",
        summary: geminiOutput.substring(0, 500),
        domain: "غير محدد",
        scope: "عام",
        required_skills: [],
        skills_comparison: {
          student_skills: studentSkills,
          matching_skills: [],
          missing_skills: [],
          compatibility_level: "غير محدد"
        },
        swot_analysis: {
          strengths: [],
          weaknesses: [],
          opportunities: [],
          threats: []
        },
        implementation_plan: [],
        recommended_technologies: [],
        recommended_supervisors: suggestedSupervisors.map(s => ({
          name: s.Name,
          department: s.Department,
          reason: "مقترح من النظام",
          relation: s.Department === studentDepartment ? "ضمن التخصص" : "خارج التخصص"
        })).slice(0, 3),
        similar_projects_analysis: similarProjects.map(p => ({
          project_title: p.project_title,
          similarity_reason: `تشابه: ${p.score.toFixed(2)}`,
          summary: p.abstract.substring(0, 200)
        })).slice(0, 3),
        target_audience: "غير محدد",
        final_summary: geminiOutput.substring(0, 500)
      };
    }
  } catch (error) {
    console.error("❌ Gemini API error:", error);
    // Return a fallback analysis structure
    return {
      project_title: "تحليل الفكرة",
      summary: projectSummary.substring(0, 200),
      domain: studentDepartment || "غير محدد",
      scope: "عام",
      required_skills: ["تحليل", "تصميم", "تطوير"],
      skills_comparison: {
        student_skills: studentSkills,
        matching_skills: studentSkills.slice(0, 2),
        missing_skills: ["مهارات إضافية مطلوبة"],
        compatibility_level: "متوسطة"
      },
      swot_analysis: {
        strengths: ["فكرة واضحة", "مجال مهم"],
        weaknesses: ["تحتاج لمزيد من التفاصيل"],
        opportunities: ["تطبيق عملي"],
        threats: ["التعقيد التقني"]
      },
      implementation_plan: [
        "تحليل المتطلبات",
        "تصميم النظام",
        "التطوير",
        "الاختبار",
        "النشر"
      ],
      recommended_technologies: ["قواعد البيانات", "واجهات المستخدم", "API"],
      recommended_supervisors: suggestedSupervisors.map(s => ({
        name: s.Name,
        department: s.Department,
        reason: "خبرة في المجال",
        relation: s.Department === studentDepartment ? "ضمن التخصص" : "خارج التخصص"
      })).slice(0, 3),
      similar_projects_analysis: similarProjects.map(p => ({
        project_title: p.project_title,
        similarity_reason: `مشابه في المجال (${(p.score * 100).toFixed(0)}%)`,
        summary: p.abstract.substring(0, 150)
      })).slice(0, 3),
      target_audience: "طلاب ومستخدمو النظام",
      final_summary: `تحليل الفكرة: ${projectSummary.substring(0, 300)}... (ملاحظة: حدث خطأ في تحليل AI الكامل: ${getErrorMessage(error)})`
    };
  }
}

// Main endpoint: Save idea analysis
app.post("/make-server-287cd10c/save-idea-analysis", async (c) => {
  try {
    console.log("🔍 Starting save_idea_analysis");
    
    // Log raw request body for debugging
    const rawBody = await c.req.text();
    console.log("📥 Raw request body:", rawBody.substring(0, 200));
    
    let data;
    try {
      data = JSON.parse(rawBody);
    } catch (parseError) {
      console.error("❌ Failed to parse request JSON:", parseError);
      return c.json({ 
        status: 'error', 
        message: 'Invalid JSON in request body' 
      }, 400);
    }

    const email = data.email?.trim().toLowerCase();
    const projectSummary = data.projectSummary?.trim();
    
    console.log(`📧 Email: ${email}`);
    console.log(`📝 Project summary length: ${projectSummary?.length || 0}`);

    // Validation
    if (!email || !projectSummary) {
      return c.json({ 
        status: 'error', 
        message: 'Email and project summary required' 
      }, 400);
    }

    if (projectSummary.split(' ').length < 20) {
      return c.json({ 
        status: 'error', 
        message: 'Project summary must be at least 20 words' 
      }, 400);
    }

    // Get student data
    const student = await mongodb.getUserByEmail(email);
    
    if (!student) {
      return c.json({ 
        status: 'error', 
        message: 'Student not found' 
      }, 404);
    }

    const studentName = student.name || "غير معروف";
    const studentSkills = student.skills || [];
    const studentDepartment = student.department || null;
    
    console.log(`👤 Student: ${studentName}, 🎓 Department: ${studentDepartment}`);

    // Generate embedding
    const studentEmbedding = await generateEmbedding(projectSummary);
    
    if (!studentEmbedding) {
      const geminiKey = Deno.env.get("GEMINI_API_KEY");
      const errorDetails = !geminiKey 
        ? "GEMINI_API_KEY is not configured. Please add it to Supabase secrets."
        : "Failed to generate embedding. Please check Gemini API key validity and quota.";
      
      console.error(`❌ Embedding generation failed: ${errorDetails}`);
      
      return c.json({ 
        status: 'error', 
        message: 'Failed to generate text embedding for analysis. ' + errorDetails
      }, 500);
    }

    console.log(`✅ Embedding generated: ${studentEmbedding.length} dimensions`);

    // Search similar projects
    const similarProjects = await searchSimilarProjects(studentEmbedding, 3);
    console.log(`📚 Found ${similarProjects.length} similar projects`);

    // Search supervisors
    const suggestedSupervisors = await searchSupervisors(
      studentEmbedding,
      studentDepartment,
      3,
      2
    );
    console.log(`👨‍🏫 Found ${suggestedSupervisors.length} suggested supervisors`);

    // Analyze with Gemini
    const aiOutput = await analyzeIdeaWithGemini(
      studentName,
      studentDepartment || "غير محدد",
      studentSkills,
      projectSummary,
      similarProjects,
      suggestedSupervisors
    );

    // Build idea document
    const newIdea = {
      ideaID: `idea_${Date.now()}`,
      submission_date: new Date().toISOString(),
      project_summary: projectSummary,
      openai_analysis: [aiOutput],
      similar_projects: similarProjects,
      suggested_supervisors: suggestedSupervisors
    };

    // Save to MongoDB
    await mongodb.saveStudentIdea(email, newIdea);

    console.log("✅ Idea analysis saved successfully");

    return c.json({ 
      status: 'success', 
      analysis_results: newIdea 
    });

  } catch (error) {
    console.error("❌ Error in save_idea_analysis:", error);
    return c.json({ 
      status: 'error', 
      message: getErrorMessage(error) 
    }, 500);
  }
});

// Get student ideas
app.get("/make-server-287cd10c/student-ideas", async (c) => {
  try {
    const email = c.req.query('email');
    
    if (!email) {
      return c.json({ status: 'error', message: 'Email is required' }, 400);
    }

    const ideas = await mongodb.getStudentIdeas(email);
    
    return c.json({ 
      status: 'success', 
      ideas: ideas || [] 
    });
  } catch (error) {
    console.error("❌ Error getting student ideas:", error);
    return c.json({ 
      status: 'error', 
      message: getErrorMessage(error) 
    }, 500);
  }
});

// Get specific idea by ID
app.get("/make-server-287cd10c/student-ideas/:ideaId", async (c) => {
  try {
    const email = c.req.query('email');
    const ideaId = c.req.param('ideaId');
    
    if (!email) {
      return c.json({ status: 'error', message: 'Email is required' }, 400);
    }

    const idea = await mongodb.getStudentIdeaById(email, ideaId);
    
    if (!idea) {
      return c.json({ status: 'error', message: 'Idea not found' }, 404);
    }
    
    return c.json({ 
      status: 'success', 
      idea: idea 
    });
  } catch (error) {
    console.error("❌ Error getting idea:", error);
    return c.json({ 
      status: 'error', 
      message: getErrorMessage(error) 
    }, 500);
  }
});

// Delete idea
app.delete("/make-server-287cd10c/student-ideas/:ideaId", async (c) => {
  try {
    const email = c.req.query('email');
    const ideaId = c.req.param('ideaId');
    
    if (!email) {
      return c.json({ status: 'error', message: 'Email is required' }, 400);
    }

    await mongodb.deleteStudentIdea(email, ideaId);
    
    return c.json({ 
      status: 'success', 
      message: 'Idea deleted successfully' 
    });
  } catch (error) {
    console.error("❌ Error deleting idea:", error);
    return c.json({ 
      status: 'error', 
      message: getErrorMessage(error) 
    }, 500);
  }
});

// ============== Database Migration ==============

// Migrate specialization → department
app.post("/make-server-287cd10c/admin/migrate-specialization", async (c) => {
  try {
    console.log('🔄 [Migration] Starting migration');
    
    const db = await mongodb.getDatabase();
    
    const result = await db.collection("users").updateMany(
      { 
        specialization: { $exists: true },
        $or: [
          { department: { $exists: false } },
          { department: null },
          { department: "" }
        ]
      },
      [{ $set: { department: "$specialization" } }]
    );
    
    const cleanupResult = await db.collection("users").updateMany(
      { specialization: { $exists: true } },
      { $unset: { specialization: "" } }
    );
    
    console.log(`✅ [Migration] Completed`);
    
    return c.json({
      success: true,
      message: `Migration completed`,
      migratedCount: result.modifiedCount,
      cleanedCount: cleanupResult.modifiedCount
    });
  } catch (error) {
    console.error("❌ [Migration] Error:", error);
    return c.json({ success: false, message: getErrorMessage(error) }, 500);
  }
});

Deno.serve(app.fetch);