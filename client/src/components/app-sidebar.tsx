import { Home, Users, FolderOpen, UserRound, BarChart3, Settings, Calculator, TrendingUp, TrendingDown, Briefcase, Receipt, UserCheck } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Link, useLocation } from "wouter";

const menuItems = [
  { title: "Dashboard", url: "/", icon: Home },
  { title: "Pacientes", url: "/pacientes", icon: Users },
  { title: "Casos", url: "/casos", icon: FolderOpen },
  { title: "Ortodoncistas", url: "/ortodoncistas", icon: UserRound },
  { title: "Reportes", url: "/reportes", icon: BarChart3 },
  { title: "Configuración", url: "/configuracion", icon: Settings },
];

const accountingMenuItems = [
  { title: "Panel Contable", url: "/contabilidad", icon: Calculator },
  { title: "Profesionales", url: "/contabilidad/profesionales", icon: UserCheck },
  { title: "Ingresos", url: "/contabilidad/ingresos", icon: TrendingUp },
  { title: "Gastos", url: "/contabilidad/gastos", icon: TrendingDown },
  { title: "Casos", url: "/contabilidad/casos", icon: Briefcase },
  { title: "Liquidaciones", url: "/contabilidad/liquidaciones", icon: Receipt },
];

export function AppSidebar() {
  const [location] = useLocation();

  return (
    <Sidebar>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-base font-semibold px-4 py-3">
            Orbe Ortodoncia
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location === item.url}>
                    <Link href={item.url} data-testid={`link-${item.title.toLowerCase()}`}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel className="text-sm font-semibold px-4 py-2">
            Contabilidad
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {accountingMenuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location === item.url}>
                    <Link href={item.url} data-testid={`link-accounting-${item.title.toLowerCase().replace(/\s+/g, '-')}`}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
