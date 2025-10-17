import { Link, useLocation } from "wouter";
import { Home, Upload, Settings, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "./theme-toggle";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type HeaderProps = {
  currentUser?: { username: string; role: string } | null;
  onLogout?: () => void;
};

export function Header({ currentUser, onLogout }: HeaderProps) {
  const [location] = useLocation();

  return (
    <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link href="/" data-testid="link-home">
            <div className="flex items-center gap-2 hover-elevate active-elevate-2 px-3 py-2 rounded-md transition-colors cursor-pointer">
              <div className="text-2xl font-bold text-primary">Shortcut</div>
              <div className="hidden sm:block text-sm text-muted-foreground">
                Malta Properties
              </div>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            {currentUser && (
              <div className="hidden sm:flex items-center gap-2">
                <Button
                  variant={location === "/" ? "secondary" : "ghost"}
                  size="sm"
                  asChild
                >
                  <Link href="/" data-testid="link-nav-home">
                    <Home className="h-4 w-4 mr-2" />
                    Properties
                  </Link>
                </Button>
                <Button
                  variant={location === "/upload" ? "secondary" : "ghost"}
                  size="sm"
                  asChild
                >
                  <Link href="/upload" data-testid="link-nav-upload">
                    <Upload className="h-4 w-4 mr-2" />
                    Upload
                  </Link>
                </Button>
                {currentUser.role === "admin" && (
                  <Button
                    variant={location === "/admin" ? "secondary" : "ghost"}
                    size="sm"
                    asChild
                  >
                    <Link href="/admin" data-testid="link-nav-admin">
                      <Settings className="h-4 w-4 mr-2" />
                      Admin
                    </Link>
                  </Button>
                )}
              </div>
            )}

            <ThemeToggle />

            {currentUser ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" data-testid="button-user-menu">
                    <div className="flex items-center gap-2">
                      <div className="h-6 w-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-semibold">
                        {currentUser.username.charAt(0).toUpperCase()}
                      </div>
                      <span className="hidden sm:inline">{currentUser.username}</span>
                    </div>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={onLogout} data-testid="button-logout">
                    <LogOut className="h-4 w-4 mr-2" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button variant="default" size="sm" asChild>
                <Link href="/login" data-testid="link-login">
                  Login
                </Link>
              </Button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
