import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Send, MessageCircle, Phone, Users, Mail, CheckCircle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { APPROVAL_CHANNELS, type ApprovalChannel, type User } from "@shared/schema";

interface ApprovalFormProps {
  postId?: string;
  onApprovalRequest?: () => void;
  isVisible?: boolean;
}

export default function ApprovalForm({ postId, onApprovalRequest, isVisible = false }: ApprovalFormProps) {
  const [selectedChannel, setSelectedChannel] = useState<ApprovalChannel | "">("");
  const [approvalNotes, setApprovalNotes] = useState("");
  const [selectedApprover, setSelectedApprover] = useState("");

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Get supervisors and managers for approval
  const { data: approvers = [] } = useQuery<User[]>({
    queryKey: ['/api/users/by-role', 'supervisor'],
    enabled: isVisible,
  });

  const requestApprovalMutation = useMutation({
    mutationFn: async () => {
      if (!postId) throw new Error("Post ID is required");
      
      const response = await apiRequest("POST", `/api/posts/${postId}/request-approval`, {
        approvalChannel: selectedChannel,
        approvalNotes,
        approverId: selectedApprover || undefined,
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "ส่งคำขออนุมัติแล้ว",
        description: `คำขอได้ถูกส่งผ่าน ${APPROVAL_CHANNELS[selectedChannel as ApprovalChannel]} แล้ว`,
      });
      queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
      queryClient.invalidateQueries({ queryKey: ['/api/stats'] });
      if (onApprovalRequest) onApprovalRequest();
      // Reset form
      setSelectedChannel("");
      setApprovalNotes("");
      setSelectedApprover("");
    },
    onError: () => {
      toast({
        title: "เกิดข้อผิดพลาด",
        description: "ไม่สามารถส่งคำขออนุมัติได้",
        variant: "destructive",
      });
    },
  });

  const handleSubmitApproval = () => {
    if (!selectedChannel) {
      toast({
        title: "กรุณาเลือกช่องทางการอนุมัติ",
        variant: "destructive",
      });
      return;
    }

    requestApprovalMutation.mutate();
  };

  const getChannelIcon = (channel: ApprovalChannel) => {
    switch (channel) {
      case 'line':
        return <MessageCircle className="h-4 w-4" />;
      case 'phone':
        return <Phone className="h-4 w-4" />;
      case 'meeting':
        return <Users className="h-4 w-4" />;
      case 'email':
        return <Mail className="h-4 w-4" />;
      default:
        return <Send className="h-4 w-4" />;
    }
  };

  const getChannelColor = (channel: ApprovalChannel) => {
    switch (channel) {
      case 'line':
        return 'text-gov-green bg-gov-green/10 border-gov-green/20';
      case 'phone':
        return 'text-gov-blue bg-gov-blue/10 border-gov-blue/20';
      case 'meeting':
        return 'text-gov-success bg-gov-success/10 border-gov-success/20';
      case 'email':
        return 'text-gov-blue bg-gov-blue/10 border-gov-blue/20';
      default:
        return 'text-gov-gray-600 bg-gov-gray-100 border-gov-gray-200';
    }
  };

  if (!isVisible) return null;

  return (
    <div className="gov-card border-2 border-yellow-200 bg-yellow-50">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gov-text">ขออนุมัติการเผยแพร่</h3>
        <div className="px-3 py-1 bg-yellow-100 text-yellow-800 text-xs font-medium rounded-full">
          รออนุมัติ
        </div>
      </div>

      <div className="space-y-4">
        {/* Approval Channel Selection */}
        <div>
          <Label className="block text-sm font-medium text-gov-text mb-3">เลือกช่องทางการติดต่อขออนุมัติ</Label>
          <div className="grid grid-cols-2 gap-3">
            {Object.entries(APPROVAL_CHANNELS).map(([key, label]) => (
              <Button
                key={key}
                variant="outline"
                className={`flex items-center justify-center p-4 h-auto ${
                  selectedChannel === key ? getChannelColor(key as ApprovalChannel) : 'border-gov-gray-300'
                } transition-all`}
                onClick={() => setSelectedChannel(key as ApprovalChannel)}
                data-testid={`button-channel-${key}`}
              >
                <div className="flex flex-col items-center space-y-2">
                  {getChannelIcon(key as ApprovalChannel)}
                  <span className="text-sm font-medium">{label}</span>
                  {selectedChannel === key && (
                    <CheckCircle className="h-3 w-3 text-gov-success" />
                  )}
                </div>
              </Button>
            ))}
          </div>
        </div>

        {/* Approver Selection */}
        {approvers.length > 0 && (
          <div>
            <Label className="block text-sm font-medium text-gov-text mb-2">เลือกผู้อนุมัติ (ไม่บังคับ)</Label>
            <Select value={selectedApprover} onValueChange={setSelectedApprover}>
              <SelectTrigger className="gov-input" data-testid="select-approver">
                <SelectValue placeholder="เลือกผู้บังคับบัญชาที่จะขออนุมัติ" />
              </SelectTrigger>
              <SelectContent>
                {approvers.map((approver) => (
                  <SelectItem key={approver.id} value={approver.id}>
                    {approver.name} - {approver.organization}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Approval Notes */}
        <div>
          <Label className="block text-sm font-medium text-gov-text mb-2">หมายเหตุเพิ่มเติม</Label>
          <Textarea
            value={approvalNotes}
            onChange={(e) => setApprovalNotes(e.target.value)}
            placeholder="ระบุรายละเอียดเพิ่มเติมหรือข้อความที่ต้องการแจ้งผู้อนุมัติ..."
            className="gov-input resize-none min-h-[80px]"
            data-testid="textarea-approval-notes"
          />
        </div>

        {/* Channel-specific Information */}
        {selectedChannel && (
          <div className={`p-3 rounded-lg border ${getChannelColor(selectedChannel)}`}>
            <div className="flex items-start space-x-2">
              {getChannelIcon(selectedChannel)}
              <div className="text-sm">
                {selectedChannel === 'line' && (
                  <div>
                    <p className="font-medium">การขออนุมัติผ่าน LINE</p>
                    <p className="text-xs mt-1">ระบบจะส่งข้อความไปยัง LINE ของผู้บังคับบัญชาพร้อมลิงก์สำหรับอนุมัติ</p>
                  </div>
                )}
                {selectedChannel === 'phone' && (
                  <div>
                    <p className="font-medium">การขออนุมัติทางโทรศัพท์</p>
                    <p className="text-xs mt-1">โทรขออนุมัติและแจ้งรหัสอ้างอิงโพสต์: #{postId?.slice(-6).toUpperCase()}</p>
                  </div>
                )}
                {selectedChannel === 'meeting' && (
                  <div>
                    <p className="font-medium">การขออนุมัติในการประชุม</p>
                    <p className="text-xs mt-1">นำเสนอในการประชุมและรอการอนุมัติจากผู้บังคับบัญชา</p>
                  </div>
                )}
                {selectedChannel === 'email' && (
                  <div>
                    <p className="font-medium">การขออนุมัติทางอีเมล</p>
                    <p className="text-xs mt-1">ส่งอีเมลขออนุมัติพร้อมเนื้อหาโพสต์และลิงก์สำหรับตอบกลับ</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Submit Button */}
        <Button
          className="gov-button-primary w-full"
          onClick={handleSubmitApproval}
          disabled={requestApprovalMutation.isPending || !selectedChannel}
          data-testid="button-submit-approval"
        >
          <Send className="w-4 h-4 mr-2" />
          {requestApprovalMutation.isPending ? "กำลังส่งคำขอ..." : "ส่งคำขออนุมัติ"}
        </Button>
      </div>
    </div>
  );
}