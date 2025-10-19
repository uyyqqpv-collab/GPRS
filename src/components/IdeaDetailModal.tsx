import { motion } from "motion/react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Separator } from "./ui/separator";
import { 
  FileText, 
  Calendar, 
  BarChart, 
  Download,
  Tag,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  X
} from "lucide-react";

interface IdeaDetailModalProps {
  idea: {
    id: string;
    title: string;
    date: string;
    status: string;
    score: number;
    keywords: string[];
    description?: string;
    strengths?: string[];
    improvements?: string[];
    recommendedSupervisors?: string[];
  } | null;
  isOpen: boolean;
  onClose: () => void;
}

export function IdeaDetailModal({ idea, isOpen, onClose }: IdeaDetailModalProps) {
  if (!idea) return null;

  const handleExport = () => {
    const dataStr = JSON.stringify(idea, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `idea-${idea.id}-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto bg-white/95 backdrop-blur-xl border-2 border-emerald-900/20">
        <DialogHeader>
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3 flex-1">
              <motion.div 
                className="w-14 h-14 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 flex items-center justify-center text-white shadow-lg flex-shrink-0"
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <FileText className="w-7 h-7" />
              </motion.div>
              <div className="flex-1">
                <DialogTitle className="text-2xl bg-gradient-to-r from-emerald-900 to-teal-700 bg-clip-text text-transparent mb-2">
                  {idea.title}
                </DialogTitle>
                <DialogDescription className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    {new Date(idea.date).toLocaleDateString('en-US', { 
                      month: 'long', 
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </span>
                  <span className="w-1 h-1 bg-slate-400 rounded-full" />
                  <Badge className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white">
                    {idea.status}
                  </Badge>
                </DialogDescription>
              </div>
            </div>
            
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                onClick={handleExport}
                variant="outline"
                size="sm"
                className="border-emerald-300 text-emerald-700 hover:bg-emerald-50"
              >
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </motion.div>
          </div>
        </DialogHeader>

        <Separator className="my-6 bg-gradient-to-r from-transparent via-emerald-900/30 to-transparent" />

        <div className="space-y-6">
          {/* Score Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-6 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl border-2 border-emerald-200"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-emerald-600 to-teal-600 flex items-center justify-center text-white shadow-md">
                  <BarChart className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm text-slate-600">Analysis Score</p>
                  <p className="text-2xl text-emerald-900">{idea.score}%</p>
                </div>
              </div>
              <motion.div
                className="w-24 h-24 rounded-full bg-white shadow-lg flex items-center justify-center relative"
              >
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="48"
                    cy="48"
                    r="40"
                    stroke="#e5e7eb"
                    strokeWidth="8"
                    fill="none"
                  />
                  <motion.circle
                    cx="48"
                    cy="48"
                    r="40"
                    stroke="url(#gradient)"
                    strokeWidth="8"
                    fill="none"
                    strokeLinecap="round"
                    initial={{ strokeDasharray: `0 ${2 * Math.PI * 40}` }}
                    animate={{ strokeDasharray: `${(idea.score / 100) * 2 * Math.PI * 40} ${2 * Math.PI * 40}` }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                  />
                  <defs>
                    <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#10b981" />
                      <stop offset="100%" stopColor="#0d9488" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <TrendingUp className="w-8 h-8 text-emerald-600" />
                </div>
              </motion.div>
            </div>
          </motion.div>

          {/* Keywords Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="flex items-center gap-2 mb-3">
              <Tag className="w-5 h-5 text-emerald-700" />
              <h3 className="text-lg text-emerald-900">Keywords</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {idea.keywords.map((keyword, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.2 + i * 0.05 }}
                  whileHover={{ scale: 1.1, y: -2 }}
                >
                  <Badge className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-3 py-1.5">
                    {keyword}
                  </Badge>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Description */}
          {idea.description && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="p-4 bg-slate-50 rounded-xl border border-slate-200"
            >
              <h3 className="text-lg text-slate-900 mb-2">Description</h3>
              <p className="text-slate-700 leading-relaxed">{idea.description}</p>
            </motion.div>
          )}

          {/* Strengths */}
          {idea.strengths && idea.strengths.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle className="w-5 h-5 text-emerald-700" />
                <h3 className="text-lg text-emerald-900">Strengths</h3>
              </div>
              <div className="space-y-2">
                {idea.strengths.map((strength, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 + i * 0.1 }}
                    className="flex items-start gap-3 p-3 bg-emerald-50 rounded-lg border border-emerald-200"
                  >
                    <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <p className="text-emerald-900">{strength}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Areas for Improvement */}
          {idea.improvements && idea.improvements.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <div className="flex items-center gap-2 mb-3">
                <AlertCircle className="w-5 h-5 text-amber-700" />
                <h3 className="text-lg text-amber-900">Areas for Improvement</h3>
              </div>
              <div className="space-y-2">
                {idea.improvements.map((improvement, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 + i * 0.1 }}
                    className="flex items-start gap-3 p-3 bg-amber-50 rounded-lg border border-amber-200"
                  >
                    <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    <p className="text-amber-900">{improvement}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Recommended Supervisors */}
          {idea.recommendedSupervisors && idea.recommendedSupervisors.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="p-4 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl border-2 border-purple-200"
            >
              <h3 className="text-lg text-purple-900 mb-3">Recommended Supervisors</h3>
              <div className="space-y-2">
                {idea.recommendedSupervisors.map((supervisor, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.6 + i * 0.1 }}
                    whileHover={{ scale: 1.02 }}
                    className="p-3 bg-white rounded-lg border border-purple-200 text-purple-900"
                  >
                    {supervisor}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
