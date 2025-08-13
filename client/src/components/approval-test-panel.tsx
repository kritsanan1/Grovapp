import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Users, CheckCircle, Clock, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface ApprovalTestPanelProps {
  userId: string;
}

export default function ApprovalTestPanel({ userId }: ApprovalTestPanelProps) {
  const [selectedRole, setSelectedRole] = useState<string>("supervisor");
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createTestPostMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/posts", {
        content: `🚰 ประกาศจากเทศบาลนครเชียงใหม่

การปรับปรุงระบบน้ำประปาในเขตพื้นที่
📅 วันที่ ${new Date().toLocaleDateString('th-TH')}
⏰ เวลา 09:00 - 16:00 น.

พื้นที่ที่ได้รับผลกระทบ:
• ถนนนิมมานเหมินท์
• ถนนห้วยแก้ว  
• ถนนสุเทพ

ขออภัยในความไม่สะดวก 🙏

#บริการประชาชน #น้ำประปา #เชียงใหม่`,
        platforms: ["facebook", "line"],
        category: "water",
        userId: "user-4", // Staff user who needs approval
      });
      return response.json();
    },
    onSuccess: async (newPost) => {
      // Automatically request approval
      await apiRequest("POST", `/api/posts/${newPost.id}/request-approval`, {
        approvalChannel: "line",
        approvalNotes: "กรุณาตรวจสอบข้อมูลการปรับปรุงน้ำประปาและอนุมัติเผยแพร่",
        approverId: userId,
      });
      
      toast({
        title: "สร้างโพสต์ทดสอบสำเร็จ",
        description: "โพสต์ได้ถูกส่งขออนุมัติแล้ว",
      });
      
      queryClient.invalidateQueries({ queryKey: ['/api/approvals/pending'] });
      queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
    },
    onError: () => {
      toast({
        title: "เกิดข้อผิดพลาด",
        description: "ไม่สามารถสร้างโพสต์ทดสอบได้",
        variant: "destructive",
      });
    },
  });

  const switchUserRoleMutation = useMutation({
    mutationFn: async (role: string) => {
      // This would normally update the user's role in the database
      // For demo purposes, we'll just show the UI change
      return { role };
    },
    onSuccess: () => {
      toast({
        title: "เปลี่ยนบทบาทผู้ใช้",
        description: `ตอนนี้คุณเป็น ${selectedRole === 'supervisor' ? 'ผู้บังคับบัญชา' : selectedRole === 'manager' ? 'ผู้จัดการ' : 'เจ้าหน้าที่'}`,
      });
      
      // Refresh the page to show different UI based on role
      window.location.reload();
    },
  });

  return (
    <Card className="border-blue-200 bg-blue-50">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2 text-blue-900">
          <Users className="h-5 w-5" />
          <span>ทดสอบระบบอนุมัติ</span>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div>
          <p className="text-sm text-blue-800 mb-3">
            ทดสอบขั้นตอนการทำงานของระบบอนุมัติการเผยแพร่โพสต์
          </p>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Button
              className="flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700"
              onClick={() => createTestPostMutation.mutate()}
              disabled={createTestPostMutation.isPending}
              data-testid="button-create-test-post"
            >
              <Clock className="h-4 w-4" />
              <span>สร้างโพสต์ทดสอบ</span>
            </Button>
            
            <div className="flex space-x-2">
              <Select value={selectedRole} onValueChange={setSelectedRole}>
                <SelectTrigger className="flex-1" data-testid="select-test-role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="staff">เจ้าหน้าที่</SelectItem>
                  <SelectItem value="supervisor">ผู้บังคับบัญชา</SelectItem>
                  <SelectItem value="manager">ผู้จัดการ</SelectItem>
                </SelectContent>
              </Select>
              
              <Button
                variant="outline"
                onClick={() => switchUserRoleMutation.mutate(selectedRole)}
                disabled={switchUserRoleMutation.isPending}
                data-testid="button-switch-role"
              >
                เปลี่ยน
              </Button>
            </div>
          </div>
        </div>
        
        <div className="p-3 bg-blue-100 rounded-lg">
          <div className="flex items-start space-x-2">
            <MessageCircle className="h-4 w-4 text-blue-600 mt-0.5" />
            <div className="text-xs space-y-1">
              <p className="font-medium text-blue-900">ขั้นตอนการทดสอบ:</p>
              <ol className="text-blue-700 space-y-1 list-decimal list-inside">
                <li>คลิก "สร้างโพสต์ทดสอบ" เพื่อสร้างโพสต์ที่ต้องการอนุมัติ</li>
                <li>ดูโพสต์ในส่วน "คำขออนุมัติที่รอดำเนินการ"</li>
                <li>ทดสอบการอนุมัติหรือปฏิเสธ</li>
                <li>เปลี่ยนบทบาทเพื่อดู UI ที่แตกต่างกัน</li>
              </ol>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}