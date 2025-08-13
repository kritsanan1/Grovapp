import { Home, List, BarChart, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function MobileNav() {
  const navItems = [
    { icon: Home, label: "หน้าหลัก", active: true },
    { icon: List, label: "โพสต์", active: false },
    { icon: BarChart, label: "สถิติ", active: false },
    { icon: Settings, label: "ตั้งค่า", active: false },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gov-gray-200 px-4 py-2 lg:hidden z-40">
      <div className="flex items-center justify-around">
        {navItems.map((item, index) => (
          <Button
            key={index}
            variant="ghost"
            className={`flex flex-col items-center p-2 ${
              item.active ? 'text-gov-blue' : 'text-gov-gray-600 hover:text-gov-blue'
            } transition-colors`}
            data-testid={`button-nav-${item.label.toLowerCase().replace(' ', '-')}`}
          >
            <item.icon className="h-5 w-5 mb-1" />
            <span className="text-xs">{item.label}</span>
          </Button>
        ))}
      </div>
    </nav>
  );
}
