import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { CheckCircle, XCircle, Clock, MessageCircle, Phone, Users, Mail, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useState } from "react";
import type { Post } from "@shared/schema";

interface ApprovalDashboardProps {
  userId: string;
  userRole: string;
}

export default function ApprovalDashboard({ userId, userRole }: ApprovalDashboardProps) {
  const [expandedPost, setExpandedPost] = useState<string | null>(null);
  const [approvalNotes, setApprovalNotes] = useState<Record<string, string>>({});

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Get pending approvals (only for supervisors/managers)
  const { data: pendingApprovals = [], isLoading } = useQuery<Post[]>({
    queryKey: ['/api/approvals/pending', userId],
    enabled: userRole === 'supervisor' || userRole === 'manager',
  });

  const approvePostMutation = useMutation({
    mutationFn: async ({ postId, approved, notes }: { postId: string; approved: boolean; notes?: string }) => {
      const response = await apiRequest("POST", `/api/posts/${postId}/approve`, {
        postId,
        approved,
        notes,
        approverId: userId,
      });
      return response.json();
    },
    onSuccess: (data, variables) => {
      toast({
        title: variables.approved ? "อนุมัติโพสต์แล้ว" : "ไม่อนุมัติโพสต์",
        description: variables.approved 
          ? "โพสต์ได้รับการอนุมัติและพร้อมเผยแพร่" 
          : "โพสต์ได้รับการปฏิเสธ",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/approvals/pending'] });
      queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
      setExpandedPost(null);
      setApprovalNotes({});
    },
    onError: () => {
      toast({
        title: "เกิดข้อผิดพลาด",
        description: "ไม่สามารถดำเนินการได้",
        variant: "destructive",
      });
    },
  });

  const handleApproval = (postId: string, approved: boolean) => {
    const notes = approvalNotes[postId];
    approvePostMutation.mutate({ postId, approved, notes });
  };

  const getChannelIcon = (channel: string | null) => {
    switch (channel) {
      case 'line':
        return <MessageCircle className="h-4 w-4 text-gov-green" />;
      case 'phone':
        return <Phone className="h-4 w-4 text-gov-blue" />;
      case 'meeting':
        return <Users className="h-4 w-4 text-gov-success" />;
      case 'email':
        return <Mail className="h-4 w-4 text-gov-blue" />;
      default:
        return <FileText className="h-4 w-4 text-gov-gray-600" />;
    }
  };

  const getChannelLabel = (channel: string | null) => {
    switch (channel) {
      case 'line': return 'LINE';
      case 'phone': return 'โทรศัพท์';
      case 'meeting': return 'ประชุม';
      case 'email': return 'อีเมล';
      default: return 'ไม่ระบุ';
    }
  };

  const getCategoryBadgeColor = (category: string) => {
    switch (category) {
      case 'water': return 'bg-blue-100 text-blue-800';
      case 'tax': return 'bg-green-100 text-green-800';
      case 'event': return 'bg-purple-100 text-purple-800';
      case 'emergency': return 'bg-red-100 text-red-800';
      case 'health': return 'bg-pink-100 text-pink-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryLabel = (category: string) => {
    const categories: Record<string, string> = {
      water: "บริการน้ำประปา",
      tax: "ภาษีป้าย",
      announcement: "ประกาศทั่วไป",
      emergency: "แจ้งเหตุฉุกเฉิน",
      event: "กิจกรรมชุมชน",
      health: "สาธารณสุข",
    };
    return categories[category] || category;
  };

  if (userRole !== 'supervisor' && userRole !== 'manager') {
    return null;
  }

  if (isLoading) {
    return (
      <div className="gov-card">
        <div className="flex items-center space-x-3 mb-4">
          <Clock className="h-6 w-6 text-gov-blue" />
          <h2 className="text-xl font-semibold text-gov-text">คำขออนุมัติที่รอดำเนินการ</h2>
        </div>
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="animate-pulse p-4 border border-gov-gray-200 rounded-lg">
              <div className="h-4 bg-gov-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-gov-gray-200 rounded w-full mb-2"></div>
              <div className="h-3 bg-gov-gray-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (pendingApprovals.length === 0) {
    return (
      <div className="gov-card">
        <div className="flex items-center space-x-3 mb-4">
          <CheckCircle className="h-6 w-6 text-gov-success" />
          <h2 className="text-xl font-semibold text-gov-text">คำขออนุมัติที่รอดำเนินการ</h2>
        </div>
        <div className="text-center py-8">
          <CheckCircle className="h-16 w-16 text-gov-success mx-auto mb-4 opacity-50" />
          <p className="text-gov-gray-500">ไม่มีคำขออนุมัติที่รอดำเนินการ</p>
          <p className="text-sm text-gov-gray-400 mt-1">คำขออนุมัติใหม่จะปรากฏที่นี่</p>
        </div>
      </div>
    );
  }

  return (
    <div className="gov-card">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <Clock className="h-6 w-6 text-gov-blue" />
          <h2 className="text-xl font-semibold text-gov-text">คำขออนุมัติที่รอดำเนินการ</h2>
        </div>
        <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
          {pendingApprovals.length} รายการ
        </Badge>
      </div>

      <div className="space-y-4">
        {pendingApprovals.map((post) => (
          <Card key={post.id} className="border border-yellow-200">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Badge className={getCategoryBadgeColor(post.category)}>
                    {getCategoryLabel(post.category)}
                  </Badge>
                  <div className="flex items-center space-x-2">
                    {getChannelIcon(post.approvalChannel)}
                    <span className="text-sm text-gov-gray-600">
                      {getChannelLabel(post.approvalChannel)}
                    </span>
                  </div>
                </div>
                <span className="text-xs text-gov-gray-500">
                  {new Date(post.createdAt).toLocaleDateString('th-TH', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </span>
              </div>
            </CardHeader>
            
            <CardContent>
              <div className="mb-4">
                <p className="text-sm text-gov-text leading-relaxed line-clamp-3">
                  {post.content}
                </p>
                {post.content.length > 200 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-gov-blue p-0 h-auto mt-2"
                    onClick={() => setExpandedPost(expandedPost === post.id ? null : post.id)}
                    data-testid={`button-expand-${post.id}`}
                  >
                    {expandedPost === post.id ? 'ดูน้อยลง' : 'ดูเพิ่มเติม'}
                  </Button>
                )}
              </div>

              {expandedPost === post.id && (
                <div className="mt-4 p-4 bg-gov-gray-50 rounded-lg">
                  <p className="text-sm text-gov-text whitespace-pre-wrap mb-4">
                    {post.content}
                  </p>
                  
                  {post.approvalNotes && (
                    <div className="mb-4">
                      <p className="text-sm font-medium text-gov-text mb-2">หมายเหตุจากผู้ขอ:</p>
                      <p className="text-sm text-gov-gray-600 italic">"{post.approvalNotes}"</p>
                    </div>
                  )}

                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gov-text mb-2">
                      หมายเหตุการอนุมัติ (ไม่บังคับ)
                    </label>
                    <Textarea
                      value={approvalNotes[post.id] || ""}
                      onChange={(e) => setApprovalNotes(prev => ({
                        ...prev,
                        [post.id]: e.target.value
                      }))}
                      placeholder="ระบุหมายเหตุหรือข้อเสนอแนะ..."
                      className="gov-input resize-none min-h-[60px]"
                      data-testid={`textarea-notes-${post.id}`}
                    />
                  </div>

                  <div className="flex space-x-3">
                    <Button
                      className="gov-button-success flex-1"
                      onClick={() => handleApproval(post.id, true)}
                      disabled={approvePostMutation.isPending}
                      data-testid={`button-approve-${post.id}`}
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      อนุมัติ
                    </Button>
                    <Button
                      variant="destructive"
                      className="flex-1"
                      onClick={() => handleApproval(post.id, false)}
                      disabled={approvePostMutation.isPending}
                      data-testid={`button-reject-${post.id}`}
                    >
                      <XCircle className="w-4 h-4 mr-2" />
                      ไม่อนุมัติ
                    </Button>
                  </div>
                </div>
              )}

              {expandedPost !== post.id && (
                <div className="flex space-x-3 mt-4">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => setExpandedPost(post.id)}
                    data-testid={`button-view-details-${post.id}`}
                  >
                    ดูรายละเอียด
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}