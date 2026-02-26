import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useAuth, useLogout } from "@/hooks/use-auth";
import { 
  LayoutDashboard, 
  LineChart, 
  PieChart, 
  Wallet, 
  History, 
  LogOut, 
  ShieldCheck,
  Menu
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const [location] = useLocation();
  const { data: user } = useAuth();
  const logout = useLogout();

  const navigation = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Explore", href: "/stocks", icon: LineChart },
    { name: "Portfolio", href: "/portfolio", icon: PieChart },
    { name: "Wallet", href: "/wallet", icon: Wallet },
    { name: "Transactions", href: "/transactions", icon: History },
    ...(user?.email === 'admin@admin.com' ? [{ name: "Admin", href: "/admin", icon: ShieldCheck }] : []),
  ];

  const formatMoney = (val: string | number) => 
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(val || 0));

  const NavLinks = () => (
    <div className="space-y-1">
      {navigation.map((item) => {
        const isActive = location === item.href || (location.startsWith(item.href) && item.href !== '/dashboard');
        return (
          <Link key={item.name} href={item.href} className="block">
            <div className={`
              flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium
              ${isActive 
                ? "bg-primary/10 text-primary" 
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"}
            `}>
              <item.icon className={`w-5 h-5 ${isActive ? "text-primary" : ""}`} />
              {item.name}
            </div>
          </Link>
        );
      })}
    </div>
  );

  return (
    <div className="flex h-screen bg-[#F8FAFC]">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-card border-r border-border px-4 py-6 z-10">
        <div className="flex items-center gap-2 px-2 mb-8">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold text-lg">
            N
          </div>
          <span className="font-display font-bold text-xl tracking-tight">NovaInvest</span>
        </div>
        
        <nav className="flex-1">
          <NavLinks />
        </nav>

        <div className="mt-auto pt-6 border-t border-border">
          <div className="px-4 py-3 mb-2 rounded-xl bg-secondary/50">
            <p className="text-xs text-muted-foreground mb-1">Wallet Balance</p>
            <p className="font-bold text-lg text-foreground">
              {formatMoney(user?.walletBalance || 0)}
            </p>
          </div>
          <Button 
            variant="ghost" 
            className="w-full justify-start text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-xl"
            onClick={() => logout.mutate()}
            disabled={logout.isPending}
          >
            <LogOut className="w-5 h-5 mr-3" />
            Sign out
          </Button>
        </div>
      </aside>

      {/* Mobile & Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="md:hidden flex items-center justify-between px-4 py-4 bg-card border-b border-border">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold">
              N
            </div>
            <span className="font-display font-bold text-lg">NovaInvest</span>
          </div>
          
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="w-6 h-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 border-r-0">
              <div className="pt-8 flex flex-col h-full">
                <nav className="flex-1">
                  <NavLinks />
                </nav>
                <div className="mt-auto pt-6 border-t border-border">
                  <div className="mb-4">
                    <p className="text-sm text-muted-foreground">Balance</p>
                    <p className="font-bold text-xl">{formatMoney(user?.walletBalance || 0)}</p>
                  </div>
                  <Button 
                    variant="outline" 
                    className="w-full justify-center text-destructive"
                    onClick={() => logout.mutate()}
                  >
                    Sign out
                  </Button>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-6xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
