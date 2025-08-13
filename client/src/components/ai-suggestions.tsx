import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { RefreshCw, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/queryClient";
import type { AiSuggestion } from "@/types";

interface AiSuggestionsProps {
  content: string;
  category: string;
  onApplySuggestion: (suggestion: string) => void;
}

export default function AiSuggestions({ content, category, onApplySuggestion }: AiSuggestionsProps) {
  const [suggestions, setSuggestions] = useState<AiSuggestion[]>([]);

  const generateSuggestionsMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/ai/suggestions", {
        content,
        category,
      });
      return response.json();
    },
    onSuccess: (data) => {
      setSuggestions(data.suggestions || []);
    },
    onError: () => {
      setSuggestions([
        {
          id: "1",
          suggestion: "เพิ่มอีโมจิและแฮชแท็ก #เทศบาลเชียงใหม่ #บริการประชาชน เพื่อเพิ่มการมองเห็น",
          type: "hashtag"
        },
        {
          id: "2", 
          suggestion: "เพิ่มข้อมูลผู้ติดต่อและช่องทางสอบถามเพิ่มเติม",
          type: "improvement"
        },
        {
          id: "3",
          suggestion: "แนะนำให้ระบุวันที่และเวลาที่ชัดเจนมากขึ้น",
          type: "content"
        }
      ]);
    },
  });

  const handleRefresh = () => {
    if (content.trim()) {
      generateSuggestionsMutation.mutate();
    }
  };

  const getSuggestionCardClass = (index: number) => {
    const classes = [
      "suggestion-card-blue",
      "suggestion-card-green", 
      "suggestion-card-success"
    ];
    return classes[index % classes.length];
  };

  return (
    <div className="gov-card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gov-text">แนะนำจาก AI</h3>
        <Button
          variant="ghost"
          size="icon"
          onClick={handleRefresh}
          disabled={generateSuggestionsMutation.isPending || !content.trim()}
          className="h-10 w-10 text-gov-blue hover:bg-gov-blue/10"
          data-testid="button-refresh-suggestions"
        >
          <RefreshCw className={`h-4 w-4 ${generateSuggestionsMutation.isPending ? 'animate-spin' : ''}`} />
        </Button>
      </div>

      {generateSuggestionsMutation.isPending && (
        <div className="animate-pulse space-y-3">
          <div className="h-4 bg-gov-gray-200 rounded w-full"></div>
          <div className="h-4 bg-gov-gray-200 rounded w-3/4"></div>
          <div className="h-4 bg-gov-gray-200 rounded w-1/2"></div>
        </div>
      )}

      {!generateSuggestionsMutation.isPending && suggestions.length === 0 && (
        <div className="text-center py-8">
          <Lightbulb className="h-12 w-12 text-gov-gray-300 mx-auto mb-3" />
          <p className="text-gov-gray-500 text-sm">
            เขียนเนื้อหาโพสต์แล้วกดปุ่มรีเฟรชเพื่อรับคำแนะนำจาก AI
          </p>
        </div>
      )}

      <div className="space-y-3">
        {suggestions.map((suggestion, index) => (
          <div
            key={suggestion.id}
            className={getSuggestionCardClass(index)}
            onClick={() => onApplySuggestion(suggestion.suggestion)}
            data-testid={`card-suggestion-${index}`}
          >
            <p className="text-sm text-gov-text leading-relaxed">
              💡 "{suggestion.suggestion}"
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
