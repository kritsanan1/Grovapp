import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Building2, Users, FileText, Calendar, Phone, MapPin, Clock, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface ServiceAnnouncement {
  id: string;
  type: string;
  title: string;
  description: string;
  urgency: "low" | "medium" | "high";
  affectedAreas: string[];
  contactInfo: string;
  scheduledDate?: string;
  duration?: string;
}

interface GovernmentServicesProps {
  userId: string;
  onCreatePost: (content: string, category: string) => void;
}

export default function GovernmentServices({ userId, onCreatePost }: GovernmentServicesProps) {
  const [selectedService, setSelectedService] = useState<string>("");
  const [serviceDetails, setServiceDetails] = useState({
    area: "",
    date: "",
    time: "",
    duration: "",
    contact: "",
    notes: ""
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Mock government service announcements
  const serviceAnnouncements: ServiceAnnouncement[] = [
    {
      id: "water-001",
      type: "water",
      title: "การปรับปรุงระบบน้ำประปา",
      description: "งานปรับปรุงท่อประปาหลักในเขตเทศบาล",
      urgency: "high",
      affectedAreas: ["ถนนนิมมานเหมินท์", "ถนนห้วยแก้ว", "ถนนสุเทพ"],
      contactInfo: "053-123-456",
      scheduledDate: "2025-01-15",
      duration: "6 ชั่วโมง"
    },
    {
      id: "tax-001", 
      type: "tax",
      title: "การจัดเก็บภาษีป้ายประจำปี",
      description: "ขอความร่วมมือในการชำระภาษีป้ายประจำปี 2568",
      urgency: "medium",
      affectedAreas: ["ทุกเขตในเทศบาล"],
      contactInfo: "053-789-012",
      scheduledDate: "2025-02-01",
      duration: "30 วัน"
    },
    {
      id: "health-001",
      type: "health", 
      title: "การฉีดวัคซีนไข้หวัดใหญ่",
      description: "บริการฉีดวัคซีนไข้หวัดใหญ่ฟรีสำหรับประชาชน",
      urgency: "medium",
      affectedAreas: ["ศูนย์สุขภาพชุมชน", "โรงพยาบาลส่งเสริมสุขภาพ"],
      contactInfo: "053-345-678",
      scheduledDate: "2025-01-20",
      duration: "7 วัน"
    },
    {
      id: "emergency-001",
      type: "emergency",
      title: "เตือนภัยน้ำท่วมฉับพลัน",
      description: "พยากรณ์อากาศเตือนฝนตกหนักในพื้นที่",
      urgency: "high", 
      affectedAreas: ["พื้นที่ลุ่ม", "ใกล้แม่น้ำปิง"],
      contactInfo: "1669",
      scheduledDate: "2025-01-14",
      duration: "3 วัน"
    }
  ];

  const createServicePostMutation = useMutation({
    mutationFn: async (announcement: ServiceAnnouncement) => {
      const content = generateServiceContent(announcement, serviceDetails);
      
      const response = await apiRequest("POST", "/api/posts", {
        content,
        platforms: ["facebook", "line"],
        category: announcement.type,
        userId,
      });
      return response.json();
    },
    onSuccess: (newPost, announcement) => {
      toast({
        title: "สร้างประกาศบริการสำเร็จ",
        description: `ประกาศ${announcement.title}ถูกสร้างแล้ว`,
      });
      
      queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
      queryClient.invalidateQueries({ queryKey: ['/api/stats'] });
      
      // Reset form
      setSelectedService("");
      setServiceDetails({
        area: "",
        date: "",
        time: "",
        duration: "",
        contact: "",
        notes: ""
      });
    },
    onError: () => {
      toast({
        title: "เกิดข้อผิดพลาด",
        description: "ไม่สามารถสร้างประกาศบริการได้",
        variant: "destructive",
      });
    },
  });

  const generateServiceContent = (announcement: ServiceAnnouncement, details: any): string => {
    const urgencyEmoji = announcement.urgency === "high" ? "🚨" : announcement.urgency === "medium" ? "⚠️" : "ℹ️";
    const serviceEmoji = {
      water: "🚰",
      tax: "🏪",
      health: "🏥", 
      emergency: "⚡",
      event: "🎉"
    }[announcement.type] || "📢";

    let content = `${urgencyEmoji} ${serviceEmoji} ประกาศจากเทศบาลนครเชียงใหม่

📋 ${announcement.title}
${announcement.description}

`;

    if (details.date) {
      content += `📅 วันที่: ${new Date(details.date).toLocaleDateString('th-TH', {
        year: 'numeric',
        month: 'long', 
        day: 'numeric'
      })}\n`;
    }

    if (details.time) {
      content += `⏰ เวลา: ${details.time} น.\n`;
    }

    if (details.duration) {
      content += `⏱️ ระยะเวลา: ${details.duration}\n`;
    }

    if (announcement.affectedAreas.length > 0) {
      content += `\n📍 พื้นที่ที่ได้รับผลกระทบ:\n`;
      announcement.affectedAreas.forEach(area => {
        content += `• ${area}\n`;
      });
    }

    if (details.area) {
      content += `• ${details.area}\n`;
    }

    if (announcement.contactInfo || details.contact) {
      content += `\n📞 สอบถามข้อมูลเพิ่มเติม: ${details.contact || announcement.contactInfo}\n`;
    }

    if (details.notes) {
      content += `\n💬 หมายเหตุ: ${details.notes}\n`;
    }

    // Add appropriate hashtags
    const hashtags = {
      water: "#บริการน้ำประปา #บริการประชาชน #เชียงใหม่",
      tax: "#ภาษีป้าย #บริการประชาชน #เทศบาล",
      health: "#สาธารณสุข #บริการสุขภาพ #เชียงใหม่",
      emergency: "#แจ้งเหตุฉุกเฉิน #ความปลอดภัย #เตือนภัย",
      event: "#กิจกรรมชุมชน #ชุมชนเข้มแข็ง #เชียงใหม่"
    }[announcement.type] || "#บริการประชาชน #เชียงใหม่";

    content += `\n${hashtags}`;

    if (announcement.urgency === "high") {
      content += "\n\n⚠️ ข้อมูลสำคัญ กรุณาแชร์ต่อ";
    }

    return content;
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case "high": return "bg-red-100 text-red-800 border-red-200";
      case "medium": return "bg-yellow-100 text-yellow-800 border-yellow-200";
      default: return "bg-blue-100 text-blue-800 border-blue-200";
    }
  };

  const getUrgencyText = (urgency: string) => {
    switch (urgency) {
      case "high": return "ด่วนมาก";
      case "medium": return "ปานกลาง";
      default: return "ทั่วไป";
    }
  };

  const selectedAnnouncement = serviceAnnouncements.find(s => s.id === selectedService);

  return (
    <Card className="border-green-200 bg-green-50">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2 text-green-900">
          <Building2 className="h-5 w-5" />
          <span>ระบบบริการภาครัฐ</span>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Service Selection */}
        <div>
          <Label className="block text-sm font-medium text-green-800 mb-2">
            เลือกประเภทบริการ
          </Label>
          <Select value={selectedService} onValueChange={setSelectedService}>
            <SelectTrigger data-testid="select-government-service">
              <SelectValue placeholder="เลือกบริการที่ต้องการประกาศ" />
            </SelectTrigger>
            <SelectContent>
              {serviceAnnouncements.map((service) => (
                <SelectItem key={service.id} value={service.id}>
                  <div className="flex items-center justify-between w-full">
                    <span>{service.title}</span>
                    <Badge className={`ml-2 ${getUrgencyColor(service.urgency)}`}>
                      {getUrgencyText(service.urgency)}
                    </Badge>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Service Details Form */}
        {selectedAnnouncement && (
          <div className="space-y-4 p-4 bg-white rounded-lg border border-green-200">
            <div className="flex items-center justify-between">
              <h4 className="font-medium text-green-900">{selectedAnnouncement.title}</h4>
              <Badge className={getUrgencyColor(selectedAnnouncement.urgency)}>
                <AlertTriangle className="h-3 w-3 mr-1" />
                {getUrgencyText(selectedAnnouncement.urgency)}
              </Badge>
            </div>
            
            <p className="text-sm text-green-700">{selectedAnnouncement.description}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label className="text-xs text-green-800">วันที่</Label>
                <Input
                  type="date"
                  value={serviceDetails.date}
                  onChange={(e) => setServiceDetails(prev => ({ ...prev, date: e.target.value }))}
                  className="gov-input text-sm"
                  data-testid="input-service-date"
                />
              </div>
              
              <div>
                <Label className="text-xs text-green-800">เวลา</Label>
                <Input
                  type="time"
                  value={serviceDetails.time}
                  onChange={(e) => setServiceDetails(prev => ({ ...prev, time: e.target.value }))}
                  className="gov-input text-sm"
                  data-testid="input-service-time"
                />
              </div>
              
              <div>
                <Label className="text-xs text-green-800">ระยะเวลา</Label>
                <Input
                  placeholder="เช่น 6 ชั่วโมง, 3 วัน"
                  value={serviceDetails.duration}
                  onChange={(e) => setServiceDetails(prev => ({ ...prev, duration: e.target.value }))}
                  className="gov-input text-sm"
                  data-testid="input-service-duration"
                />
              </div>
              
              <div>
                <Label className="text-xs text-green-800">เบอร์ติดต่อ</Label>
                <Input
                  placeholder="เบอร์โทรศัพท์"
                  value={serviceDetails.contact}
                  onChange={(e) => setServiceDetails(prev => ({ ...prev, contact: e.target.value }))}
                  className="gov-input text-sm"
                  data-testid="input-service-contact"
                />
              </div>
            </div>

            <div>
              <Label className="text-xs text-green-800">พื้นที่เพิ่มเติม</Label>
              <Input
                placeholder="ระบุพื้นที่ที่ได้รับผลกระทบ"
                value={serviceDetails.area}
                onChange={(e) => setServiceDetails(prev => ({ ...prev, area: e.target.value }))}
                className="gov-input text-sm"
                data-testid="input-service-area"
              />
            </div>

            <div>
              <Label className="text-xs text-green-800">หมายเหตุ</Label>
              <Input
                placeholder="ข้อมูลเพิ่มเติม"
                value={serviceDetails.notes}
                onChange={(e) => setServiceDetails(prev => ({ ...prev, notes: e.target.value }))}
                className="gov-input text-sm"
                data-testid="input-service-notes"
              />
            </div>

            {/* Affected Areas Display */}
            {selectedAnnouncement.affectedAreas.length > 0 && (
              <div>
                <Label className="text-xs text-green-800 mb-2 block">พื้นที่ที่ได้รับผลกระทบ (ตามระบบ)</Label>
                <div className="flex flex-wrap gap-2">
                  {selectedAnnouncement.affectedAreas.map((area, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      <MapPin className="h-3 w-3 mr-1" />
                      {area}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <Button
              className="w-full bg-green-600 hover:bg-green-700"
              onClick={() => createServicePostMutation.mutate(selectedAnnouncement)}
              disabled={createServicePostMutation.isPending}
              data-testid="button-create-service-post"
            >
              <FileText className="h-4 w-4 mr-2" />
              {createServicePostMutation.isPending ? "กำลังสร้างประกาศ..." : "สร้างประกาศบริการ"}
            </Button>
          </div>
        )}

        {/* Information Panel */}
        <div className="p-3 bg-green-100 rounded-lg">
          <div className="flex items-start space-x-2">
            <Building2 className="h-4 w-4 text-green-600 mt-0.5" />
            <div className="text-xs space-y-1">
              <p className="font-medium text-green-900">ระบบบริการภาครัฐ</p>
              <p className="text-green-700">
                เชื่อมต่อกับระบบฐานข้อมูลท้องถิ่น สำหรับการประกาศบริการต่างๆ 
                ที่ส่งผลกระทบต่อประชาชนในพื้นที่
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}