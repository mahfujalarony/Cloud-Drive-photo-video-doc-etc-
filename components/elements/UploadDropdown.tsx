"use client"

import React, { useRef, useState } from "react"
import { createFolder } from "@/actions/folder-actions"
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
  IconCirclePlusFilled, IconFolderPlus, IconFolderUp, IconVideo, IconMusic, 
  IconFileTypePdf, IconFileText, IconFiles, IconUpload
} from "@tabler/icons-react"

import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useDragDrop } from "../providers/DragDropProvider"

interface UploadDropdownProps {
  currentFolderId?: string;
  className?: string;
}

export function UploadDropdown({ currentFolderId, className }: UploadDropdownProps) {
  const [isFolderDialogOpen, setIsFolderDialogOpen] = useState(false);
  const { uploadFiles } = useDragDrop();
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;


    await uploadFiles(files, currentFolderId);

    // Reset inputs
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (folderInputRef.current) folderInputRef.current.value = "";
  };

  const triggerFileUpload = (acceptType: string) => {
    if (fileInputRef.current) {
      fileInputRef.current.accept = acceptType;
      fileInputRef.current.click();
    }
  };

  const triggerFolderUpload = () => {
    if (folderInputRef.current) folderInputRef.current.click();
  };

  return (
    <SidebarMenu>
     
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        className="hidden" 
        multiple
      />
      <input 
        type="file" 
        ref={folderInputRef} 
        onChange={handleFileChange} 
        className="hidden" 
        multiple
        {...({ webkitdirectory: "", directory: "" } as any)}
      />

      <SidebarMenuItem className="flex items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton className={`bg-primary cursor-pointer text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground h-12 justify-center gap-2 font-medium shadow-sm transition-all duration-200 ${className}`}>
              <IconCirclePlusFilled className="size-5" />
              <span className="text-base">New Upload</span>
            </SidebarMenuButton>
          </DropdownMenuTrigger>

          <DropdownMenuContent className="w-56" align="start">
            <DropdownMenuLabel className="text-xs text-muted-foreground uppercase tracking-wider">Create New</DropdownMenuLabel>
            
            {/* Folder Create Dialog */}
            <Dialog open={isFolderDialogOpen} onOpenChange={setIsFolderDialogOpen}>
              <DialogTrigger asChild>
                <DropdownMenuItem className="cursor-pointer gap-2" onSelect={(e) => e.preventDefault()}>
                  <IconFolderPlus className="size-4 text-muted-foreground" />
                  <span>New Folder</span>
                </DropdownMenuItem>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader><DialogTitle>Create New Folder</DialogTitle></DialogHeader>
                <form action={async (formData) => { await createFolder(formData); setIsFolderDialogOpen(false); }}>
                  <div className="grid gap-4 py-4">
                    <div className="grid gap-3">
                      <Label htmlFor="name">Folder Name</Label>
                      <Input id="name" name="name" defaultValue="New Folder" required />
                      <input type="hidden" name="parentId" value={currentFolderId || "null"} />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" type="button" onClick={() => setIsFolderDialogOpen(false)}>Cancel</Button>
                    <Button type="submit">Create Folder</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>

            <DropdownMenuSeparator />
            <DropdownMenuLabel className="text-xs text-muted-foreground uppercase tracking-wider">Uploads</DropdownMenuLabel>
            
            <DropdownMenuSub>   
              <DropdownMenuSubTrigger className="cursor-pointer gap-2">
                <IconUpload className="size-4 text-muted-foreground" />
                <span>File Upload...</span>
              </DropdownMenuSubTrigger>
              <DropdownMenuPortal>
                <DropdownMenuSubContent className="w-48">
                  <DropdownMenuItem className="cursor-pointer gap-2" onClick={() => triggerFileUpload("video/*")}><IconVideo className="size-4 text-blue-500" /><span>Video</span></DropdownMenuItem>
                  <DropdownMenuItem className="cursor-pointer gap-2" onClick={() => triggerFileUpload("audio/*")}><IconMusic className="size-4 text-purple-500" /><span>Audio</span></DropdownMenuItem>
                  <DropdownMenuItem className="cursor-pointer gap-2" onClick={() => triggerFileUpload(".doc,.docx,application/msword")}><IconFileText className="size-4 text-blue-400" /><span>Document (Docx)</span></DropdownMenuItem>
                  <DropdownMenuItem className="cursor-pointer gap-2" onClick={() => triggerFileUpload("application/pdf")}><IconFileTypePdf className="size-4 text-red-500" /><span>PDF Document</span></DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="cursor-pointer gap-2" onClick={() => triggerFileUpload("*")}><IconFiles className="size-4 text-muted-foreground" /><span>Other Files</span></DropdownMenuItem>
                </DropdownMenuSubContent>
              </DropdownMenuPortal>
            </DropdownMenuSub>
            <DropdownMenuItem className="cursor-pointer gap-2" onClick={triggerFolderUpload}><IconFolderUp className="size-4 text-muted-foreground" /><span>Folder Upload</span></DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}