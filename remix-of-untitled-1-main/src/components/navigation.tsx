"use client";

import { authClient, useSession } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { LogOut, User, Settings, LayoutDashboard, ShoppingCart } from "lucide-react";
import { useEffect, useState } from "react";

export default function Navigation() {
  const { data: session, isPending, refetch } = useSession();
  const router = useRouter();
  const [userRole, setUserRole] = useState<string | null>(null);
  const [isLoadingRole, setIsLoadingRole] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  // Fetch user role
  useEffect(() => {
    const fetchUserRole = async () => {
      if (!session?.user?.id) return;
      
      setIsLoadingRole(true);
      try {
        const token = localStorage.getItem("bearer_token");
        const response = await fetch(`/api/user-roles`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        
        if (response.ok) {
          const roles = await response.json();
          const currentUserRole = roles.find((r: any) => r.userId === session.user.id);
          setUserRole(currentUserRole?.role || 'user');
        }
      } catch (error) {
        console.error("Error fetching user role:", error);
      } finally {
        setIsLoadingRole(false);
      }
    };

    if (session?.user) {
      fetchUserRole();
    }
  }, [session]);

  // Fetch cart count
  useEffect(() => {
    const fetchCartCount = async () => {
      if (!session?.user?.id) return;
      
      try {
        const token = localStorage.getItem("bearer_token");
        const response = await fetch(`/api/cart`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        
        if (response.ok) {
          const cartItems = await response.json();
          const total = cartItems.reduce((sum: number, item: any) => sum + item.quantity, 0);
          setCartCount(total);
        }
      } catch (error) {
        console.error("Error fetching cart:", error);
      }
    };

    if (session?.user) {
      fetchCartCount();
    }
  }, [session]);

  const handleSignOut = async () => {
    const { error } = await authClient.signOut();
    if (error?.code) {
      toast.error(error.code);
    } else {
      localStorage.removeItem("bearer_token");
      refetch();
      router.push("/");
      toast.success("Signed out successfully");
    }
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-8">
            <a href="/" className="text-xl font-bold bg-gradient-to-r from-blue-500 via-cyan-500 to-blue-600 bg-clip-text text-transparent">
              TECH ZONE
            </a>
            <div className="hidden md:flex items-center gap-4">
              <a
                href="/shop"
                className="px-3 py-2 rounded-lg hover:bg-accent transition-colors font-medium"
              >
                Shop
              </a>
              {session?.user && !isLoadingRole && (
                <>
                  {userRole === "admin" && (
                    <a
                      href="/admin"
                      className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-accent transition-colors"
                    >
                      <Settings className="w-4 h-4" />
                      Admin
                    </a>
                  )}
                  <a
                    href="/dashboard"
                    className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-accent transition-colors"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    Dashboard
                  </a>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-4">
            {session?.user && (
              <a
                href="/cart"
                className="relative p-2 rounded-lg hover:bg-accent transition-colors"
              >
                <ShoppingCart className="w-5 h-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center text-xs font-bold bg-blue-500 text-white rounded-full">
                    {cartCount}
                  </span>
                )}
              </a>
            )}
            {isPending ? (
              <div className="w-8 h-8 rounded-full bg-muted animate-pulse" />
            ) : session?.user ? (
              <div className="flex items-center gap-3">
                <div className="hidden sm:flex items-center gap-3 px-4 py-2 rounded-lg bg-accent/50">
                  <User className="w-4 h-4" />
                  <span className="text-sm font-medium">{session.user.name}</span>
                  {userRole === "admin" && (
                    <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-blue-500 text-white">
                      Admin
                    </span>
                  )}
                </div>
                <button
                  onClick={handleSignOut}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-destructive/10 text-destructive hover:bg-destructive/20 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <a
                  href="/login"
                  className="px-4 py-2 rounded-lg hover:bg-accent transition-colors font-medium"
                >
                  Sign In
                </a>
                <a
                  href="/register"
                  className="px-4 py-2 rounded-lg bg-gradient-to-r from-blue-500 to-cyan-500 text-white hover:from-blue-600 hover:to-cyan-600 transition-all font-medium"
                >
                  Get Started
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}