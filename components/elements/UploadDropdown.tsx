import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuPortal,
  DropdownMenuSubContent
} from "@/components/ui/dropdown-menu"

import { 
  IconCirclePlusFilled, 
  IconFolderPlus, 
  IconFolderUp, 
  IconVideo,
  IconMusic,
  IconFileTypePdf,
  IconFileText,
  IconFiles,
  IconUpload
} from "@tabler/icons-react"

import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader, // Added useful header
  DialogTitle,  // Added useful title
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function UploadDropdown() {
  return (
    <SidebarMenu>
      <SidebarMenuItem className="flex items-center gap-2">
        <DropdownMenu>
          
          {/* Main Trigger Button */}
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton 
              className="bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground active:bg-primary/90 active:text-primary-foreground h-12 justify-center gap-2 font-medium shadow-sm transition-all duration-200"
            >
              <IconCirclePlusFilled className="size-5" />
              <span className="text-base">New Upload</span>
            </SidebarMenuButton>
          </DropdownMenuTrigger>

          {/* Dropdown Content */}
          <DropdownMenuContent className="w-56" align="start">
            
            <DropdownMenuLabel className="text-xs text-muted-foreground uppercase tracking-wider">
              Create New
            </DropdownMenuLabel>
            
            {/* --- FIX START: Dialog wraps the Menu Item --- */}
            <Dialog>
              <DialogTrigger asChild>
                <DropdownMenuItem 
                  className="cursor-pointer gap-2"
                  onSelect={(e) => e.preventDefault()} // Prevents dropdown from closing instantly
                >
                  <IconFolderPlus className="size-4 text-muted-foreground" />
                  <span>New Folder</span>
                </DropdownMenuItem>
              </DialogTrigger>

              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Create New Folder</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-3">
                    <Label htmlFor="name-1">Folder Name</Label>
                    <Input id="name-1" name="name" defaultValue="New Folder" />
                  </div>
                </div>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="outline">Cancel</Button>
                  </DialogClose>
                  <Button type="submit">Create Folder</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            {/* --- FIX END --- */}

            <DropdownMenuSeparator />

            <DropdownMenuLabel className="text-xs text-muted-foreground uppercase tracking-wider">
              Uploads
            </DropdownMenuLabel>

            {/* File Upload Sub-menu */}
            <DropdownMenuSub>   
              <DropdownMenuSubTrigger className="cursor-pointer gap-2">
                <IconUpload className="size-4 text-muted-foreground" />
                <span>File Upload...</span>
              </DropdownMenuSubTrigger>
              
              <DropdownMenuPortal>
                <DropdownMenuSubContent className="w-48">
                  <DropdownMenuItem className="cursor-pointer gap-2">
                    <IconVideo className="size-4 text-blue-500" />
                    <span>Video</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem className="cursor-pointer gap-2">
                    <IconMusic className="size-4 text-purple-500" />
                    <span>Audio</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem className="cursor-pointer gap-2">
                    <IconFileText className="size-4 text-blue-400" />
                    <span>Document (Docx)</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem className="cursor-pointer gap-2">
                    <IconFileTypePdf className="size-4 text-red-500" />
                    <span>PDF Document</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="cursor-pointer gap-2">
                    <IconFiles className="size-4 text-muted-foreground" />
                    <span>Other Files</span>
                  </DropdownMenuItem>
                </DropdownMenuSubContent>
              </DropdownMenuPortal>
            </DropdownMenuSub>

            {/* Folder Upload Option */}
            <DropdownMenuItem className="cursor-pointer gap-2">
              <IconFolderUp className="size-4 text-muted-foreground" />
              <span>Folder Upload</span>
            </DropdownMenuItem>

          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}

export default UploadDropdown