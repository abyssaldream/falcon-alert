import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { LogOut, User } from "lucide-react";
import { motion } from "framer-motion";
import FalconLogo from "./FalconLogo";

interface NavigationProps {
  user?: { email: string };
  onLogout?: () => void;
}

const navItems = [
  { label: "Dashboard", path: "/" },
  { label: "Blog", path: "/blog" },
  { label: "Pricing", path: "/pricing" }
];

export default function Navigation({ user, onLogout }: NavigationProps) {
  const [location] = useLocation();

  return (
    <nav className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-40">
      <div className="container max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/">
            <motion.div 
              className="flex items-center gap-3 cursor-pointer"
              whileHover={{ scale: 1.02 }}
              transition={{ type: "spring", stiffness: 400, damping: 17 }}
            >
              <FalconLogo className="w-8 h-8" />
              <h1 className="text-xl font-semibold text-foreground">
                Falcon Alert
              </h1>
            </motion.div>
          </Link>

          {/* Navigation Items */}
          <div className="hidden md:flex items-center">
            <div className="flex items-center gap-1 bg-muted/30 rounded-lg p-1">
              {navItems.map((item) => {
                const isActive = location === item.path || 
                  (item.path === "/" && location === "/dashboard");
                
                return (
                  <Link key={item.path} href={item.path}>
                    <motion.div
                      className="relative"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Button
                        variant="ghost"
                        size="sm"
                        className={`relative px-4 py-2 text-sm font-medium transition-all duration-200 ${
                          isActive 
                            ? 'text-foreground bg-background shadow-sm' 
                            : 'text-muted-foreground hover:text-foreground'
                        }`}
                        data-testid={`nav-${item.label.toLowerCase()}`}
                      >
                        {item.label}
                        {isActive && (
                          <motion.div
                            className="absolute inset-0 bg-background rounded-md shadow-sm"
                            layoutId="activeTab"
                            initial={false}
                            transition={{
                              type: "spring",
                              stiffness: 500,
                              damping: 30
                            }}
                            style={{ zIndex: -1 }}
                          />
                        )}
                      </Button>
                    </motion.div>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* User Menu */}
          <div className="flex items-center gap-3">
            {user ? (
              <>
                <div className="hidden sm:flex items-center gap-2 text-sm text-muted-foreground">
                  <User className="w-4 h-4" />
                  <span data-testid="text-user-email">{user.email}</span>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={onLogout}
                  data-testid="button-logout"
                  className="gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">Sign Out</span>
                </Button>
              </>
            ) : (
              <>
                <Link href="/">
                  <Button variant="ghost" size="sm" data-testid="button-sign-in">
                    Sign In
                  </Button>
                </Link>
                <Link href="/pricing">
                  <Button size="sm" data-testid="button-get-started">
                    Get Started
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              {navItems.map((item) => {
                const isActive = location === item.path || 
                  (item.path === "/" && location === "/dashboard");
                
                return (
                  <Link key={item.path} href={item.path}>
                    <Button
                      variant={isActive ? "default" : "ghost"}
                      size="sm"
                      className="text-xs"
                      data-testid={`nav-mobile-${item.label.toLowerCase()}`}
                    >
                      {item.label}
                    </Button>
                  </Link>
                );
              })}
            </div>
            {!user && (
              <div className="flex items-center gap-2">
                <Link href="/">
                  <Button variant="ghost" size="sm" className="text-xs">
                    Sign In
                  </Button>
                </Link>
                <Link href="/pricing">
                  <Button size="sm" className="text-xs">
                    Get Started
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}