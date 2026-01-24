"use client"
import * as React from "react"
import {
  IconCamera,
  IconChartBar,
  IconCloudFilled,
  IconDashboard,
  IconDatabase,
  IconDeviceDesktop,
  IconFileAi,
  IconFileDescription,
  IconFileWord,
  IconFolder,
  IconHelp,
  IconHome,
  IconInnerShadowTop,
  IconListDetails,
  IconPercentage25,
  IconPlanetOff,
  IconReport,
  IconSearch,
  IconSettings,
  IconStar,
  IconTrash,
  IconUsers,
} from "@tabler/icons-react"
import { NavDocuments } from "@/components/nav-documents"
import { NavMain } from "@/components/nav-main"
import { NavSecondary } from "@/components/nav-secondary"
import { NavUser } from "@/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { title } from "process"
import NavSpace from "./NavSpace"

const data = {
  user: {
    name: "Storage Master",
    email: "clouddrive@example.com",
    avatar: "/assets/logo.png",
  },
  navMain: [
    {
      title: "Home",
      url: "/",
      icon: IconHome,
    },
    {
      title: "My Drive",
      url: "/my-drive",
      icon: IconCloudFilled,
    },
    {
      title: "Computers",
      url: "/computers",
      icon: IconDeviceDesktop,
    },
    {
      title: "Shared with me",
      url: "/shared-with-me",
      icon: IconUsers,
    },
    {
      title: "Recent",
      url: "/recent",
      icon: IconPercentage25,
    },
    {
      title: "Starred",
      url: "/starred",
      icon: IconStar,
    },
    {
      title: "Spam",
      url: "/spam",
      icon: IconPlanetOff,
    },
    {
      title: "Trash",
      url: "/trash",
      icon: IconTrash,
    },
  ],

  navSecondary: [
    {
      title: "Settings",
      url: "/settings",
      icon: IconSettings,
    },
    {
      title: "Get Help",
      url: "/help",
      icon: IconHelp,
    },
    {
      title: "Search",
      url: "/search",
      icon: IconSearch,
    },
  ],

}
export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:!p-1.5"
            >
            <div className='flex items-center p-4 gap-2 h-16 cursor-pointer'>
                <img src="/assets/logo.png" alt="Logo" 
                className='h-8 w-8 '
                />
                <span className='font-semibold text-lg text-gray-800'>Cloud Drive</span>
            </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
        <NavSecondary items={data.navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavSpace />
      </SidebarFooter>
    </Sidebar>
  )
}
