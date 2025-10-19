import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { ArrowLeft, Search, Sparkles, Calendar, BookOpen, Code, Award, Building2, FileText, Eye, Users, Layers, Target, TrendingUp, Loader2, Grid3x3, Table2, ExternalLink } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "./ui/dialog";
import { ScrollArea } from "./ui/scroll-area";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { getProjects } from "../frontend/lib/api";
import { useAuth } from "../frontend/lib/auth-context";
import { InteractiveBackground } from "./Backgrounds";

interface ProjectArchiveProps {
  onBack: () => void;
  onNavigate?: (page: 'supervisors', searchTerm?: string) => void;
}

interface Project {
  _id: string;
  project_title: string;
  collage?: string;
  department?: string;
  technologies_used?: string[] | string;
  year?: number | string;
  abstract?: string;
  supervisors?: string[] | string;
  tags?: string[] | string;
  project_scope?: string;
  required_skills?: string[] | string;
  project_domain?: string;
}

// Helper function to ensure array format
const ensureArray = (value: any): string[] => {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [value];
    } catch {
      if (value.includes(',')) {
        return value.split(',').map(s => s.trim()).filter(Boolean);
      }
      return [value];
    }
  }
  return [];
};

// Smart search function
const calculateRelevanceScore = (project: Project, searchTerms: string[]): number => {
  let score = 0;
  const searchLower = searchTerms.map(term => term.toLowerCase());
  
  const matchesAny = (text: string): boolean => {
    if (!text) return false;
    const textLower = text.toLowerCase();
    return searchLower.some(term => textLower.includes(term));
  };
  
  const countMatches = (text: string): number => {
    if (!text) return 0;
    const textLower = text.toLowerCase();
    return searchLower.reduce((count, term) => {
      const escapedTerm = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escapedTerm, 'gi');
      const matches = textLower.match(regex);
      return count + (matches ? matches.length : 0);
    }, 0);
  };
  
  if (project.project_title && matchesAny(project.project_title)) {
    score += 10 * countMatches(project.project_title);
  }
  
  const titleLower = (project.project_title || '').toLowerCase();
  if (searchLower.some(term => titleLower === term)) {
    score += 20;
  }
  
  if (project.abstract && matchesAny(project.abstract)) {
    score += 5 * countMatches(project.abstract);
  }
  
  ensureArray(project.tags).forEach(tag => {
    if (matchesAny(tag)) score += 8;
  });
  
  ensureArray(project.technologies_used).forEach(tech => {
    if (matchesAny(tech)) score += 7;
  });
  
  ensureArray(project.supervisors).forEach(supervisor => {
    if (matchesAny(supervisor)) score += 6;
  });
  
  ensureArray(project.required_skills).forEach(skill => {
    if (matchesAny(skill)) score += 6;
  });
  
  if (project.project_domain && matchesAny(project.project_domain)) score += 7;
  if (project.collage && matchesAny(project.collage)) score += 4;
  if (project.department && matchesAny(project.department)) score += 5;
  if (project.project_scope && matchesAny(project.project_scope)) score += 3;
  if (project.year && matchesAny(project.year.toString())) score += 4;
  
  return score;
};

type ViewMode = 'cards' | 'table';

export function ProjectArchive({ onBack, onNavigate }: ProjectArchiveProps) {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [filteredProjects, setFilteredProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('cards');

  useEffect(() => {
    async function fetchProjects() {
      try {
        setLoading(true);
        setError(null);
        const data = await getProjects();
        
        if (data && data.length > 0) {
          setProjects(data);
          setFilteredProjects(data);
        }
      } catch (err) {
        console.error('Error fetching projects:', err);
        setError(err instanceof Error ? err.message : 'Failed to load projects');
      } finally {
        setLoading(false);
      }
    }

    fetchProjects();
  }, []);

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    
    if (!value.trim()) {
      setFilteredProjects(projects);
      return;
    }

    const searchTerms = value.trim().split(/\s+/).filter(Boolean);
    
    const scoredProjects = projects
      .map(project => ({
        project,
        score: calculateRelevanceScore(project, searchTerms)
      }))
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .map(item => item.project);
    
    setFilteredProjects(scoredProjects);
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
                  <BookOpen className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-sm text-slate-900">Project Archive</h2>
                  <p className="text-xs text-slate-600">Past Projects</p>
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
      <main className="container mx-auto px-6 lg:px-8 xl:px-12 py-12 relative z-10">
        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <Loader2 className="w-12 h-12 text-slate-700 animate-spin mx-auto mb-4" />
              <p className="text-lg text-slate-600">Loading projects from database...</p>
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
          >
            {/* Hero Section */}
            <div className="text-center mb-12 max-w-5xl mx-auto">
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.6 }}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-slate-900/10 to-cyan-900/10 text-slate-900 px-5 py-2 rounded-full mb-6 border border-slate-800/20"
              >
                <Sparkles className="w-4 h-4" />
                <span className="text-sm">Explore Past Projects</span>
              </motion.div>

              <h1 className="text-4xl md:text-5xl lg:text-6xl mb-4 bg-gradient-to-r from-slate-900 via-cyan-800 to-emerald-800 bg-clip-text text-transparent">
                Smart Project Archive
              </h1>
              <p className="text-lg text-slate-600 max-w-3xl mx-auto mb-8 leading-relaxed">
                Discover innovative graduation projects from previous years. Find inspiration, learn from past work, and understand what makes a successful project
              </p>

              {/* Search Bar */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="relative max-w-4xl mx-auto mb-8"
              >
                <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-cyan-600" />
                <Input
                  type="text"
                  placeholder="Search by title, technology, supervisor, domain, or abstract..."
                  value={searchTerm}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="pl-14 pr-6 py-7 text-lg border-2 border-slate-900/20 focus:border-slate-800 rounded-2xl bg-white/80 backdrop-blur-sm shadow-lg"
                />
              </motion.div>
            </div>

            {/* Stats Bar & View Toggle */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-between gap-6 mb-10"
            >
              {/* Projects Count - Clean Display */}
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
                    <BookOpen className="w-6 h-6 text-white" />
                  </div>
                </motion.div>
                
                {/* Count */}
                <div className="flex items-baseline gap-2">
                  <motion.span 
                    className="text-4xl font-bold bg-gradient-to-r from-slate-900 via-cyan-800 to-slate-900 bg-clip-text text-transparent"
                    key={filteredProjects.length}
                    initial={{ scale: 1.3, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.4, type: "spring", bounce: 0.5 }}
                  >
                    {filteredProjects.length}
                  </motion.span>
                  <span className="text-sm text-slate-600 font-normal">
                    Projects Found
                  </span>
                </div>
              </motion.div>

              {/* View Mode Toggle */}
              <div className="flex items-center gap-2 bg-slate-100/80 backdrop-blur-sm p-1.5 rounded-xl border-2 border-slate-900/10 shadow-sm">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setViewMode('cards')}
                  className={`${
                    viewMode === 'cards'
                      ? 'bg-white shadow-sm text-slate-900'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                  } transition-all duration-200`}
                >
                  <Grid3x3 className="w-4 h-4 mr-2" />
                  Cards
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setViewMode('table')}
                  className={`${
                    viewMode === 'table'
                      ? 'bg-white shadow-sm text-slate-900'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
                  } transition-all duration-200`}
                >
                  <Table2 className="w-4 h-4 mr-2" />
                  Table
                </Button>
              </div>
            </motion.div>

            {/* Projects Display - Card or Table */}
            {viewMode === 'cards' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                <AnimatePresence mode="popLayout">
                  {filteredProjects.map((project, index) => (
                    <motion.div
                      key={project._id}
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                      whileHover={{ scale: 1.02, y: -5 }}
                      onClick={() => setSelectedProject(project)}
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

                        <CardHeader className="relative pb-3">
                          <div className="flex items-start gap-4 mb-3">
                            <div className="w-14 h-14 bg-gradient-to-br from-slate-800 to-cyan-700 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg">
                              <FileText className="w-7 h-7 text-white" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <CardTitle className="text-base font-normal text-slate-900 group-hover:text-cyan-900 transition-colors mb-3 leading-tight line-clamp-2">
                                {project.project_title || 'Untitled Project'}
                              </CardTitle>
                              <div className="flex items-center gap-2 flex-wrap">
                                {project.year && (
                                  <Badge className="bg-slate-900/10 text-slate-800 border-slate-900/20 font-semibold">
                                    <Calendar className="w-3 h-3 mr-1" />
                                    {project.year}
                                  </Badge>
                                )}
                                {project.project_domain && (
                                  <Badge className="bg-cyan-900/10 text-cyan-800 border-cyan-900/20">
                                    {project.project_domain}
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </div>
                        </CardHeader>

                        <CardContent className="space-y-5 relative pt-0">
                          {/* Abstract Preview - Featured */}
                          {project.abstract && (
                            <div className="bg-slate-50/50 rounded-xl p-4 border border-slate-200/50">
                              <div className="flex items-center gap-2 mb-2">
                                <FileText className="w-4 h-4 text-slate-700" />
                                <span className="text-xs font-bold text-slate-700 uppercase tracking-wide">Abstract</span>
                              </div>
                              <p className="text-sm text-slate-700 line-clamp-4 leading-relaxed">
                                {project.abstract}
                              </p>
                            </div>
                          )}

                          {/* Supervisors */}
                          {ensureArray(project.supervisors).length > 0 && (
                            <div>
                              <div className="flex items-center gap-2 mb-2">
                                <Users className="w-4 h-4 text-slate-700" />
                                <span className="text-xs font-bold text-slate-700 uppercase tracking-wide">Supervisors</span>
                              </div>
                              <div className="flex flex-wrap gap-2">
                                {ensureArray(project.supervisors).map((sup, i) => (
                                  <button
                                    key={i}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      console.log("🔗 [ProjectArchive] Navigating to supervisor:", sup);
                                      if (onNavigate) {
                                        onNavigate('supervisors', sup);
                                      }
                                    }}
                                    className="inline-flex items-center gap-1 bg-slate-100 hover:bg-cyan-100 text-slate-700 hover:text-cyan-900 px-3 py-1.5 rounded-lg text-sm transition-all duration-200 border border-slate-200 hover:border-cyan-300 hover:shadow-sm group"
                                  >
                                    <Users className="w-3 h-3 group-hover:text-cyan-700" />
                                    {sup}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* View Details Button */}
                          <Button
                            className="w-full bg-gradient-to-r from-slate-800 to-cyan-700 hover:from-slate-900 hover:to-cyan-800 text-white shadow-md hover:shadow-lg transition-all duration-200"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedProject(project);
                            }}
                          >
                            <Eye className="w-4 h-4 mr-2" />
                            View Full Details
                          </Button>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="relative"
              >
                {/* Academic Table Container with Elegant Border */}
                <div className="relative">
                  {/* Decorative corner accents */}
                  <div className="absolute -top-2 -left-2 w-8 h-8 border-l-2 border-t-2 border-slate-800/30 rounded-tl-lg"></div>
                  <div className="absolute -top-2 -right-2 w-8 h-8 border-r-2 border-t-2 border-cyan-700/30 rounded-tr-lg"></div>
                  <div className="absolute -bottom-2 -left-2 w-8 h-8 border-l-2 border-b-2 border-cyan-700/30 rounded-bl-lg"></div>
                  <div className="absolute -bottom-2 -right-2 w-8 h-8 border-r-2 border-b-2 border-slate-800/30 rounded-br-lg"></div>
                  
                  <Card className="border-2 border-slate-900/20 bg-white/95 backdrop-blur-sm shadow-2xl overflow-hidden">
                    {/* Table Header with Gradient */}
                    <div className="bg-gradient-to-r from-slate-800 via-slate-700 to-cyan-800 px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white/10 backdrop-blur-sm rounded-lg flex items-center justify-center">
                          <Table2 className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h3 className="text-white text-sm font-normal tracking-wide">Academic Project Repository</h3>
                          <p className="text-slate-300 text-xs font-light">Detailed project information and statistics</p>
                        </div>
                      </div>
                    </div>

                    <ScrollArea className="h-[600px]">
                      <Table>
                        <TableHeader className="bg-gradient-to-r from-slate-50 to-cyan-50/30 sticky top-0 z-10 backdrop-blur-sm">
                          <TableRow className="border-b-2 border-slate-900/10 hover:bg-transparent">
                            <TableHead className="text-slate-700 text-xs font-medium uppercase tracking-wider text-center w-12">#</TableHead>
                            <TableHead className="text-slate-700 text-xs font-medium uppercase tracking-wider min-w-[300px]">Project Information</TableHead>
                            <TableHead className="text-slate-700 text-xs font-medium uppercase tracking-wider text-center">Year</TableHead>
                            <TableHead className="text-slate-700 text-xs font-medium uppercase tracking-wider">Domain</TableHead>
                            <TableHead className="text-slate-700 text-xs font-medium uppercase tracking-wider">Department</TableHead>
                            <TableHead className="text-slate-700 text-xs font-medium uppercase tracking-wider">Technologies</TableHead>
                            <TableHead className="text-slate-700 text-xs font-medium uppercase tracking-wider">Supervisors</TableHead>
                            <TableHead className="text-slate-700 text-xs font-medium uppercase tracking-wider text-center">Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {filteredProjects.map((project, index) => (
                            <TableRow 
                              key={project._id}
                              className="hover:bg-gradient-to-r hover:from-cyan-50/40 hover:to-slate-50/40 transition-all duration-200 border-b border-slate-100/50 group"
                            >
                              {/* Row Number with gradient circle */}
                              <TableCell className="text-center align-top pt-4">
                                <div className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-gradient-to-br from-slate-100 to-cyan-100 text-slate-700 text-xs font-normal group-hover:from-slate-200 group-hover:to-cyan-200 transition-colors">
                                  {index + 1}
                                </div>
                              </TableCell>

                              {/* Project Title & College */}
                              <TableCell className="py-4 align-top">
                                <div className="space-y-1.5">
                                  <h3 
                                    className="text-sm font-normal text-slate-900 cursor-pointer hover:text-cyan-800 transition-colors leading-snug group-hover:underline decoration-cyan-600/30"
                                    onClick={() => setSelectedProject(project)}
                                  >
                                    {project.project_title || 'Untitled Project'}
                                  </h3>
                                  {project.collage && (
                                    <p className="text-xs text-slate-500 flex items-center gap-1.5 font-light">
                                      <Building2 className="w-3 h-3 text-slate-400" />
                                      {project.collage}
                                    </p>
                                  )}
                                </div>
                              </TableCell>

                              {/* Year Badge */}
                              <TableCell className="align-top pt-4 text-center">
                                {project.year ? (
                                  <div className="inline-flex items-center gap-1 bg-slate-900/5 border border-slate-900/10 text-slate-700 px-2.5 py-1 rounded-md text-xs font-normal">
                                    <Calendar className="w-3 h-3" />
                                    {project.year}
                                  </div>
                                ) : (
                                  <span className="text-xs text-slate-400">-</span>
                                )}
                              </TableCell>

                              {/* Domain Badge */}
                              <TableCell className="align-top pt-4">
                                {project.project_domain ? (
                                  <div className="inline-flex items-center bg-gradient-to-r from-cyan-50 to-teal-50 border border-cyan-200/50 text-cyan-800 px-2.5 py-1 rounded-md text-xs font-normal">
                                    {project.project_domain}
                                  </div>
                                ) : (
                                  <span className="text-xs text-slate-400">-</span>
                                )}
                              </TableCell>

                              {/* Department */}
                              <TableCell className="text-slate-600 text-xs font-light align-top pt-4">
                                {project.department || '-'}
                              </TableCell>

                              {/* Technologies */}
                              <TableCell className="align-top pt-4">
                                <div className="flex flex-wrap gap-1 max-w-[200px]">
                                  {ensureArray(project.technologies_used).slice(0, 2).map((tech, i) => (
                                    <span key={i} className="inline-flex items-center bg-slate-50 border border-slate-200/50 text-slate-600 px-2 py-0.5 rounded text-xs font-light">
                                      {tech}
                                    </span>
                                  ))}
                                  {ensureArray(project.technologies_used).length > 2 && (
                                    <span className="inline-flex items-center bg-slate-100 border border-slate-200 text-slate-500 px-2 py-0.5 rounded text-xs font-light">
                                      +{ensureArray(project.technologies_used).length - 2}
                                    </span>
                                  )}
                                </div>
                              </TableCell>

                              {/* Supervisors */}
                              <TableCell className="align-top pt-4">
                                <div className="flex flex-wrap gap-1 max-w-[200px]">
                                  {ensureArray(project.supervisors).slice(0, 2).map((sup, i) => (
                                    <span key={i} className="inline-flex items-center gap-1 bg-slate-50 border border-slate-200/50 text-slate-600 px-2 py-0.5 rounded text-xs font-light">
                                      <Users className="w-3 h-3" />
                                      {sup}
                                    </span>
                                  ))}
                                  {ensureArray(project.supervisors).length > 2 && (
                                    <span className="inline-flex items-center bg-slate-100 border border-slate-200 text-slate-500 px-2 py-0.5 rounded text-xs font-light">
                                      +{ensureArray(project.supervisors).length - 2}
                                    </span>
                                  )}
                                </div>
                              </TableCell>

                              {/* Actions */}
                              <TableCell className="text-center align-top pt-3.5">
                                <Button
                                  size="sm"
                                  onClick={() => setSelectedProject(project)}
                                  className="bg-gradient-to-r from-slate-700 to-cyan-700 hover:from-slate-800 hover:to-cyan-800 text-white text-xs font-normal px-3 py-1.5 h-auto shadow-sm hover:shadow-md transition-all"
                                >
                                  <Eye className="w-3.5 h-3.5 mr-1.5" />
                                  View
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </ScrollArea>

                    {/* Table Footer with subtle gradient */}
                    <div className="bg-gradient-to-r from-slate-50 to-cyan-50/30 px-6 py-3 border-t border-slate-200/50">
                      <p className="text-xs text-slate-500 font-light text-center">
                        Showing {filteredProjects.length} {filteredProjects.length === 1 ? 'project' : 'projects'}
                      </p>
                    </div>
                  </Card>
                </div>
              </motion.div>
            )}



            {/* No Results */}
            {filteredProjects.length === 0 && !loading && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-12"
              >
                <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Search className="w-10 h-10 text-slate-400" />
                </div>
                <h3 className="text-xl text-slate-900 mb-2">No projects found</h3>
                <p className="text-slate-600">Try adjusting your search criteria</p>
              </motion.div>
            )}
          </motion.div>
        )}
      </main>

      {/* Project Details Modal */}
      <Dialog open={!!selectedProject} onOpenChange={() => setSelectedProject(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden bg-white">
          <DialogHeader>
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-slate-800 to-cyan-700 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <DialogTitle className="text-2xl text-slate-900 leading-tight mb-2">
                  {selectedProject?.project_title}
                </DialogTitle>
                <DialogDescription className="sr-only">
                  Full details of {selectedProject?.project_title} including abstract, supervisors, technologies, and project scope
                </DialogDescription>
                <div className="flex flex-wrap gap-2">
                  {selectedProject?.year && (
                    <Badge className="bg-slate-900/10 text-slate-700 border-slate-900/20">
                      <Calendar className="w-3 h-3 mr-1" />
                      {selectedProject.year}
                    </Badge>
                  )}
                  {selectedProject?.project_domain && (
                    <Badge className="bg-cyan-900/10 text-cyan-800 border-cyan-900/20">
                      <Target className="w-3 h-3 mr-1" />
                      {selectedProject.project_domain}
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          </DialogHeader>

          <ScrollArea className="max-h-[calc(90vh-180px)] pr-4">
            <div className="space-y-6">
              {/* Institution Info */}
              <div className="grid grid-cols-2 gap-4">
                {selectedProject?.collage && (
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                    <div className="flex items-center gap-2 mb-1">
                      <Building2 className="w-4 h-4 text-slate-600" />
                      <span className="text-xs text-slate-600">College</span>
                    </div>
                    <p className="text-slate-900">{selectedProject.collage}</p>
                  </div>
                )}
                {selectedProject?.department && (
                  <div className="bg-cyan-50/50 p-4 rounded-xl border border-cyan-200">
                    <div className="flex items-center gap-2 mb-1">
                      <Layers className="w-4 h-4 text-cyan-700" />
                      <span className="text-xs text-cyan-700">Department</span>
                    </div>
                    <p className="text-slate-900">{selectedProject.department}</p>
                  </div>
                )}
              </div>

              {/* Abstract */}
              {selectedProject?.abstract && (
                <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
                  <div className="flex items-center gap-2 mb-3">
                    <FileText className="w-5 h-5 text-slate-700" />
                    <h4 className="text-slate-900">Project Abstract</h4>
                  </div>
                  <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">
                    {selectedProject.abstract}
                  </p>
                </div>
              )}

              {/* Supervisors */}
              {ensureArray(selectedProject?.supervisors).length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Users className="w-5 h-5 text-slate-700" />
                    <h4 className="text-slate-900">Academic Supervisors</h4>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {ensureArray(selectedProject.supervisors).map((supervisor, index) => (
                      <Badge key={index} className="bg-slate-100 text-slate-900 border-slate-300 px-4 py-2">
                        {supervisor}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Required Skills */}
              {ensureArray(selectedProject?.required_skills).length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Award className="w-5 h-5 text-slate-700" />
                    <h4 className="text-slate-900">Required Skills</h4>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {ensureArray(selectedProject.required_skills).map((skill, index) => (
                      <Badge key={index} variant="outline" className="bg-cyan-50/50 text-cyan-800 border-cyan-200 px-4 py-2">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Project Scope */}
              {selectedProject?.project_scope && (
                <div className="bg-cyan-50/30 p-6 rounded-xl border border-cyan-200">
                  <div className="flex items-center gap-2 mb-3">
                    <Target className="w-5 h-5 text-cyan-700" />
                    <h4 className="text-cyan-900">Project Scope</h4>
                  </div>
                  <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">
                    {selectedProject.project_scope}
                  </p>
                </div>
              )}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
}
