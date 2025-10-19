import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import {
  Users,
  Plus,
  X,
  Crown,
  Mail,
  Loader2,
  Shield,
  Sparkles,
  Trash2,
  Eye
} from "lucide-react";
import { toast } from "sonner@2.0.3";
import { projectId, publicAnonKey } from "../utils/supabase/info";

interface GroupMember {
  id: string;
  name: string;
  email: string;
  isLeader: boolean;
  status?: 'pending' | 'accepted' | 'rejected';
  invitedBy?: string;
  invitedAt?: string;
}

interface TeamManagementProps {
  currentUserEmail: string;
  currentUserId?: string;
  groupName: string;
  groupMembers: GroupMember[];
  onMembersUpdate: (members: GroupMember[]) => void;
  onGroupNameUpdate?: (name: string) => void;
  onViewMember?: (memberId: string) => void;
  readOnly?: boolean;
  showGroupName?: boolean;
  compact?: boolean;
}

export function TeamManagement({
  currentUserEmail,
  currentUserId,
  groupName,
  groupMembers,
  onMembersUpdate,
  onGroupNameUpdate,
  onViewMember,
  readOnly = false,
  showGroupName = true,
  compact = false
}: TeamManagementProps) {
  const [loading, setLoading] = useState(false);
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [localGroupName, setLocalGroupName] = useState(groupName);

  // Check if current user is a team member
  const isTeamMember = groupMembers.some(m => m.email === currentUserEmail);
  const canEdit = !readOnly && (isTeamMember || groupMembers.length === 0); // Allow editing if team is empty (new team creation)

  const handleAddMember = async () => {
    if (!newMemberEmail) {
      toast.error("Please enter an email address");
      return;
    }

    // Validate Albaha University email
    if (!newMemberEmail.endsWith('@stu.bu.edu.sa')) {
      toast.error("Please use a valid @stu.bu.edu.sa email");
      return;
    }

    // Check maximum team size (5 members)
    if (groupMembers.length >= 5) {
      toast.error("⚠️ Maximum team size is 5 members. Cannot add more members. الحد الأقصى لحجم الفريق هو 5 أعضاء");
      return;
    }

    // Check if member already exists
    if (groupMembers.some(m => m.email === newMemberEmail)) {
      toast.error("This member is already in the team");
      return;
    }

    // Allow adding self as first member (team creation), but not if team already exists
    const isAddingSelf = newMemberEmail === currentUserEmail;
    if (isAddingSelf && groupMembers.length > 0) {
      toast.error("You are already viewing this profile");
      return;
    }

    try {
      setLoading(true);
      console.log('🔍 [TeamManagement] Searching for student:', newMemberEmail);

      // Fetch student from MongoDB
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-287cd10c/students`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch students');
      }

      const data = await response.json();
      const foundStudent = data.students?.find((s: any) => s.email === newMemberEmail);

      if (!foundStudent) {
        toast.error("Student not found. Please make sure they have registered.");
        setLoading(false);
        return;
      }

      // STRICT CHECK: Verify student is not in ANY team
      // A student can only be in ONE team at a time
      if (foundStudent.groupMembers && foundStudent.groupMembers.length > 0) {
        // Build a list of all emails in the target student's team
        const targetStudentTeamEmails = foundStudent.groupMembers.map((m: any) => m.email?.toLowerCase().trim());
        
        // Build a list of all emails in our current team
        const currentTeamEmails = groupMembers.map(m => m.email?.toLowerCase().trim());
        
        // Check if there's ANY overlap - if yes, they're in the same team
        // If no overlap, they're in a DIFFERENT team (BLOCKED)
        const hasOverlap = targetStudentTeamEmails.some((email: string) => 
          currentTeamEmails.includes(email)
        );
        
        if (!hasOverlap) {
          // Student is in a DIFFERENT team - STRICTLY FORBIDDEN
          const currentTeamName = foundStudent.groupName || 'another team';
          const teamSize = foundStudent.groupMembers.length;
          console.error('❌ [TeamManagement] Student already in different team:', {
            studentEmail: newMemberEmail,
            theirTeam: currentTeamName,
            theirTeamSize: teamSize,
            theirTeamEmails: targetStudentTeamEmails
          });
          toast.error(`⚠️ Cannot add ${foundStudent.name}. They are already a member of team "${currentTeamName}" (${teamSize} ${teamSize === 1 ? 'member' : 'members'}). A student can only be in ONE team at a time.`);
          setLoading(false);
          return;
        }
        
        // If we reach here, student is already in THIS team - it's a duplicate add attempt
        console.log('ℹ️ [TeamManagement] Student already in this team, treating as duplicate');
      }

      const newMember: GroupMember = {
        id: foundStudent._id || Math.random().toString(36).substr(2, 9),
        name: foundStudent.name || 'Unknown',
        email: foundStudent.email,
        isLeader: groupMembers.length === 0,
        status: 'accepted', // Auto-accept all members
        invitedBy: currentUserEmail,
        invitedAt: new Date().toISOString()
      };

      const updatedMembers = [...groupMembers, newMember];
      onMembersUpdate(updatedMembers);
      setNewMemberEmail('');
      
      // Sync with all team members immediately
      try {
        console.log('🔄 [TeamManagement] Syncing new member with team...');
        const syncResponse = await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-287cd10c/team/sync`,
          {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${publicAnonKey}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              userId: currentUserId,
              userEmail: currentUserEmail,
              groupName: localGroupName,
              groupMembers: updatedMembers
            })
          }
        );

        const syncData = await syncResponse.json();
        
        if (syncData.success) {
          console.log('✅ [TeamManagement] Team synced successfully:', syncData.results);
          toast.success(`${foundStudent.name} added and all team members synced!`);
          setNewMemberEmail('');
        } else {
          // If sync failed due to conflict, revert the local changes
          if (syncData.conflictingMembers) {
            console.error('❌ [TeamManagement] Team conflict detected, reverting...');
            onMembersUpdate(groupMembers); // Revert to original members
            toast.error(syncData.message || 'Cannot add member: already in another team');
            setLoading(false);
            return;
          }
          console.warn('⚠️ [TeamManagement] Sync warning:', syncData.message);
          toast.warning(syncData.message || 'Member added but sync incomplete');
        }
      } catch (syncError) {
        console.error('❌ [TeamManagement] Error syncing team:', syncError);
        toast.success(`${foundStudent.name} added! (Sync pending)`);
      }
      
      setLoading(false);
      console.log('✅ [TeamManagement] Member added:', newMember);
    } catch (error) {
      console.error('❌ [TeamManagement] Error adding member:', error);
      toast.error("Failed to add member. Please try again.");
      setLoading(false);
    }
  };

  const handleRemoveMember = async (id: string) => {
    const memberToRemove = groupMembers.find(m => m.id === id);
    if (!memberToRemove) return;

    // Show confirmation when removing yourself
    if (memberToRemove.email === currentUserEmail) {
      const confirmed = window.confirm(
        "⚠️ Are you sure you want to leave the team?\n\n" +
        "This will remove you from the team and you will lose access to team data.\n\n" +
        "Press OK to confirm."
      );
      if (!confirmed) {
        return;
      }
    }

    try {
      setLoading(true);
      console.log('🗑️ [TeamManagement] Removing member:', memberToRemove.email);

      // Call team sync endpoint to remove member from all team profiles
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-287cd10c/team/remove-member`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            userId: currentUserId,
            userEmail: currentUserEmail,
            memberEmailToRemove: memberToRemove.email,
            groupMembers: groupMembers,
            groupName: localGroupName
          })
        }
      );

      const data = await response.json();

      if (data.success) {
        onMembersUpdate(data.updatedMembers);
        
        // Different message if removing yourself
        if (memberToRemove.email === currentUserEmail) {
          toast.success(`You have left the team successfully!`);
        } else {
          toast.success(`${memberToRemove.name} removed from team!`);
        }
        
        console.log('✅ [TeamManagement] Member removed and synced:', data.results);
      } else {
        throw new Error(data.message || 'Failed to remove member');
      }
    } catch (error) {
      console.error('❌ [TeamManagement] Error removing member:', error);
      
      // Different error message if removing yourself
      if (memberToRemove.email === currentUserEmail) {
        toast.error("Failed to leave the team. Please try again.");
      } else {
        toast.error("Failed to remove member. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSetLeader = async (id: string) => {
    const newLeader = groupMembers.find(m => m.id === id);
    if (!newLeader) return;

    try {
      setLoading(true);
      console.log('👑 [TeamManagement] Setting new leader:', newLeader.email);

      // Call team sync endpoint to update leader for all team members
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-287cd10c/team/update-leader`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            userId: currentUserId,
            userEmail: currentUserEmail,
            newLeaderId: id,
            groupMembers: groupMembers,
            groupName: localGroupName
          })
        }
      );

      const data = await response.json();

      if (data.success) {
        onMembersUpdate(data.updatedMembers);
        toast.success(`${newLeader.name} is now the team leader! All members synced.`);
        console.log('✅ [TeamManagement] Leader updated and synced:', data.results);
      } else {
        throw new Error(data.message || 'Failed to update leader');
      }
    } catch (error) {
      console.error('❌ [TeamManagement] Error updating leader:', error);
      toast.error("Failed to update leader. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGroupNameChange = (newName: string) => {
    setLocalGroupName(newName);
    if (onGroupNameUpdate) {
      onGroupNameUpdate(newName);
    }
  };

  return (
    <div className={`space-y-4 ${compact ? 'text-sm' : ''}`}>
      {/* Group Name */}
      {showGroupName && (
        <div className="space-y-2">
          <label className="text-sm text-slate-600 flex items-center gap-2">
            <Shield className="w-4 h-4 text-emerald-700" />
            Group Name
          </label>
          <Input
            value={localGroupName}
            onChange={(e) => handleGroupNameChange(e.target.value)}
            placeholder="Enter group name"
            disabled={!canEdit}
            className={`border-2 ${canEdit ? 'border-emerald-900/20 focus:border-emerald-700 bg-white hover:border-emerald-600' : 'border-slate-200 bg-slate-50 cursor-not-allowed'} transition-all`}
          />
        </div>
      )}

      {/* Team Members Section */}
      <div className="space-y-3">
        <label className="text-sm text-slate-600 flex items-center gap-2">
          <Users className="w-4 h-4 text-emerald-700" />
          <span>Team Members</span>
          {groupMembers.length > 0 && (
            <Badge variant="secondary" className="ml-auto bg-emerald-100 text-emerald-800 text-xs">
              {groupMembers.length} {groupMembers.length === 1 ? 'member' : 'members'}
            </Badge>
          )}
        </label>
        
        {/* Add new member - Only visible when editing */}
        {canEdit && (
          <>
            {/* Quick "Add Yourself" button when team is empty */}
            {groupMembers.length === 0 && currentUserEmail && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-3 space-y-3"
              >
                <Button
                  type="button"
                  onClick={() => {
                    setNewMemberEmail(currentUserEmail);
                    setTimeout(() => {
                      handleAddMember();
                    }, 100);
                  }}
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white shadow-lg group relative overflow-hidden"
                >
                  <motion.div
                    className="absolute inset-0 bg-white/20"
                    animate={{ x: [-100, 100] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  />
                  <Users className="w-4 h-4 mr-2 relative z-10" />
                  <span className="relative z-10">Start Your Team - Add Yourself as Leader</span>
                </Button>
                
                {/* Separator with "OR" */}
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-emerald-900/20"></div>
                  </div>
                  <div className="relative flex justify-center text-xs">
                    <span className="bg-white px-2 text-slate-500">Or add another member</span>
                  </div>
                </div>
              </motion.div>
            )}
            
            <div className="flex gap-2">
              <Input
                type="email"
                value={newMemberEmail}
                onChange={(e) => setNewMemberEmail(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && !loading) {
                    e.preventDefault();
                    handleAddMember();
                  }
                }}
                placeholder={groupMembers.length === 0 ? "Add yourself first: your-email@stu.bu.edu.sa" : "student@stu.bu.edu.sa"}
                disabled={loading || !canEdit}
                className="border-2 border-emerald-900/20 focus:border-emerald-700 bg-white hover:border-emerald-600 transition-all"
              />
              <Button
                type="button"
                onClick={handleAddMember}
                disabled={loading || !canEdit}
                className="bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white shadow-lg shrink-0"
              >
                {loading ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  >
                    <Loader2 className="w-4 h-4" />
                  </motion.div>
                ) : (
                  <Plus className="w-4 h-4" />
                )}
              </Button>
            </div>
            <p className="text-xs text-slate-500 flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              Start by adding yourself or teammates
            </p>
          </>
        )}
        
        {/* Display team members as badges */}
        <div className="flex flex-wrap gap-2 p-3 bg-gradient-to-br from-slate-50 to-emerald-50/40 rounded-lg border border-emerald-900/20 min-h-[80px]">
          {groupMembers.length > 0 ? (
            <AnimatePresence mode="popLayout">
              {groupMembers.map((member, i) => {
                return (
                  <motion.div
                    key={member.id}
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0 }}
                    transition={{ delay: i * 0.05, type: "spring" }}
                    whileHover={{ scale: canEdit ? 1.05 : (onViewMember && member.email !== currentUserEmail ? 1.05 : 1) }}
                    className="relative"
                  >
                    <Badge 
                      onClick={() => {
                        // Allow viewing member profile when not in edit mode and member is not current user
                        if (!canEdit && onViewMember && member.email !== currentUserEmail) {
                          onViewMember(member.id);
                        }
                      }}
                      className={`${
                        member.isLeader 
                          ? 'bg-gradient-to-r from-teal-700 to-cyan-700' 
                          : member.email === currentUserEmail
                          ? 'bg-gradient-to-r from-slate-700 to-slate-800'
                          : 'bg-gradient-to-r from-emerald-700 to-emerald-800'
                      } text-white shadow-md px-3 py-2 flex items-center gap-2 ${
                        canEdit 
                          ? 'cursor-pointer hover:shadow-lg pr-8' 
                          : (onViewMember && member.email !== currentUserEmail ? 'cursor-pointer hover:shadow-lg hover:scale-105' : '')
                      } transition-all border border-white/10`}
                    >
                    {/* Avatar */}
                    <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-xs backdrop-blur-sm">
                      {member.name.charAt(0).toUpperCase()}
                    </div>
                    
                    {/* Name and badges */}
                    <div className="flex items-center gap-1.5">
                      <span className="font-medium">{member.name}</span>
                      
                      {member.isLeader && (
                        <Crown className="w-3.5 h-3.5 text-amber-300" />
                      )}
                      
                      {member.email === currentUserEmail && (
                        <span className="text-xs bg-white/20 px-1.5 py-0.5 rounded backdrop-blur-sm">You</span>
                      )}
                      
                      {/* Show view icon for other members when clickable */}
                      {!canEdit && onViewMember && member.email !== currentUserEmail && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          whileHover={{ opacity: 1 }}
                        >
                          <Eye className="w-3.5 h-3.5 opacity-70" />
                        </motion.div>
                      )}
                    </div>
                    
                    {/* Actions - Only in edit mode */}
                    {canEdit && (
                      <div className="absolute -top-2 -right-2 flex gap-1">
                        {/* Crown button for non-leaders - Allow for ALL members including pending */}
                        {!member.isLeader && (
                          <motion.button
                            whileHover={{ scale: 1.15 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSetLeader(member.id);
                            }}
                            disabled={loading}
                            className="w-6 h-6 rounded-full bg-gradient-to-br from-teal-600 to-teal-700 hover:from-teal-700 hover:to-teal-800 flex items-center justify-center shadow-lg transition-colors border-2 border-white"
                            title="Make Team Leader"
                          >
                            <Crown className="w-3.5 h-3.5 text-amber-300" />
                          </motion.button>
                        )}
                        
                        {/* Remove button - Allow removing yourself (Leave team) */}
                        <motion.button
                          whileHover={{ scale: 1.15, rotate: member.email === currentUserEmail ? 0 : 90 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveMember(member.id);
                          }}
                          disabled={loading}
                          className="w-6 h-6 rounded-full bg-gradient-to-br from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 flex items-center justify-center shadow-lg transition-colors border-2 border-white"
                          title={member.email === currentUserEmail ? "Leave Team" : "Remove from Team"}
                        >
                          {member.email === currentUserEmail ? (
                            <Trash2 className="w-3.5 h-3.5 text-white" />
                          ) : (
                            <X className="w-3.5 h-3.5 text-white" />
                          )}
                        </motion.button>
                      </div>
                    )}
                    </Badge>
                    
                    {/* Tooltip on hover - show email and status */}
                    {!canEdit && (
                      <motion.div
                        initial={{ opacity: 0, y: 5 }}
                        whileHover={{ opacity: 1, y: 0 }}
                        className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xs px-2 py-1 rounded whitespace-nowrap pointer-events-none z-10 shadow-lg"
                      >
                        {member.email === currentUserEmail 
                          ? `${member.email} (You)${member.isLeader ? ' - Leader' : ''}`
                          : onViewMember 
                            ? `Click to view ${member.name}'s profile${member.isLeader ? ' (Leader)' : ''}`
                            : `${member.email}${member.isLeader ? ' (Leader)' : ''}`
                        }
                      </motion.div>
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="w-full flex flex-col items-center justify-center py-6 text-center"
            >
              <Users className="w-12 h-12 text-slate-300 mb-3" />
              <p className="text-slate-400 text-sm mb-1">
                {canEdit ? 'No team members yet' : 'No team members in this group'}
              </p>
              {canEdit && (
                <p className="text-xs text-slate-500">
                  Add yourself or teammates to start
                </p>
              )}
            </motion.div>
          )}
        </div>
        
        {/* Team member emails list - for clarity */}
        {groupMembers.length > 0 && (
          <div className="mt-2 p-3 bg-gradient-to-br from-slate-50 to-emerald-50/30 rounded-lg border border-emerald-900/20">
            <p className="text-xs text-slate-600 mb-2 flex items-center gap-1">
              <Mail className="w-3 h-3 text-emerald-700" />
              Team Member Emails:
            </p>
            <div className="space-y-1">
              {groupMembers.map((member) => {
                return (
                  <div key={member.id} className="flex items-center gap-2 text-xs text-slate-700">
                    <div className={`w-2 h-2 rounded-full ${
                      member.isLeader 
                        ? 'bg-teal-600' 
                        : member.email === currentUserEmail 
                        ? 'bg-slate-600' 
                        : 'bg-emerald-600'
                    }`} />
                    <a 
                      href={`mailto:${member.email}`}
                      className={`hover:underline hover:text-cyan-700 transition-colors ${member.isLeader ? 'font-medium' : ''}`}
                    >
                      {member.email}
                    </a>
                    {member.isLeader && <span className="text-teal-700">(Leader)</span>}
                    {member.email === currentUserEmail && <span className="text-slate-700">(You)</span>}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Info message for non-team members */}
      {!canEdit && !readOnly && groupMembers.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-3 bg-gradient-to-r from-slate-50 to-emerald-50/40 border border-slate-300 rounded-lg text-sm text-slate-800 flex items-start gap-2"
        >
          <Shield className="w-4 h-4 mt-0.5 flex-shrink-0 text-slate-600" />
          <p>You are viewing another team's profile. Only team members can manage this team.</p>
        </motion.div>
      )}
    </div>
  );
}