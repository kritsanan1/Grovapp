import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import type { Template } from "@shared/schema";

interface TemplateLibraryProps {
  selectedCategory?: string;
  onApplyTemplate: (content: string) => void;
}

export default function TemplateLibrary({ selectedCategory, onApplyTemplate }: TemplateLibraryProps) {
  const queryClient = useQueryClient();

  const { data: templates = [], isLoading } = useQuery<Template[]>({
    queryKey: ['/api/templates', selectedCategory],
    enabled: true,
  });

  const applyTemplateMutation = useMutation({
    mutationFn: async (templateId: string) => {
      const response = await apiRequest("POST", `/api/templates/${templateId}/apply`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/templates'] });
    },
  });

  const handleApplyTemplate = (template: Template) => {
    applyTemplateMutation.mutate(template.id);
    onApplyTemplate(template.content);
  };

  const getIconColorClass = (category: string) => {
    switch (category) {
      case 'water':
        return 'text-gov-blue';
      case 'tax':
        return 'text-gov-green';
      case 'event':
        return 'text-gov-success';
      default:
        return 'text-gov-blue';
    }
  };

  const getIconBgClass = (category: string) => {
    switch (category) {
      case 'water':
        return 'bg-gov-blue/10';
      case 'tax':
        return 'bg-gov-green/10';
      case 'event':
        return 'bg-gov-success/10';
      default:
        return 'bg-gov-blue/10';
    }
  };

  const getHoverColorClass = (category: string) => {
    switch (category) {
      case 'water':
        return 'group-hover:text-gov-blue';
      case 'tax':
        return 'group-hover:text-gov-green';
      case 'event':
        return 'group-hover:text-gov-success';
      default:
        return 'group-hover:text-gov-blue';
    }
  };

  if (isLoading) {
    return (
      <div className="gov-card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gov-text">เทมเพลต</h3>
        </div>
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="animate-pulse p-3 border border-gov-gray-200 rounded-lg">
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-gov-gray-200 rounded-lg"></div>
                <div className="flex-1">
                  <div className="h-4 bg-gov-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-gov-gray-200 rounded w-full"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const filteredTemplates = selectedCategory 
    ? templates.filter(t => t.category === selectedCategory)
    : templates;

  return (
    <div className="gov-card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gov-text">เทมเพลต</h3>
        <Button
          variant="ghost"
          className="text-gov-blue hover:text-gov-blue-dark text-sm font-medium"
          data-testid="button-show-all-templates"
        >
          ดูทั้งหมด
        </Button>
      </div>

      {filteredTemplates.length === 0 && (
        <div className="text-center py-8">
          <p className="text-gov-gray-500 text-sm">
            {selectedCategory ? 'ไม่มีเทมเพลตสำหรับหมวดหมู่นี้' : 'ไม่มีเทมเพลต'}
          </p>
        </div>
      )}

      <div className="space-y-3">
        {filteredTemplates.slice(0, 3).map((template) => (
          <div
            key={template.id}
            className="group p-3 border border-gov-gray-200 rounded-lg hover:border-gov-blue cursor-pointer transition-all"
            onClick={() => handleApplyTemplate(template)}
            data-testid={`card-template-${template.id}`}
          >
            <div className="flex items-start space-x-3">
              <div className={`w-8 h-8 ${getIconBgClass(template.category)} rounded-lg flex items-center justify-center flex-shrink-0`}>
                <i className={`${template.icon} ${getIconColorClass(template.category)} text-sm`}></i>
              </div>
              <div className="flex-1">
                <h4 className={`font-medium text-sm text-gov-text ${getHoverColorClass(template.category)} transition-colors`}>
                  {template.title}
                </h4>
                <p className="text-xs text-gov-gray-600 mt-1">
                  {template.description}
                </p>
                {template.usageCount > 0 && (
                  <p className="text-xs text-gov-gray-500 mt-1">
                    ใช้งาน {template.usageCount} ครั้ง
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
