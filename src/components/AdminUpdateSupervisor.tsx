import { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { toast } from "sonner@2.0.3";
import { Loader2, CheckCircle, XCircle, ArrowLeft } from "lucide-react";
import { projectId, publicAnonKey } from "../utils/supabase/info";

interface AdminUpdateSupervisorProps {
  onNavigateToHome?: () => void;
}

export function AdminUpdateSupervisor({ onNavigateToHome }: AdminUpdateSupervisorProps) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const updateDrHassanResearch = async () => {
    const supervisorEmail = 'haalghamdi@bu.edu.sa';
    const supervisorName = 'Dr. Hassan Abdullah Alghamdi';
    
    const researchPapers = [
      {
        title: "Integrating Emerging Technologies into Enterprise Architecture: Challenges and Opportunities",
        year: 2024,
        journal: "Research Publication"
      },
      {
        title: "Assessing the Impact of Enterprise Architecture on Digital Transformation Success: A Global Perspective",
        year: 2024,
        journal: "Research Publication"
      },
      {
        title: "Sustainability in Enterprise Architecture: From Optional to Essential",
        year: 2024,
        journal: "Research Publication"
      },
      {
        title: "Assessing the Impact of Enterprise Architecture on Digital Transformation Success: A Global Perspective. Sustainability 2024, 16, 8865",
        year: 2024,
        journal: "Sustainability Journal"
      },
      {
        title: "Enterprise Architecture Challenges and Opportunities in Higher Education Institutions: A Case Study from Saudi Arabia",
        year: 2023,
        journal: "Research Publication"
      },
      {
        title: "Evolving Adoption of eLearning Tools and Developing Online Courses: A Practical Case Study from Al-Baha University, Saudi Arabia.",
        year: 2023,
        journal: "Educational Technology Journal"
      },
      {
        title: "Towards a Framework for Elevating the Usage of eLearning Technologies in Higher Education Institutions.",
        year: 2023,
        journal: "Educational Research"
      },
      {
        title: "A service driven method for evaluating business and IT alignment",
        year: 2022,
        journal: "Business IT Journal"
      },
      {
        title: "Analysis of the fit of learning and management systems in higher education institutions: A case study from Saudi Arabia",
        year: 2022,
        journal: "Education Management"
      },
      {
        title: "Business and IT alignment in higher education sector.",
        year: 2022,
        journal: "Higher Education IT"
      },
      {
        title: "Exploration of the Significance of Cloud Computing in Managing Big Data",
        year: 2021,
        journal: "Cloud Computing Research"
      }
    ];

    const researchInterests = [
      "Enterprise Architecture",
      "Digital Transformation",
      "IT Alignment",
      "eLearning Technologies",
      "Cloud Computing",
      "Big Data Management",
      "Higher Education IT Systems",
      "Business Process Management",
      "Systems and Networks"
    ];

    setIsUpdating(true);
    setStatus('idle');

    try {
      console.log(`🔄 Updating research papers for ${supervisorName}...`);
      
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-287cd10c/supervisor/mongodb-profile`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`
          },
          body: JSON.stringify({
            email: supervisorEmail,
            name: supervisorName,
            researchPapers: researchPapers,
            researchInterests: researchInterests,
            publications: researchPapers.length
          })
        }
      );

      const data = await response.json();
      
      if (data.success) {
        console.log('✅ Successfully updated Dr. Hassan\'s research papers!');
        console.log(`📚 Added ${researchPapers.length} research papers`);
        toast.success('تم تحديث أبحاث الدكتور حسن بنجاح!', {
          description: `تم إضافة ${researchPapers.length} بحث علمي`
        });
        setStatus('success');
      } else {
        console.error('❌ Failed to update:', data.message);
        toast.error('فشل التحديث', {
          description: data.message
        });
        setStatus('error');
      }
    } catch (error) {
      console.error('❌ Error updating supervisor research:', error);
      toast.error('خطأ في الاتصال', {
        description: 'حدث خطأ أثناء تحديث البيانات'
      });
      setStatus('error');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-emerald-50 to-teal-50 flex items-center justify-center p-6">
      {onNavigateToHome && (
        <Button
          variant="ghost"
          onClick={onNavigateToHome}
          className="absolute top-6 left-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          العودة للرئيسية
        </Button>
      )}
      
      <Card className="w-full max-w-2xl mx-auto shadow-xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Update Supervisor Research Papers
          </CardTitle>
          <CardDescription>
            تحديث الأبحاث العلمية للدكتور حسن عبدالله الغامدي
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <p className="text-sm text-slate-600">
              <strong>البريد الإلكتروني:</strong> haalghamdi@bu.edu.sa
            </p>
            <p className="text-sm text-slate-600">
              <strong>الاسم:</strong> Dr. Hassan Abdullah Alghamdi
            </p>
            <p className="text-sm text-slate-600">
              <strong>عدد الأبحاث:</strong> 11 بحث علمي
            </p>
          </div>

          <div className="bg-slate-50 p-4 rounded-lg">
            <h4 className="text-sm font-medium mb-2">المجالات البحثية:</h4>
            <ul className="text-sm text-slate-600 space-y-1">
              <li>• Enterprise Architecture</li>
              <li>• Digital Transformation</li>
              <li>• IT Alignment & eLearning Technologies</li>
              <li>• Cloud Computing & Big Data Management</li>
            </ul>
          </div>

          <Button 
            onClick={updateDrHassanResearch}
            disabled={isUpdating}
            className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700"
            size="lg"
          >
            {isUpdating ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                جاري التحديث...
              </>
            ) : status === 'success' ? (
              <>
                <CheckCircle className="w-5 h-5 mr-2" />
                تم التحديث بنجاح
              </>
            ) : status === 'error' ? (
              <>
                <XCircle className="w-5 h-5 mr-2" />
                فشل التحديث - حاول مرة أخرى
              </>
            ) : (
              'تحديث الأبحاث العلمية'
            )}
          </Button>

          {status === 'success' && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
              <p className="text-sm text-emerald-800">
                ✅ تم تحديث بيانات الدكتور حسن بنجاح! يمكنك الآن رؤية الأبحاث في صفحة المشرفين.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}