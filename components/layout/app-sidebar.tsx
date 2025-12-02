"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { SquareTerminal, Bot, BookOpen, Settings2 } from "lucide-react";

import { NavMain } from "@/components/layout/nav-main";
import { NavUser } from "@/components/layout/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {}

export function AppSidebar({ ...props }: AppSidebarProps) {
  const [user, setUser] = React.useState<any>(null);
  const pathname = usePathname();

  React.useEffect(() => {
    async function loadSession() {
      const { data } = await supabase.auth.getSession();
      setUser(data.session?.user ?? null);
    }
    loadSession();
  }, []);

  // Fallback inisial user
  const initials =
    user?.user_metadata?.full_name
      ?.split(" ")
      .map((n: string) => n[0])
      .join("")
      .toUpperCase() ||
    (user?.email ? user.email.substring(0, 2).toUpperCase() : "US");

  // Menu Sidebar
  const navMain = [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: SquareTerminal,
      isActive: pathname === "/dashboard",
      items: [],
    },
    {
      title: "Manajemen Barang",
      url: "/barang",
      icon: Bot,
      isActive: pathname.startsWith("/barang"),
      items: [],
    },
    {
      title: "Manajemen Jasa",
      url: "/jasa",
      icon: BookOpen,
      isActive: pathname.startsWith("/jasa"),
      items: [],
    },
    {
      title: "Project",
      url: "/project",
      icon: Settings2,
      isActive: pathname.startsWith("/project"),
      items: [],
    },
    {
      title: "Invoice",
      url: "/invoice",
      icon: BookOpen,
      isActive: pathname.startsWith("/invoice"),
      items: [],
    },
  ];

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <div className="flex items-center justify-center py-4">
          <Avatar className="h-9 w-9">
            <AvatarImage
              src={user?.user_metadata?.avatar_url ?? "/avatars/default.jpg"}
              alt="User"
            />
            <AvatarFallback className="bg-black text-white">{initials}</AvatarFallback>
          </Avatar>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <NavMain items={navMain} />
      </SidebarContent>

      <SidebarFooter>
        <NavUser />
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
