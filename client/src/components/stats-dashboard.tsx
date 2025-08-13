import { useQuery } from "@tanstack/react-query";
import { TrendingUp, CheckCircle, Eye, Heart } from "lucide-react";
import type { DashboardStats } from "@/types";

interface StatsGridProps {
  userId: string;
}

export default function StatsGrid({ userId }: StatsGridProps) {
  const { data: stats, isLoading } = useQuery<DashboardStats>({
    queryKey: ['/api/stats', userId],
    enabled: !!userId,
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="gov-card animate-pulse">
            <div className="flex items-center justify-between">
              <div>
                <div className="h-8 bg-gov-gray-200 rounded w-16 mb-2"></div>
                <div className="h-4 bg-gov-gray-200 rounded w-20"></div>
              </div>
              <div className="w-10 h-10 bg-gov-gray-200 rounded-lg"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  const statItems = [
    {
      label: "โพสต์ทั้งหมด",
      value: stats?.totalPosts || 0,
      icon: TrendingUp,
      color: "text-gov-blue",
      bgColor: "bg-gov-blue/10",
    },
    {
      label: "โพสต์สำเร็จ",
      value: stats?.successfulPosts || 0,
      icon: CheckCircle,
      color: "text-gov-success",
      bgColor: "bg-gov-success/10",
    },
    {
      label: "การเข้าถึง",
      value: stats?.totalReach ? `${(stats.totalReach / 1000).toFixed(1)}K` : "0",
      icon: Eye,
      color: "text-gov-green",
      bgColor: "bg-gov-green/10",
    },
    {
      label: "การโต้ตอบ",
      value: stats?.totalEngagement || 0,
      icon: Heart,
      color: "text-gov-blue",
      bgColor: "bg-gov-blue/10",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {statItems.map((stat, index) => (
        <div key={index} className="gov-card" data-testid={`card-stat-${index}`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-2xl font-bold text-gov-blue" data-testid={`text-stat-value-${index}`}>
                {stat.value}
              </p>
              <p className="text-sm text-gov-gray-600" data-testid={`text-stat-label-${index}`}>
                {stat.label}
              </p>
            </div>
            <div className={`w-10 h-10 ${stat.bgColor} rounded-lg flex items-center justify-center`}>
              <stat.icon className={`${stat.color}`} size={20} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
