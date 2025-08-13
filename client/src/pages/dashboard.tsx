import { useState } from "react";
import StatsGrid from "@/components/stats-dashboard";
import PostForm from "@/components/post-form";
import AiSuggestions from "@/components/ai-suggestions";
import TemplateLibrary from "@/components/template-library";
import ApprovalDashboard from "@/components/approval-dashboard";
import ApprovalTestPanel from "@/components/approval-test-panel";
import GovernmentServices from "@/components/government-services";
import MobileNav from "@/components/mobile-nav";
import { Bell, User, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Dashboard() {
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(['facebook', 'line']);
  const [postContent, setPostContent] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");

  // Mock user data - in real app this would come from auth context
  const currentUser = {
    id: "user-1",
    name: "นางสาวอรุณี สว่างใส",
    organization: "เทศบาลนครเชียงใหม่",
    role: "supervisor" // Can be "staff", "supervisor", or "manager"
  };

  return (
    <div className="min-h-screen bg-gov-bg text-gov-text">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gov-gray-200 sticky top-0 z-50">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gov-blue rounded-lg flex items-center justify-center">
                <Share2 className="text-white text-sm" />
              </div>
              <div>
                <h1 className="font-semibold text-lg text-gov-text font-sarabun">CSM Smart Connect</h1>
                <p className="text-xs text-gov-gray-600">ระบบโพสต์สื่อสังคมออนไลน์ อปท.</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="ghost"
                size="icon"
                className="relative h-12 w-12 hover:bg-gov-gray-100"
                data-testid="button-notifications"
              >
                <Bell className="h-5 w-5 text-gov-gray-600" />
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-gov-accent rounded-full"></span>
              </Button>
              <Button
                variant="ghost"
                className="flex items-center space-x-2 h-12 hover:bg-gov-gray-100"
                data-testid="button-profile"
              >
                <div className="w-8 h-8 bg-gov-green rounded-full flex items-center justify-center">
                  <User className="text-white text-sm" />
                </div>
                <div className="text-left hidden sm:block">
                  <p className="text-sm font-medium" data-testid="text-username">{currentUser.name}</p>
                  <p className="text-xs text-gov-gray-600" data-testid="text-organization">{currentUser.organization}</p>
                </div>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6 max-w-6xl">
        {/* Dashboard Stats */}
        <StatsGrid userId={currentUser.id} />

        {/* Test Panel for Development */}
        <div className="mb-8">
          <ApprovalTestPanel userId={currentUser.id} />
        </div>

        {/* Approval Dashboard - Only for supervisors/managers */}
        {(currentUser.role === 'supervisor' || currentUser.role === 'manager') && (
          <div className="mb-8">
            <ApprovalDashboard userId={currentUser.id} userRole={currentUser.role} />
          </div>
        )}

        {/* Post Creation Section */}
        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          {/* Post Form */}
          <div className="lg:col-span-2">
            <PostForm
              userId={currentUser.id}
              selectedPlatforms={selectedPlatforms}
              onPlatformsChange={setSelectedPlatforms}
              postContent={postContent}
              onContentChange={setPostContent}
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
            />
          </div>

          {/* AI Suggestions and Templates Sidebar */}
          <div className="space-y-6">
            <GovernmentServices
              userId={currentUser.id}
              onCreatePost={(content, category) => {
                setPostContent(content);
                setSelectedCategory(category);
              }}
            />
            
            <AiSuggestions
              content={postContent}
              category={selectedCategory}
              onApplySuggestion={(suggestion) => setPostContent(prev => prev + "\n\n" + suggestion)}
            />
            
            <TemplateLibrary
              selectedCategory={selectedCategory}
              onApplyTemplate={(content) => setPostContent(content)}
            />
          </div>
        </div>

        {/* Mobile Navigation */}
        <MobileNav />
        
        {/* Spacer for mobile navigation */}
        <div className="h-20 lg:hidden"></div>
      </main>
    </div>
  );
}
