import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Save, Eye, Send, Upload, Calendar, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import ApprovalForm from "@/components/approval-form";
import type { PostFormData, PlatformConfig } from "@/types";

interface PostFormProps {
  userId: string;
  selectedPlatforms: string[];
  onPlatformsChange: (platforms: string[]) => void;
  postContent: string;
  onContentChange: (content: string) => void;
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
}

const platforms: PlatformConfig[] = [
  {
    id: 'facebook',
    name: 'Facebook',
    icon: 'fab fa-facebook',
    color: 'gov-blue',
    connected: true,
  },
  {
    id: 'line',
    name: 'LINE',
    icon: 'fab fa-line',
    color: 'gov-green',
    connected: true,
  },
];

const categories = [
  { value: "water", label: "บริการน้ำประปา" },
  { value: "tax", label: "ภาษีป้าย" },
  { value: "announcement", label: "ประกาศทั่วไป" },
  { value: "emergency", label: "แจ้งเหตุฉุกเฉิน" },
  { value: "event", label: "กิจกรรมชุมชน" },
  { value: "health", label: "สาธารณสุข" },
];

export default function PostForm({
  userId,
  selectedPlatforms,
  onPlatformsChange,
  postContent,
  onContentChange,
  selectedCategory,
  onCategoryChange,
}: PostFormProps) {
  const [isScheduled, setIsScheduled] = useState(false);
  const [scheduleDate, setScheduleDate] = useState("");
  const [scheduleTime, setScheduleTime] = useState("");
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [needsApproval, setNeedsApproval] = useState(false);
  const [currentPostId, setCurrentPostId] = useState<string | null>(null);
  const [showApprovalForm, setShowApprovalForm] = useState(false);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createPostMutation = useMutation({
    mutationFn: async (data: PostFormData) => {
      const response = await apiRequest("POST", "/api/posts", {
        ...data,
        userId,
      });
      return response.json();
    },
    onSuccess: (newPost) => {
      if (needsApproval) {
        setCurrentPostId(newPost.id);
        setShowApprovalForm(true);
        toast({
          title: "บันทึกโพสต์สำเร็จ",
          description: "กรุณาส่งคำขออนุมัติเพื่อเผยแพร่โพสต์",
        });
      } else {
        toast({
          title: "บันทึกโพสต์สำเร็จ",
          description: "โพสต์ของคุณได้รับการบันทึกแล้ว",
        });
      }
      queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
    },
    onError: () => {
      toast({
        title: "เกิดข้อผิดพลาด",
        description: "ไม่สามารถบันทึกโพสต์ได้",
        variant: "destructive",
      });
    },
  });

  const publishPostMutation = useMutation({
    mutationFn: async (postId: string) => {
      const response = await apiRequest("POST", `/api/posts/${postId}/publish`);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "โพสต์สำเร็จ!",
        description: "ข้อความของคุณได้รับการเผยแพร่แล้ว",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
      queryClient.invalidateQueries({ queryKey: ['/api/stats'] });
      // Reset form
      onContentChange("");
      onCategoryChange("");
      setMediaFile(null);
    },
    onError: () => {
      toast({
        title: "เกิดข้อผิดพลาด",
        description: "ไม่สามารถโพสต์ได้ กรุณาลองใหม่อีกครั้ง",
        variant: "destructive",
      });
    },
  });

  const togglePlatform = (platformId: string) => {
    if (selectedPlatforms.includes(platformId)) {
      onPlatformsChange(selectedPlatforms.filter(p => p !== platformId));
    } else {
      onPlatformsChange([...selectedPlatforms, platformId]);
    }
  };

  const handleSaveAsDraft = () => {
    if (!postContent.trim()) {
      toast({
        title: "กรุณาใส่เนื้อหาโพสต์",
        variant: "destructive",
      });
      return;
    }

    const scheduledAt = isScheduled && scheduleDate && scheduleTime
      ? new Date(`${scheduleDate}T${scheduleTime}`)
      : undefined;

    createPostMutation.mutate({
      content: postContent,
      platforms: selectedPlatforms,
      category: selectedCategory,
      scheduledAt,
      isScheduled,
    });
  };

  const handleRequestApproval = () => {
    if (!postContent.trim()) {
      toast({
        title: "กรุณาใส่เนื้อหาโพสต์",
        variant: "destructive",
      });
      return;
    }

    const scheduledAt = isScheduled && scheduleDate && scheduleTime
      ? new Date(`${scheduleDate}T${scheduleTime}`)
      : undefined;

    setNeedsApproval(true);
    createPostMutation.mutate({
      content: postContent,
      platforms: selectedPlatforms,
      category: selectedCategory,
      scheduledAt,
      isScheduled,
    });
  };

  const handlePublish = async () => {
    if (!postContent.trim()) {
      toast({
        title: "กรุณาใส่เนื้อหาโพสต์",
        variant: "destructive",
      });
      return;
    }

    if (selectedPlatforms.length === 0) {
      toast({
        title: "กรุณาเลือกแพลตฟอร์ม",
        variant: "destructive",
      });
      return;
    }

    try {
      // First create the post
      const scheduledAt = isScheduled && scheduleDate && scheduleTime
        ? new Date(`${scheduleDate}T${scheduleTime}`)
        : undefined;

      const createResponse = await apiRequest("POST", "/api/posts", {
        content: postContent,
        platforms: selectedPlatforms,
        category: selectedCategory,
        scheduledAt,
        userId,
      });

      const newPost = await createResponse.json();

      // Then publish it
      publishPostMutation.mutate(newPost.id);
    } catch (error) {
      toast({
        title: "เกิดข้อผิดพลาด",
        description: "ไม่สามารถสร้างโพสต์ได้",
        variant: "destructive",
      });
    }
  };

  const characterCount = postContent.length;
  const maxCharacters = 2000;

  return (
    <div className="gov-card">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gov-text">สร้างโพสต์ใหม่</h2>
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gov-gray-600">สถานะ:</span>
          <span className="px-2 py-1 bg-gov-success/10 text-gov-success text-xs font-medium rounded-full">
            พร้อมใช้งาน
          </span>
        </div>
      </div>

      {/* Platform Selection */}
      <div className="mb-6">
        <Label className="block text-sm font-medium text-gov-text mb-3">เลือกแพลตฟอร์ม</Label>
        <div className="grid grid-cols-2 gap-3">
          {platforms.map((platform) => (
            <Button
              key={platform.id}
              variant="outline"
              className={`platform-card-${platform.id} ${
                selectedPlatforms.includes(platform.id) ? '' : 'opacity-50'
              }`}
              onClick={() => togglePlatform(platform.id)}
              data-testid={`button-platform-${platform.id}`}
            >
              <div className="flex items-center space-x-3">
                <i className={`${platform.icon} text-2xl text-${platform.color}`}></i>
                <div className="text-left">
                  <p className="font-medium text-gov-text">{platform.name}</p>
                  <p className="text-xs text-gov-gray-600">เชื่อมต่อแล้ว</p>
                </div>
                {selectedPlatforms.includes(platform.id) && (
                  <i className="fas fa-check-circle text-gov-success ml-2"></i>
                )}
              </div>
            </Button>
          ))}
        </div>
      </div>

      {/* Category Selection */}
      <div className="mb-6">
        <Label className="block text-sm font-medium text-gov-text mb-3">หมวดหมู่การบริการ</Label>
        <Select value={selectedCategory} onValueChange={onCategoryChange}>
          <SelectTrigger className="gov-input" data-testid="select-category">
            <SelectValue placeholder="เลือกหมวดหมู่" />
          </SelectTrigger>
          <SelectContent>
            {categories.map((category) => (
              <SelectItem key={category.value} value={category.value}>
                {category.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Post Content */}
      <div className="mb-6">
        <Label className="block text-sm font-medium text-gov-text mb-3">เนื้อหาโพสต์</Label>
        <div className="relative">
          <Textarea
            value={postContent}
            onChange={(e) => onContentChange(e.target.value)}
            placeholder="เขียนข้อความที่ต้องการโพสต์..."
            className="gov-input resize-none min-h-[150px]"
            maxLength={maxCharacters}
            data-testid="textarea-content"
          />
          <div className="absolute bottom-3 right-3 text-xs text-gov-gray-500">
            <span className={characterCount > 1800 ? 'text-red-500 font-medium' : 
                          characterCount > 1500 ? 'text-yellow-600' : ''}>
              {characterCount}
            </span>
            /{maxCharacters} ตัวอักษร
          </div>
        </div>
      </div>

      {/* Media Upload */}
      <div className="mb-6">
        <Label className="block text-sm font-medium text-gov-text mb-3">อัพโหลดสื่อ</Label>
        <div className="border-2 border-dashed border-gov-gray-300 rounded-xl p-8 text-center hover:border-gov-blue transition-colors">
          <div className="w-16 h-16 bg-gov-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Upload className="h-8 w-8 text-gov-gray-600" />
          </div>
          <p className="text-gov-gray-600 mb-2">ลากไฟล์มาวางหรือคลิกเพื่อเลือก</p>
          <p className="text-xs text-gov-gray-500 mb-3">รองรับ JPG, PNG, GIF, MP4 (ไม่เกิน 50MB)</p>
          <Input
            type="file"
            accept="image/*,video/*"
            onChange={(e) => setMediaFile(e.target.files?.[0] || null)}
            className="hidden"
            id="media-upload"
            data-testid="input-media"
          />
          <Button
            variant="outline"
            asChild
            className="gov-button-secondary"
            data-testid="button-select-file"
          >
            <label htmlFor="media-upload" className="cursor-pointer">
              เลือกไฟล์
            </label>
          </Button>
        </div>
        
        {mediaFile && (
          <div className="mt-4">
            <div className="relative inline-block">
              <div className="w-32 h-24 bg-gov-gray-200 rounded-lg border border-gov-gray-200 flex items-center justify-center">
                <span className="text-xs text-gov-gray-600">{mediaFile.name}</span>
              </div>
              <Button
                variant="destructive"
                size="icon"
                className="absolute -top-2 -right-2 w-6 h-6 rounded-full text-xs"
                onClick={() => setMediaFile(null)}
                data-testid="button-remove-media"
              >
                <i className="fas fa-times"></i>
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Scheduling Options */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-3">
          <Label className="text-sm font-medium text-gov-text">ตั้งเวลาโพสต์</Label>
          <Switch
            checked={isScheduled}
            onCheckedChange={setIsScheduled}
            data-testid="switch-schedule"
          />
        </div>
        
        <div className={`grid grid-cols-2 gap-3 transition-opacity ${isScheduled ? '' : 'opacity-50'}`}>
          <Input
            type="date"
            value={scheduleDate}
            onChange={(e) => setScheduleDate(e.target.value)}
            className="gov-input"
            disabled={!isScheduled}
            data-testid="input-schedule-date"
          />
          <Input
            type="time"
            value={scheduleTime}
            onChange={(e) => setScheduleTime(e.target.value)}
            className="gov-input"
            disabled={!isScheduled}
            data-testid="input-schedule-time"
          />
        </div>
      </div>

      {/* Approval Options */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <Label className="text-sm font-medium text-gov-text">ขออนุมัติก่อนเผยแพร่</Label>
          <Switch
            checked={needsApproval}
            onCheckedChange={setNeedsApproval}
            data-testid="switch-approval"
          />
        </div>
        
        {needsApproval && (
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-start space-x-2">
              <CheckCircle className="h-4 w-4 text-blue-600 mt-0.5" />
              <div className="text-sm">
                <p className="font-medium text-blue-900">โพสต์จะถูกส่งไปขออนุมัติ</p>
                <p className="text-blue-700 mt-1">
                  หลังจากบันทึกโพสต์แล้ว คุณจะสามารถเลือกช่องทางการติดต่อผู้บังคับบัญชาเพื่อขออนุมัติ
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Button
          variant="outline"
          className="gov-button-secondary flex-1"
          onClick={handleSaveAsDraft}
          disabled={createPostMutation.isPending || needsApproval}
          data-testid="button-save-draft"
        >
          <Save className="w-4 h-4 mr-2" />
          บันทึกแบบร่าง
        </Button>
        
        {needsApproval ? (
          <Button
            className="gov-button-primary flex-1"
            onClick={handleRequestApproval}
            disabled={createPostMutation.isPending}
            data-testid="button-request-approval"
          >
            <CheckCircle className="w-4 h-4 mr-2" />
            {createPostMutation.isPending ? "กำลังบันทึก..." : "ส่งขออนุมัติ"}
          </Button>
        ) : (
          <>
            <Button
              variant="secondary"
              className="flex-1 bg-gov-gray-600 text-white hover:bg-gov-gray-800"
              disabled
              data-testid="button-preview"
            >
              <Eye className="w-4 h-4 mr-2" />
              ดูตัวอย่าง
            </Button>
            <Button
              className="gov-button-primary flex-1"
              onClick={handlePublish}
              disabled={publishPostMutation.isPending || createPostMutation.isPending}
              data-testid="button-publish"
            >
              <Send className="w-4 h-4 mr-2" />
              {publishPostMutation.isPending ? "กำลังโพสต์..." : "โพสต์เลย"}
            </Button>
          </>
        )}
      </div>

      {/* Approval Form */}
      {showApprovalForm && currentPostId && (
        <div className="mt-6">
          <ApprovalForm
            postId={currentPostId}
            isVisible={showApprovalForm}
            onApprovalRequest={() => {
              setShowApprovalForm(false);
              setCurrentPostId(null);
              setNeedsApproval(false);
              // Reset form
              onContentChange("");
              onCategoryChange("");
              setMediaFile(null);
            }}
          />
        </div>
      )}
    </div>
  );
}
