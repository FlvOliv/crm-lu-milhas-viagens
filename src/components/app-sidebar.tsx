"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Users, Kanban, Plane, Wallet } from "lucide-react";
import logo from "../../public/logo.png";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

const itens = [
  { titulo: "Início", href: "/", icone: LayoutDashboard },
  { titulo: "Clientes", href: "/clientes", icone: Users },
  { titulo: "Pipeline", href: "/pipeline", icone: Kanban },
  { titulo: "Minhas Viagens", href: "/viagens", icone: Plane },
  { titulo: "Financeiro", href: "/financeiro", icone: Wallet },
];

export function AppSidebar() {
  const pathname = usePathname();
  const estaAtivo = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <Sidebar>
      <SidebarHeader className="border-b border-white/10 p-5">
        <Image
          src={logo}
          alt="Lu Milhas & Viagens"
          priority
          className="mx-auto h-auto w-44"
        />
      </SidebarHeader>
      <SidebarContent className="px-2 py-3">
        <SidebarGroup>
          <SidebarGroupLabel className="text-white/50">
            Navegação
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {itens.map((item) => {
                const Icone = item.icone;
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      render={<Link href={item.href} />}
                      isActive={estaAtivo(item.href)}
                      className="h-10 gap-3 text-white/85 hover:text-white data-[active=true]:font-semibold"
                    >
                      <Icone />
                      <span>{item.titulo}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t border-white/10 p-4">
        <div className="flex items-center gap-2 text-xs text-white/60">
          <span className="size-1.5 rounded-full bg-[#1fa2a6]" />
          Lu Milhas &amp; Viagens
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
