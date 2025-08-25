
import { LogOut, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/components/hooks/use-mobile";
import { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/components/contexts/AuthContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import NotificationDropdown from "@/components/notifications/NotificationDropdown";

interface HeaderProps {
  title: string;
  children?: ReactNode;
}

const Header = ({ title, children }: HeaderProps) => {
  const isMobile = useIsMobile();
  const navigate = useNavigate();
  const { userRole, logout } = useAuth();

  // Get user info based on role
  const getUserInfo = () => {
    switch (userRole) {
      case 'admin':
        return { name: "Admin User", role: "admin" };
      case 'staff':
        return { name: "Staff User", role: "staff" };
      default:
        return { name: "Guest User", role: "guest" };
    }
  };

  const currentUser = getUserInfo();

  const handleDashboard = () => {
    if (userRole === 'admin') {
      navigate('/admin/dashboard');
    } else if (userRole === 'staff') {
      navigate('/staff/dashboard');
    } else {
      navigate('/pin');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/pin', { replace: true });
  };

  return (
    <header className="bg-background sticky top-0 z-30 flex items-center justify-between h-14 md:h-16 px-4 md:px-6 lg:px-8 border-b border-border shadow-sm">
      <div className="flex items-center">
        {children}
        <h2 className="text-base md:text-lg font-medium md:font-semibold truncate max-w-[160px] md:max-w-none">
          {title}
        </h2>
      </div>

      <div className="flex items-center gap-2 md:gap-4">
        <NotificationDropdown />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="gap-2">
              <User className="h-4 w-4" />
              <span className="hidden md:inline">{currentUser.name.split(' ')[0]}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>
              <div className="flex flex-col">
                <span>{currentUser.name}</span>
                <span className="text-xs text-muted-foreground">{currentUser.role}</span>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleDashboard} className="text-blue-600 cursor-pointer">
              <User className="h-4 w-4 mr-2" />
              Dashboard
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleLogout} className="text-red-600 cursor-pointer">
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
};

export default Header;
