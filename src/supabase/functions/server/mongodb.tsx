import { MongoClient, ObjectId } from "npm:mongodb@6.3.0";

let cachedClient: MongoClient | null = null;

export async function getMongoClient() {
  if (cachedClient) {
    return cachedClient;
  }

  const uri = Deno.env.get("MONGODB_URI");
  
  if (!uri) {
    throw new Error("MONGODB_URI environment variable is not set");
  }

  try {
    const client = new MongoClient(uri);
    await client.connect();
    cachedClient = client;
    console.log("Connected to MongoDB successfully");
    return client;
  } catch (error) {
    console.error("Failed to connect to MongoDB:", error);
    throw new Error(`MongoDB connection error: ${error instanceof Error ? error.message : String(error)}`);
  }
}

export async function getDatabase() {
  const client = await getMongoClient();
  return client.db("GPRS");
}

export async function getProjects() {
  try {
    const db = await getDatabase();
    const collection = db.collection('Graduation Projects BU');
    const projects = await collection.find({}).toArray();
    
    console.log(`Retrieved ${projects.length} projects from MongoDB`);
    
    // Log first project to see actual field names
    if (projects.length > 0) {
      console.log('First project fields:', Object.keys(projects[0]));
      console.log('First project data:', JSON.stringify(projects[0], null, 2));
    }
    
    // Return projects - note: the field is "projrct_title" not "project_title" (typo in DB)
    return projects.map(project => ({
      _id: project._id?.toString() || '',
      project_title: project.projrct_title || project.project_title || 'Untitled Project',
      collage: project.collage || '',
      department: project.department || '',
      technologies_used: project.technologies_used || [],
      year: project.year || new Date().getFullYear(),
      abstract: project.abstract || '',
      supervisors: project.supervisors || [],
      tags: project.tags || [],
      project_scope: project.project_scope || '',
      required_skills: project.required_skills || [],
      project_domain: project.project_domain || ''
    }));
  } catch (error) {
    console.error('Error in getProjects:', error);
    throw new Error(`Failed to fetch projects: ${error instanceof Error ? error.message : String(error)}`);
  }
}

export async function getSupervisors() {
  try {
    const db = await getDatabase();
    const supervisors = await db.collection("Supervisor").find({}).toArray();
    console.log(`✅ Successfully fetched ${supervisors.length} supervisors from MongoDB collection "Supervisor"`);
    
    // Log first supervisor for debugging (if exists)
    if (supervisors.length > 0) {
      console.log("👨‍🏫 RAW Supervisor from MongoDB (FULL):", JSON.stringify(supervisors[0], null, 2));
      console.log("👨‍🏫 All field names in first supervisor:", Object.keys(supervisors[0]));
    }
    
    // Transform MongoDB documents to match expected format
    // Try different possible field name variations
    const transformed = supervisors.map((supervisor, index) => {
      // Log each supervisor during transformation
      if (index === 0) {
        console.log("🔍 Checking field mappings for first supervisor:");
        console.log("  - name:", supervisor.name);
        console.log("  - Name:", supervisor.Name);
        console.log("  - supervisor_name:", supervisor.supervisor_name);
        console.log("  - email:", supervisor.email);
        console.log("  - Email:", supervisor.Email);
        console.log("  - Research field (raw):", supervisor.Research);
        console.log("  - Research type:", typeof supervisor.Research);
        console.log("  - Research length:", supervisor.Research?.length);
      }
      
      // Helper function to ensure array
      const ensureArray = (value: any): any[] => {
        if (Array.isArray(value)) return value;
        if (typeof value === 'string' && value.trim()) {
          // Try to parse if it looks like JSON
          if (value.startsWith('[')) {
            try {
              // Try direct parse first
              const parsed = JSON.parse(value);
              return Array.isArray(parsed) ? parsed : [];
            } catch (e) {
              console.log(`⚠️ Failed to parse JSON array, attempting to fix: ${value.substring(0, 100)}...`);
              
              // Try to fix incomplete JSON by adding closing bracket if missing
              let fixedValue = value.trim();
              if (!fixedValue.endsWith(']')) {
                fixedValue = fixedValue + ']';
              }
              
              // Try to fix unclosed quotes
              const openQuotes = (fixedValue.match(/"/g) || []).length;
              if (openQuotes % 2 !== 0) {
                fixedValue = fixedValue + '"';
              }
              
              try {
                const parsed = JSON.parse(fixedValue);
                if (Array.isArray(parsed)) {
                  console.log(`✅ Successfully fixed and parsed JSON array with ${parsed.length} items`);
                  return parsed;
                }
              } catch (e2) {
                console.log(`❌ Could not fix JSON: ${e2}`);
                // If still fails, try to extract items manually
                try {
                  const matches = value.match(/"([^"]+)"/g);
                  if (matches && matches.length > 0) {
                    const items = matches.map(m => m.replace(/^"|"$/g, ''));
                    console.log(`✅ Extracted ${items.length} items from malformed JSON`);
                    return items;
                  }
                } catch (e3) {
                  console.log(`❌ Manual extraction failed: ${e3}`);
                }
              }
              return [];
            }
          }
          // Split by comma if it's a comma-separated string
          return value.split(',').map(s => s.trim()).filter(Boolean);
        }
        return [];
      };
      
      const researchValue = supervisor.researchInterests || supervisor.ResearchInterests || supervisor.research_interests || supervisor.Research_Interests || supervisor.Research || supervisor.research || supervisor.interests;
      const researchArray = ensureArray(researchValue);
      
      if (index === 0) {
        console.log("🔬 Research transformation for first supervisor:");
        console.log("  - Raw value:", researchValue);
        console.log("  - Transformed array:", researchArray);
        console.log("  - Array length:", researchArray.length);
      }
      
      return {
        _id: supervisor._id?.toString() || supervisor.id || `sup-${Date.now()}-${Math.random()}`,
        name: supervisor.name || supervisor.Name || supervisor.supervisor_name || supervisor.Supervisor_Name || 'Unknown Supervisor',
        email: supervisor.email || supervisor.Email || supervisor.contact_email || supervisor.Contact_Email || '',
        specialization: supervisor.specialization || supervisor.Specialization || supervisor.field || supervisor.Field || supervisor.Department || '',
        authorId: supervisor.Author_ID || supervisor.author_id || supervisor.AuthorID || supervisor.authorId || supervisor.scholarId || supervisor.scholar_id || '',
        researchInterests: researchArray,
        researchPapers: Array.isArray(supervisor.researchPapers) ? supervisor.researchPapers : (Array.isArray(supervisor.ResearchPapers) ? supervisor.ResearchPapers : (Array.isArray(supervisor.research_papers) ? supervisor.research_papers : [])),
        publications: typeof supervisor.publications === 'number' ? supervisor.publications : (typeof supervisor.Publications === 'number' ? supervisor.Publications : (supervisor.publication_count || 0)),
        activeProjects: typeof supervisor.activeProjects === 'number' ? supervisor.activeProjects : (typeof supervisor.ActiveProjects === 'number' ? supervisor.ActiveProjects : (supervisor.active_projects || 0)),
        completedProjects: typeof supervisor.completedProjects === 'number' ? supervisor.completedProjects : (typeof supervisor.CompletedProjects === 'number' ? supervisor.CompletedProjects : (supervisor.completed_projects || 0)),
        availability: supervisor.availability || supervisor.Availability || supervisor.status || supervisor.Status || 'Unknown',
        rating: typeof supervisor.rating === 'number' ? supervisor.rating : (typeof supervisor.Rating === 'number' ? supervisor.Rating : 0),
        expertise: ensureArray(supervisor.expertise || supervisor.Expertise || supervisor.skills || supervisor.Skills || supervisor.technologies)
      };
    });
    
    console.log(`🔄 Transformed ${transformed.length} supervisors for frontend`);
    if (transformed.length > 0) {
      console.log("✅ First transformed supervisor:", JSON.stringify(transformed[0], null, 2));
    }
    return transformed;
  } catch (error) {
    console.error("❌ Error fetching supervisors from MongoDB:", error);
    throw new Error(`Failed to fetch supervisors: ${error instanceof Error ? error.message : String(error)}`);
  }
}

export async function getSupervisorById(supervisorId: string) {
  try {
    const db = await getDatabase();
    console.log(`🔍 Fetching supervisor with ID: ${supervisorId}`);
    
    // Try multiple query strategies
    let supervisor: any = null;
    
    // Strategy 1: Try as MongoDB ObjectId
    if (ObjectId.isValid(supervisorId)) {
      console.log(`  → Trying as MongoDB ObjectId`);
      supervisor = await db.collection("Supervisor").findOne({ _id: new ObjectId(supervisorId) });
    }
    
    // Strategy 2: Try as string _id
    if (!supervisor) {
      console.log(`  → Trying as string _id`);
      supervisor = await db.collection("Supervisor").findOne({ _id: supervisorId });
    }
    
    // Strategy 3: Try by email (in case ID is actually an email)
    if (!supervisor && supervisorId.includes('@')) {
      console.log(`  → Trying as email`);
      supervisor = await db.collection("Supervisor").findOne({ 
        $or: [
          { email: supervisorId },
          { Email: supervisorId }
        ]
      });
    }
    
    // Strategy 4: Try by name (partial match)
    if (!supervisor) {
      console.log(`  → Trying as name`);
      supervisor = await db.collection("Supervisor").findOne({ 
        $or: [
          { name: { $regex: supervisorId, $options: 'i' } },
          { Name: { $regex: supervisorId, $options: 'i' } }
        ]
      });
    }
    
    if (!supervisor) {
      console.log(`❌ Supervisor not found with ID: ${supervisorId}`);
      return null;
    }
    
    console.log(`✅ Found supervisor: ${supervisor.name || supervisor.Name}`);
    
    // Helper function to ensure array
    const ensureArray = (value: any): any[] => {
      if (Array.isArray(value)) return value;
      if (typeof value === 'string' && value.trim()) {
        if (value.startsWith('[')) {
          try {
            const parsed = JSON.parse(value);
            return Array.isArray(parsed) ? parsed : [];
          } catch (e) {
            let fixedValue = value.trim();
            if (!fixedValue.endsWith(']')) fixedValue = fixedValue + ']';
            const openQuotes = (fixedValue.match(/\"/g) || []).length;
            if (openQuotes % 2 !== 0) fixedValue = fixedValue + '\"';
            try {
              const parsed = JSON.parse(fixedValue);
              return Array.isArray(parsed) ? parsed : [];
            } catch (e2) {
              const matches = value.match(/\"([^\"]+)\"/g);
              if (matches && matches.length > 0) {
                return matches.map(m => m.replace(/^\"|\"$/g, ''));
              }
              return [];
            }
          }
        }
        return value.split(',').map(s => s.trim()).filter(Boolean);
      }
      return [];
    };
    
    const researchValue = supervisor.researchInterests || supervisor.ResearchInterests || supervisor.research_interests || supervisor.Research_Interests || supervisor.Research || supervisor.research || supervisor.interests;
    const researchArray = ensureArray(researchValue);
    
    // Extract project ideas
    const projectIdeasValue = supervisor.projectIdeas || supervisor.ProjectIdeas || supervisor.project_ideas || supervisor.Project_Ideas || supervisor.ideas;
    const projectIdeasArray = ensureArray(projectIdeasValue);
    
    return {
      _id: supervisor._id?.toString() || supervisor.id,
      name: supervisor.name || supervisor.Name || supervisor.supervisor_name || supervisor.Supervisor_Name || 'Unknown Supervisor',
      email: supervisor.email || supervisor.Email || supervisor.contact_email || supervisor.Contact_Email || '',
      specialization: supervisor.specialization || supervisor.Specialization || supervisor.field || supervisor.Field || supervisor.Department || '',
      authorId: supervisor.Author_ID || supervisor.author_id || supervisor.AuthorID || supervisor.authorId || supervisor.scholarId || supervisor.scholar_id || '',
      researchInterests: researchArray,
      projectIdeas: projectIdeasArray,
      researchPapers: Array.isArray(supervisor.researchPapers) ? supervisor.researchPapers : (Array.isArray(supervisor.ResearchPapers) ? supervisor.ResearchPapers : (Array.isArray(supervisor.research_papers) ? supervisor.research_papers : [])),
      publications: typeof supervisor.publications === 'number' ? supervisor.publications : (typeof supervisor.Publications === 'number' ? supervisor.Publications : (supervisor.publication_count || 0)),
      activeProjects: typeof supervisor.activeProjects === 'number' ? supervisor.activeProjects : (typeof supervisor.ActiveProjects === 'number' ? supervisor.ActiveProjects : (supervisor.active_projects || 0)),
      completedProjects: typeof supervisor.completedProjects === 'number' ? supervisor.completedProjects : (typeof supervisor.CompletedProjects === 'number' ? supervisor.CompletedProjects : (supervisor.completed_projects || 0)),
      availability: supervisor.availability || supervisor.Availability || supervisor.status || supervisor.Status || 'Unknown',
      rating: typeof supervisor.rating === 'number' ? supervisor.rating : (typeof supervisor.Rating === 'number' ? supervisor.Rating : 0),
      expertise: ensureArray(supervisor.expertise || supervisor.Expertise || supervisor.skills || supervisor.Skills || supervisor.technologies)
    };
  } catch (error) {
    console.error(`❌ Error fetching supervisor by ID (${supervisorId}):`, error);
    throw new Error(`Failed to fetch supervisor: ${error instanceof Error ? error.message : String(error)}`);
  }
}

export async function getUsers() {
  try {
    const db = await getDatabase();
    const users = await db.collection("users").find({}).toArray();
    return users;
  } catch (error) {
    console.error("Error fetching users from MongoDB:", error);
    throw new Error(`Failed to fetch users: ${error instanceof Error ? error.message : String(error)}`);
  }
}

// Helper function to ensure arrays for skills and frameworks
const ensureSkillsArray = (value: any): string[] => {
  try {
    if (Array.isArray(value)) return value.filter(Boolean);
    if (typeof value === 'string') {
      // If empty or null, return empty array
      if (!value || !value.trim()) return [];
      
      // Try to parse if it looks like JSON
      if (value.startsWith('[') && value.endsWith(']')) {
        try {
          const parsed = JSON.parse(value);
          return Array.isArray(parsed) ? parsed.filter(Boolean) : [];
        } catch {
          // Fall back to comma-split if JSON parsing fails
        }
      }
      // Split by comma and clean up
      return value.split(',').map(s => s.trim()).filter(Boolean);
    }
    // If value is undefined or null
    return [];
  } catch (error) {
    console.error('❌ [MongoDB] Error in ensureSkillsArray:', error, 'value:', value);
    return [];
  }
};

export async function getAllUsers() {
  try {
    const db = await getDatabase();
    const users = await db.collection("users").find({}).toArray();
    
    // Transform users to ensure skills and frameworks are arrays
    const transformedUsers = users.map(user => {
      const transformed = { ...user };
      
      // Convert skills to array if it's a string
      if (transformed.skills) {
        transformed.skills = ensureSkillsArray(transformed.skills);
      }
      
      // Convert frameworks to array if it's a string
      if (transformed.frameworks) {
        transformed.frameworks = ensureSkillsArray(transformed.frameworks);
      }
      
      return transformed;
    });
    
    return transformedUsers;
  } catch (error) {
    console.error("Error fetching all users from MongoDB:", error);
    throw new Error(`Failed to fetch all users: ${error instanceof Error ? error.message : String(error)}`);
  }
}

export async function getUserById(userId: string) {
  try {
    const db = await getDatabase();
    
    // Try to convert to ObjectId if it's a valid ObjectId string
    let query: any;
    if (ObjectId.isValid(userId)) {
      query = { _id: new ObjectId(userId) };
    } else {
      // Fallback to string comparison
      query = { _id: userId };
    }
    
    const user = await db.collection("users").findOne(query);
    
    if (user) {
      console.log('🔍 [MongoDB] Raw user from database (by ID):', JSON.stringify(user, null, 2));
      
      // Transform skills and frameworks to arrays with safe defaults
      try {
        // Note: Using specialization field directly (not department)
        
        if (user.skills !== undefined) {
          user.skills = ensureSkillsArray(user.skills);
        } else {
          user.skills = [];
        }
        
        if (user.frameworks !== undefined) {
          user.frameworks = ensureSkillsArray(user.frameworks);
        } else {
          user.frameworks = [];
        }
        
        // Ensure other array fields have defaults
        if (!user.groupMembers) user.groupMembers = [];
        if (!user.teamInvitations) user.teamInvitations = [];
        if (!user.savedIdeas) user.savedIdeas = [];
        if (!user.researchInterests) user.researchInterests = [];
        
        console.log('✅ [MongoDB] Transformed user data successfully (by ID)');
      } catch (transformError) {
        console.error('❌ [MongoDB] Error transforming user data:', transformError);
        // Continue with defaults
        user.skills = user.skills || [];
        user.frameworks = user.frameworks || [];
        user.groupMembers = user.groupMembers || [];
        user.teamInvitations = user.teamInvitations || [];
      }
    }
    
    return user;
  } catch (error) {
    console.error("❌ [MongoDB] Error fetching user by ID:", error);
    throw new Error(`Failed to fetch user: ${error instanceof Error ? error.message : String(error)}`);
  }
}

export async function createProject(projectData: any) {
  try {
    const db = await getDatabase();
    const result = await db.collection("Graduation Projects BU").insertOne(projectData);
    return result;
  } catch (error) {
    console.error("Error creating project in MongoDB:", error);
    throw new Error(`Failed to create project: ${error instanceof Error ? error.message : String(error)}`);
  }
}

export async function getUserByEmail(email: string) {
  try {
    const db = await getDatabase();
    const user = await db.collection("users").findOne({ email });
    
    if (user) {
      console.log('🔍 [MongoDB] Raw user from database:', JSON.stringify(user, null, 2));
      
      // Transform skills and frameworks to arrays with safe defaults
      try {
        // Note: Using specialization field directly (not department)
        
        if (user.skills !== undefined) {
          user.skills = ensureSkillsArray(user.skills);
        } else {
          user.skills = [];
        }
        
        if (user.frameworks !== undefined) {
          user.frameworks = ensureSkillsArray(user.frameworks);
        } else {
          user.frameworks = [];
        }
        
        // Ensure other array fields have defaults
        if (!user.groupMembers) user.groupMembers = [];
        if (!user.teamInvitations) user.teamInvitations = [];
        if (!user.savedIdeas) user.savedIdeas = [];
        if (!user.researchInterests) user.researchInterests = [];
        
        console.log('✅ [MongoDB] Transformed user data successfully');
      } catch (transformError) {
        console.error('❌ [MongoDB] Error transforming user data:', transformError);
        // Continue with defaults
        user.skills = user.skills || [];
        user.frameworks = user.frameworks || [];
        user.groupMembers = user.groupMembers || [];
        user.teamInvitations = user.teamInvitations || [];
      }
    }
    
    return user;
  } catch (error) {
    console.error("❌ [MongoDB] Error fetching user by email:", error);
    throw new Error(`Failed to fetch user by email: ${error instanceof Error ? error.message : String(error)}`);
  }
}

export async function updateUser(userId: string, userData: any) {
  try {
    const db = await getDatabase();
    
    // Convert skills and frameworks to arrays if they're strings
    const processedUserData = { ...userData };
    
    // IMPORTANT: Remove deprecated department field (we use specialization now)
    if (processedUserData.department) {
      delete processedUserData.department;
      console.log('🗑️ [MongoDB] Removed deprecated department field');
    }
    
    if (processedUserData.skills) {
      processedUserData.skills = ensureSkillsArray(processedUserData.skills);
      console.log('🔄 [MongoDB] Converted skills to array:', processedUserData.skills);
    }
    
    if (processedUserData.frameworks) {
      processedUserData.frameworks = ensureSkillsArray(processedUserData.frameworks);
      console.log('🔄 [MongoDB] Converted frameworks to array:', processedUserData.frameworks);
    }
    
    // Try to convert to ObjectId if it's a valid ObjectId string
    let query: any;
    if (ObjectId.isValid(userId)) {
      query = { _id: new ObjectId(userId) };
    } else {
      // Fallback to string comparison
      query = { _id: userId };
    }
    
    console.log('🔍 [MongoDB] Updating user with query:', query, 'processed data:', processedUserData);
    
    // Update the user
    const updateResult = await db.collection("users").updateOne(
      query,
      { $set: processedUserData }
    );
    
    console.log('📝 [MongoDB] Update result:', { 
      matchedCount: updateResult.matchedCount, 
      modifiedCount: updateResult.modifiedCount 
    });
    
    if (updateResult.matchedCount === 0) {
      console.error('❌ [MongoDB] No user found with ID:', userId);
      return null;
    }
    
    // Fetch and return the updated user
    const updatedUser = await db.collection("users").findOne(query);
    console.log('✅ [MongoDB] User updated successfully:', updatedUser?._id);
    
    // Ensure _id is a string for frontend
    if (updatedUser && updatedUser._id) {
      return {
        ...updatedUser,
        _id: updatedUser._id.toString()
      };
    }
    
    return updatedUser;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("❌ [MongoDB] Error updating user:", error);
    throw new Error(`Failed to update user: ${errorMessage}`);
  }
}

export async function importSampleData(projects: any[], supervisors: any[]) {
  try {
    const db = await getDatabase();
    
    // Check if collections are empty
    const existingProjects = await db.collection("Graduation Projects BU").countDocuments();
    const existingSupervisors = await db.collection("Supervisor").countDocuments();
    
    console.log(`📊 Current state - Projects: ${existingProjects}, Supervisors: ${existingSupervisors}`);
    
    let projectsInserted = 0;
    let supervisorsInserted = 0;
    
    // Insert projects if empty
    if (existingProjects === 0 && projects.length > 0) {
      const projectsResult = await db.collection("Graduation Projects BU").insertMany(projects);
      projectsInserted = projectsResult.insertedCount;
      console.log(`✅ Inserted ${projectsInserted} projects into "Graduation Projects BU"`);
    } else {
      console.log(`⚠️ Skipping projects import - collection not empty (${existingProjects} documents)`);
    }
    
    // Insert supervisors if empty
    if (existingSupervisors === 0 && supervisors.length > 0) {
      const supervisorsResult = await db.collection("Supervisor").insertMany(supervisors);
      supervisorsInserted = supervisorsResult.insertedCount;
      console.log(`✅ Inserted ${supervisorsInserted} supervisors into "Supervisor"`);
    } else {
      console.log(`⚠️ Skipping supervisors import - collection not empty (${existingSupervisors} documents)`);
    }
    
    return {
      success: true,
      projectsInserted,
      supervisorsInserted,
      message: `Imported ${projectsInserted} projects and ${supervisorsInserted} supervisors`
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("❌ Error importing sample data:", error);
    throw new Error(`Failed to import sample data: ${errorMessage}`);
  }
}

// ============== TEAM SYNC FUNCTIONS ==============

/**
 * Syncs team data to all team members in MongoDB using EMAIL as the key
 * @param groupName - The team name
 * @param groupMembers - Array of team members with email, name, id, isLeader, status
 * @returns Object with success/failed results
 */
export async function syncTeamToAllMembers(groupName: string, groupMembers: any[]) {
  try {
    const db = await getDatabase();
    const usersCollection = db.collection("users");
    
    console.log('🔄 [MongoDB Sync] Starting team sync for group:', groupName);
    console.log('👥 [MongoDB Sync] Team members to sync:', groupMembers.map(m => `${m.email} (${m.status || 'accepted'})`).join(', '));
    
    const results = {
      success: [] as string[],
      failed: [] as { email: string; reason: string }[],
      invited: [] as string[]
    };
    
    // Separate accepted and pending members
    const acceptedMembers = groupMembers.filter(m => m.status === 'accepted' || !m.status);
    const pendingMembers = groupMembers.filter(m => m.status === 'pending');
    
    // Update accepted members with full team data
    for (const member of acceptedMembers) {
      try {
        if (!member.email) {
          console.warn('⚠️ [MongoDB Sync] Skipping member with no email');
          continue;
        }
        
        console.log(`📝 [MongoDB Sync] Updating accepted member: ${member.email}`);
        
        const updateResult = await usersCollection.updateOne(
          { email: member.email },
          { 
            $set: { 
              groupName: groupName,
              groupMembers: groupMembers // Same array for all accepted members
            } 
          }
        );
        
        if (updateResult.matchedCount > 0) {
          console.log(`✅ [MongoDB Sync] Successfully synced: ${member.email}`);
          results.success.push(member.email);
        } else {
          console.warn(`⚠️ [MongoDB Sync] No user found with email: ${member.email}`);
          results.failed.push({ 
            email: member.email, 
            reason: 'User not found in database with this email' 
          });
        }
      } catch (memberError) {
        const errorMessage = memberError instanceof Error ? memberError.message : String(memberError);
        console.error(`❌ [MongoDB Sync] Error syncing member ${member.email}:`, memberError);
        results.failed.push({ 
          email: member.email, 
          reason: errorMessage 
        });
      }
    }
    
    // Send invitations to pending members
    for (const member of pendingMembers) {
      try {
        if (!member.email || !member.invitedBy) {
          console.warn('⚠️ [MongoDB Sync] Skipping pending member with missing data');
          continue;
        }
        
        console.log(`📬 [MongoDB Sync] Sending invitation to: ${member.email}`);
        
        // Create invitation object
        const invitation = {
          id: `inv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          teamName: groupName,
          invitedBy: member.invitedBy,
          invitedByName: groupMembers.find(m => m.email === member.invitedBy)?.name || 'Unknown',
          invitedAt: member.invitedAt || new Date().toISOString(),
          status: 'pending',
          members: groupMembers
        };
        
        // Send invitation
        await sendTeamInvitation(member.email, invitation);
        results.invited.push(member.email);
        console.log(`✅ [MongoDB Sync] Invitation sent to: ${member.email}`);
      } catch (inviteError) {
        const errorMessage = inviteError instanceof Error ? inviteError.message : String(inviteError);
        console.error(`❌ [MongoDB Sync] Error inviting member ${member.email}:`, inviteError);
        results.failed.push({ 
          email: member.email, 
          reason: errorMessage 
        });
      }
    }
    
    console.log(`✅ [MongoDB Sync] Sync completed. Success: ${results.success.length}, Invited: ${results.invited.length}, Failed: ${results.failed.length}`);
    return results;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('❌ [MongoDB Sync] Error in syncTeamToAllMembers:', error);
    throw new Error(`Team sync failed: ${errorMessage}`);
  }
}

/**
 * Removes a member from team and syncs remaining members
 * @param memberEmailToRemove - Email of member to remove
 * @param remainingMembers - Array of remaining team members
 * @param groupName - Team name
 * @returns Updated member list and sync results
 */
export async function removeMemberAndSync(
  memberEmailToRemove: string, 
  remainingMembers: any[], 
  groupName: string
) {
  try {
    const db = await getDatabase();
    const usersCollection = db.collection("users");
    
    console.log('🗑️ [MongoDB Remove] Removing member:', memberEmailToRemove);
    
    // Step 1: Clear group data from removed member using EMAIL
    const clearResult = await usersCollection.updateOne(
      { email: memberEmailToRemove }, // SEARCH BY EMAIL
      { 
        $set: { 
          groupName: '',
          groupMembers: []
        } 
      }
    );
    
    if (clearResult.matchedCount > 0) {
      console.log(`🧹 [MongoDB Remove] Cleared group data from: ${memberEmailToRemove}`);
    } else {
      console.warn(`⚠️ [MongoDB Remove] Member not found with email: ${memberEmailToRemove}`);
    }
    
    // Step 2: Sync remaining members
    const syncResults = await syncTeamToAllMembers(groupName, remainingMembers);
    
    console.log('✅ [MongoDB Remove] Member removed and team synced');
    return {
      removed: memberEmailToRemove,
      clearedSuccessfully: clearResult.matchedCount > 0,
      syncResults
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('❌ [MongoDB Remove] Error in removeMemberAndSync:', error);
    throw new Error(`Remove member failed: ${errorMessage}`);
  }
}

/**
 * Updates team leader and syncs with all members
 * @param newLeaderId - ID of new leader
 * @param groupMembers - All team members
 * @param groupName - Team name
 * @returns Updated members and sync results
 */
export async function updateLeaderAndSync(
  newLeaderId: string,
  groupMembers: any[],
  groupName: string
) {
  try {
    console.log('👑 [MongoDB Leader] Updating leader to ID:', newLeaderId);
    
    // Update isLeader flag for all members
    const updatedMembers = groupMembers.map(member => ({
      ...member,
      isLeader: member.id === newLeaderId
    }));
    
    console.log('👥 [MongoDB Leader] Updated member roles');
    
    // Sync with all members using EMAIL
    const syncResults = await syncTeamToAllMembers(groupName, updatedMembers);
    
    console.log('✅ [MongoDB Leader] Leader updated and synced');
    return {
      updatedMembers,
      syncResults
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('❌ [MongoDB Leader] Error in updateLeaderAndSync:', error);
    throw new Error(`Update leader failed: ${errorMessage}`);
  }
}

/**
 * Remove invitation from user's teamInvitations array
 * @param userEmail - Email of the user
 * @param invitationId - ID of the invitation to remove
 */
export async function removeInvitation(userEmail: string, invitationId: string) {
  try {
    const db = await getDatabase();
    const usersCollection = db.collection("users");
    
    console.log('🗑️ [MongoDB Invitation] Removing invitation:', { userEmail, invitationId });
    
    const result = await usersCollection.updateOne(
      { email: userEmail },
      { 
        $pull: { 
          teamInvitations: { id: invitationId } 
        } 
      }
    );
    
    console.log('✅ [MongoDB Invitation] Invitation removed');
    return result;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('❌ [MongoDB Invitation] Error removing invitation:', error);
    throw new Error(`Remove invitation failed: ${errorMessage}`);
  }
}

/**
 * Create and send team invitation to a user
 * @param recipientEmail - Email of the user to invite
 * @param invitation - Invitation object
 */
export async function sendTeamInvitation(recipientEmail: string, invitation: any) {
  try {
    const db = await getDatabase();
    const usersCollection = db.collection("users");
    
    console.log('📬 [MongoDB Invitation] Sending invitation to:', recipientEmail);
    
    // Add invitation to user's teamInvitations array
    const result = await usersCollection.updateOne(
      { email: recipientEmail },
      { 
        $push: { 
          teamInvitations: invitation 
        } 
      }
    );
    
    if (result.matchedCount === 0) {
      throw new Error(`User not found: ${recipientEmail}`);
    }
    
    console.log('✅ [MongoDB Invitation] Invitation sent');
    return result;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('❌ [MongoDB Invitation] Error sending invitation:', error);
    throw new Error(`Send invitation failed: ${errorMessage}`);
  }
}

// ============== SUPERVISOR COLLECTION FUNCTIONS ==============

/**
 * Get supervisor from Supervisor collection by email
 * This is different from getUserByEmail which searches in 'users' collection
 */
export async function getSupervisorFromCollection(email: string) {
  try {
    const db = await getDatabase();
    const supervisor = await db.collection("Supervisor").findOne({ 
      $or: [
        { email: email },
        { Email: email }
      ]
    });
    
    if (supervisor) {
      console.log(`✅ [MongoDB] Found supervisor in Supervisor collection: ${email}`);
      console.log(`🔍 [MongoDB] RAW supervisor data for ${email}:`, JSON.stringify(supervisor, null, 2));
      console.log(`🔍 [MongoDB] All field names:`, Object.keys(supervisor));
      
      // Helper function to ensure array - handles all possible data formats
      const ensureArray = (value: any): any[] => {
        // Already an array
        if (Array.isArray(value)) {
          console.log(`    → Already array with ${value.length} items`);
          return value;
        }
        
        // String that might be JSON array
        if (typeof value === 'string') {
          // Try JSON parse
          if (value.startsWith('[') && value.endsWith(']')) {
            try {
              const parsed = JSON.parse(value);
              if (Array.isArray(parsed)) {
                console.log(`    → Parsed JSON array with ${parsed.length} items`);
                return parsed;
              }
            } catch (e) {
              console.log('    → Failed to parse JSON, treating as comma-separated');
            }
          }
          // Comma-separated string
          const items = value.split(',').map(s => s.trim()).filter(Boolean);
          console.log(`    → Split comma-separated string into ${items.length} items`);
          return items;
        }
        
        // Object (in case MongoDB stored it as object)
        if (value && typeof value === 'object') {
          console.log('    → Converting object to array:', Object.values(value));
          return Object.values(value).filter(Boolean);
        }
        
        console.log('    → Returning empty array (unsupported type:', typeof value, ')');
        return [];
      };
      
      // Transform to consistent format
      const researchPapers = ensureArray(supervisor.researchPapers || supervisor.ResearchPapers || supervisor.research_papers || []);
      
      // Check all possible Research field variations
      console.log(`🔍 [MongoDB] Checking Research fields for ${email}:`);
      console.log(`  - researchInterests:`, supervisor.researchInterests);
      console.log(`  - ResearchInterests:`, supervisor.ResearchInterests);
      console.log(`  - research_interests:`, supervisor.research_interests);
      console.log(`  - Research_Interests:`, supervisor.Research_Interests);
      console.log(`  - Research:`, supervisor.Research);
      console.log(`  - research:`, supervisor.research);
      
      const researchInterests = ensureArray(supervisor.researchInterests || supervisor.ResearchInterests || supervisor.research_interests || supervisor.Research_Interests || supervisor.Research || supervisor.research);
      console.log(`✅ [MongoDB] Final researchInterests array for ${email}:`, researchInterests);
      
      return {
        _id: supervisor._id?.toString() || supervisor.id,
        name: supervisor.name || supervisor.Name || supervisor.supervisor_name || supervisor.Supervisor_Name || 'Unknown Supervisor',
        email: supervisor.email || supervisor.Email || email,
        specialization: supervisor.specialization || supervisor.Specialization || supervisor.department || supervisor.Department || supervisor.field || supervisor.Field || '',
        authorId: supervisor.Author_ID || supervisor.author_id || supervisor.AuthorID || supervisor.authorId || supervisor.scholarId || supervisor.scholar_id || '',
        researchInterests: researchInterests,
        researchPapers: researchPapers,
        publications: researchPapers.length, // Auto-calculate from research papers array
        office: supervisor.office || supervisor.Office || '',
        expertise: ensureArray(supervisor.expertise || supervisor.Expertise || supervisor.skills || supervisor.Skills)
      };
    }
    
    console.log(`⚠️ [MongoDB] Supervisor not found in Supervisor collection: ${email}`);
    return null;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("❌ [MongoDB] Error fetching supervisor from Supervisor collection:", error);
    throw new Error(`Failed to fetch supervisor: ${errorMessage}`);
  }
}

/**
 * Update supervisor in Supervisor collection
 */
export async function updateSupervisorInCollection(email: string, supervisorData: any) {
  try {
    const db = await getDatabase();
    
    console.log('📝 [MongoDB] Updating supervisor in Supervisor collection:', email);
    console.log('📝 [MongoDB] Data to update:', JSON.stringify(supervisorData, null, 2));
    
    // Make sure researchInterests is properly formatted
    if (supervisorData.researchInterests) {
      console.log('🔍 [MongoDB] researchInterests type:', typeof supervisorData.researchInterests);
      console.log('🔍 [MongoDB] researchInterests value:', supervisorData.researchInterests);
      console.log('🔍 [MongoDB] Is array?', Array.isArray(supervisorData.researchInterests));
    }
    
    // Transform authorId to Author_ID for MongoDB compatibility
    const mongoData = { ...supervisorData };
    if (mongoData.authorId) {
      mongoData.Author_ID = mongoData.authorId;
      delete mongoData.authorId;
      console.log('🔄 [MongoDB] Transformed authorId to Author_ID:', mongoData.Author_ID);
    }
    
    // Update using email
    const updateResult = await db.collection("Supervisor").updateOne(
      { 
        $or: [
          { email: email },
          { Email: email }
        ]
      },
      { $set: mongoData }
    );
    
    console.log(`📊 [MongoDB] Update result - matched: ${updateResult.matchedCount}, modified: ${updateResult.modifiedCount}`);
    
    if (updateResult.matchedCount === 0) {
      console.warn(`⚠️ [MongoDB] No supervisor found with email: ${email}`);
      console.log('💡 [MongoDB] Attempting to create new supervisor entry...');
      
      // Create new entry if not found
      const newSupervisor = {
        email: email,
        ...mongoData,
        createdAt: new Date().toISOString()
      };
      
      const insertResult = await db.collection("Supervisor").insertOne(newSupervisor);
      
      console.log(`✅ [MongoDB] Created new supervisor in Supervisor collection: ${email}`);
      
      return {
        _id: insertResult.insertedId.toString(),
        ...newSupervisor
      };
    }
    
    console.log(`✅ [MongoDB] Supervisor updated successfully: ${email} (modified: ${updateResult.modifiedCount})`);
    
    // Fetch and return updated supervisor
    const updatedSupervisor = await getSupervisorFromCollection(email);
    return updatedSupervisor;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("❌ [MongoDB] Error updating supervisor in Supervisor collection:", error);
    throw new Error(`Failed to update supervisor: ${errorMessage}`);
  }
}

/**
 * Create new user in users collection
 */
export async function createUser(userData: any) {
  try {
    const db = await getDatabase();
    
    console.log('📝 [MongoDB] Creating new user:', userData.email);
    
    // Validate specialization for students
    if (userData.role === 'student' && userData.specialization) {
      const validSpecializations = [
        "Systems and Networks",
        "Information Technology",
        "Computer Science",
        "Software Engineering"
      ];
      
      if (!validSpecializations.includes(userData.specialization)) {
        throw new Error(`Invalid specialization: ${userData.specialization}. Must be one of: ${validSpecializations.join(', ')}`);
      }
    }
    
    const result = await db.collection("users").insertOne(userData);
    
    console.log('✅ [MongoDB] User created successfully:', result.insertedId);
    
    // Return created user with _id as string
    return {
      ...userData,
      _id: result.insertedId.toString()
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("❌ [MongoDB] Error creating user:", error);
    throw new Error(`Failed to create user: ${errorMessage}`);
  }
}

// ============== DATABASE MIGRATION FUNCTIONS ==============

/**
 * One-time migration: Rename "specialization" field to "department" in all collections
 * This function will:
 * 1. Rename specialization → department in users collection
 * 2. Keep supervisor specializations unchanged (they use different field)
 */
export async function renameSpecializationToDepartment() {
  try {
    const db = await getDatabase();
    const usersCollection = db.collection("users");
    
    console.log('🔄 [MongoDB Migration] Starting field rename operation...');
    
    // Step 1: Find all users with "specialization" field
    const usersWithSpecialization = await usersCollection.find({ 
      specialization: { $exists: true } 
    }).toArray();
    
    console.log(`📊 [MongoDB Migration] Found ${usersWithSpecialization.length} users with "specialization" field`);
    
    if (usersWithSpecialization.length === 0) {
      console.log('✅ [MongoDB Migration] No users found with "specialization" field. Migration not needed.');
      return {
        success: true,
        message: 'No migration needed - field already renamed or no users exist',
        usersUpdated: 0
      };
    }
    
    // Step 2: Update each user - rename the field
    let updatedCount = 0;
    let errorCount = 0;
    const errors: any[] = [];
    
    for (const user of usersWithSpecialization) {
      try {
        // Use $rename operator to rename the field
        const result = await usersCollection.updateOne(
          { _id: user._id },
          { 
            $rename: { specialization: "department" }
          }
        );
        
        if (result.modifiedCount > 0) {
          updatedCount++;
          console.log(`✅ [MongoDB Migration] Renamed field for user: ${user.email || user._id}`);
        }
      } catch (userError) {
        errorCount++;
        const errorMsg = userError instanceof Error ? userError.message : String(userError);
        console.error(`❌ [MongoDB Migration] Error updating user ${user._id}:`, errorMsg);
        errors.push({
          userId: user._id.toString(),
          email: user.email,
          error: errorMsg
        });
      }
    }
    
    console.log('📊 [MongoDB Migration] Migration completed:');
    console.log(`   ✅ Successfully updated: ${updatedCount} users`);
    console.log(`   ❌ Errors: ${errorCount} users`);
    
    // Step 3: Verify the migration
    const remainingWithSpecialization = await usersCollection.countDocuments({ 
      specialization: { $exists: true } 
    });
    
    const withDepartment = await usersCollection.countDocuments({ 
      department: { $exists: true } 
    });
    
    console.log(`🔍 [MongoDB Migration] Verification:`);
    console.log(`   - Users with "specialization": ${remainingWithSpecialization}`);
    console.log(`   - Users with "department": ${withDepartment}`);
    
    return {
      success: true,
      message: 'Field rename migration completed',
      usersFound: usersWithSpecialization.length,
      usersUpdated: updatedCount,
      errors: errorCount,
      errorDetails: errors.length > 0 ? errors : undefined,
      verification: {
        remainingSpecialization: remainingWithSpecialization,
        totalWithDepartment: withDepartment
      }
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("❌ [MongoDB Migration] Fatal error during migration:", error);
    throw new Error(`Migration failed: ${errorMessage}`);
  }
}
// ============== IDEA ANALYSIS FUNCTIONS ==============

/**
 * Save student idea analysis to IdeaAnalysis collection
 * @param email - Student email
 * @param ideaData - Complete idea with analysis
 */
export async function saveStudentIdea(email: string, ideaData: any) {
  try {
    const db = await getDatabase();
    const ideasCollection = db.collection("IdeaAnalysis");
    
    console.log('💾 [MongoDB Ideas] Saving idea for:', email);
    
    // Check if student already has ideas saved
    const existing = await ideasCollection.findOne({ 
      email: { $regex: new RegExp(`^${email}$`, 'i') } 
    });
    
    if (existing) {
      console.log('📝 [MongoDB Ideas] Student has existing ideas, checking for duplicates...');
      
      // Check if same idea already exists (to avoid duplicates)
      const duplicateExists = existing.ideas?.some(
        (idea: any) => idea.project_summary === ideaData.project_summary
      );
      
      if (duplicateExists) {
        console.log('⚠️ [MongoDB Ideas] Duplicate idea found, updating analysis...');
        
        // Update existing idea's analysis array
        const result = await ideasCollection.updateOne(
          { 
            email: { $regex: new RegExp(`^${email}$`, 'i') },
            "ideas.project_summary": ideaData.project_summary 
          },
          { 
            $push: { 
              "ideas.$.openai_analysis": ideaData.openai_analysis[0],
              "ideas.$.similar_projects": { $each: ideaData.similar_projects },
              "ideas.$.suggested_supervisors": { $each: ideaData.suggested_supervisors }
            },
            $set: {
              "ideas.$.submission_date": new Date().toISOString()
            }
          }
        );
        
        console.log('✅ [MongoDB Ideas] Updated existing idea analysis');
        return result;
      } else {
        console.log('➕ [MongoDB Ideas] Adding new idea to existing document');
        
        // Add new idea to ideas array
        const result = await ideasCollection.updateOne(
          { email: { $regex: new RegExp(`^${email}$`, 'i') } },
          { 
            $push: { 
              ideas: ideaData 
            } 
          }
        );
        
        console.log('✅ [MongoDB Ideas] Added new idea');
        return result;
      }
    } else {
      console.log('🆕 [MongoDB Ideas] Creating new document for student');
      
      // Create new document with first idea
      const result = await ideasCollection.insertOne({
        email: email,
        ideas: [ideaData],
        createdAt: new Date().toISOString()
      });
      
      console.log('✅ [MongoDB Ideas] Created new ideas document');
      return result;
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("❌ [MongoDB Ideas] Error saving student idea:", error);
    throw new Error(`Failed to save idea: ${errorMessage}`);
  }
}

/**
 * Get all ideas for a student from IdeaAnalysis collection
 * @param email - Student email
 * @returns Array of ideas with analysis
 */
export async function getStudentIdeas(email: string) {
  try {
    const db = await getDatabase();
    const ideasCollection = db.collection("IdeaAnalysis");
    
    console.log('🔍 [MongoDB Ideas] Fetching ideas for:', email);
    
    const result = await ideasCollection.findOne({ 
      email: { $regex: new RegExp(`^${email}$`, 'i') } 
    });
    
    if (result && result.ideas) {
      console.log(`✅ [MongoDB Ideas] Found ${result.ideas.length} ideas`);
      return result.ideas;
    }
    
    console.log('ℹ️ [MongoDB Ideas] No ideas found for this student');
    return [];
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("❌ [MongoDB Ideas] Error fetching student ideas:", error);
    throw new Error(`Failed to fetch ideas: ${errorMessage}`);
  }
}

/**
 * Get a specific idea by ideaID
 * @param email - Student email
 * @param ideaId - Idea ID
 * @returns Single idea object
 */
export async function getStudentIdeaById(email: string, ideaId: string) {
  try {
    const db = await getDatabase();
    const ideasCollection = db.collection("IdeaAnalysis");
    
    console.log('🔍 [MongoDB Ideas] Fetching idea:', ideaId, 'for:', email);
    
    const result = await ideasCollection.findOne(
      { 
        email: { $regex: new RegExp(`^${email}$`, 'i') },
        "ideas.ideaID": ideaId
      },
      {
        projection: {
          "ideas.$": 1 // Return only the matched idea
        }
      }
    );
    
    if (result && result.ideas && result.ideas.length > 0) {
      console.log('✅ [MongoDB Ideas] Found idea');
      return result.ideas[0];
    }
    
    console.log('⚠️ [MongoDB Ideas] Idea not found');
    return null;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("❌ [MongoDB Ideas] Error fetching idea by ID:", error);
    throw new Error(`Failed to fetch idea: ${errorMessage}`);
  }
}

/**
 * Delete a specific idea
 * @param email - Student email
 * @param ideaId - Idea ID to delete
 */
export async function deleteStudentIdea(email: string, ideaId: string) {
  try {
    const db = await getDatabase();
    const ideasCollection = db.collection("IdeaAnalysis");
    
    console.log('🗑️ [MongoDB Ideas] Deleting idea:', ideaId, 'for:', email);
    
    const result = await ideasCollection.updateOne(
      { email: { $regex: new RegExp(`^${email}$`, 'i') } },
      { 
        $pull: { 
          ideas: { ideaID: ideaId } 
        } 
      }
    );
    
    console.log('✅ [MongoDB Ideas] Idea deleted');
    return result;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("❌ [MongoDB Ideas] Error deleting idea:", error);
    throw new Error(`Failed to delete idea: ${errorMessage}`);
  }
}

/**
 * Update a specific idea
 * @param email - Student email
 * @param ideaId - Idea ID to update
 * @param updateData - Data to update
 */
export async function updateStudentIdea(email: string, ideaId: string, updateData: any) {
  try {
    const db = await getDatabase();
    const ideasCollection = db.collection("IdeaAnalysis");
    
    console.log('✏️ [MongoDB Ideas] Updating idea:', ideaId, 'for:', email);
    
    // Build update object with proper array notation
    const updateFields: any = {};
    
    for (const [key, value] of Object.entries(updateData)) {
      updateFields[`ideas.$.${key}`] = value;
    }
    
    const result = await ideasCollection.updateOne(
      { 
        email: { $regex: new RegExp(`^${email}$`, 'i') },
        "ideas.ideaID": ideaId
      },
      { 
        $set: updateFields
      }
    );
    
    console.log('✅ [MongoDB Ideas] Idea updated');
    return result;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("❌ [MongoDB Ideas] Error updating idea:", error);
    throw new Error(`Failed to update idea: ${errorMessage}`);
  }
}