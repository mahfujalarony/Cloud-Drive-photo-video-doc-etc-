"use client";

import { useState } from "react";
import { MoreVertical, Trash2, FolderOpen, FileText } from "lucide-react"; // বা Tabler icons
import { deleteFile, deleteFolder } from "@/actions/delete-actions";
import { toast } from "sonner";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface ActionMenuProps {
  id: string;
  type: "file" | "folder" | "photo";
  name: string;
}

export function ItemActionMenu({ id, type, name }: ActionMenuProps) {
  const [isAlertOpen, setIsAlertOpen] = useState(false);

  const handleDelete = async () => {
    const toastId = toast.loading("Deleting...");
    
    let result;
    if (type === "file" || type === "photo") {
      result = await deleteFile(id);
    } else {
      result = await deleteFolder(id);
    }

    toast.dismiss(toastId);

    if (result.success) {
      toast.success(`${type} deleted`);
      
      // Dispatch event to update storage info
      window.dispatchEvent(new Event('storage-updated'))
    } else {
      toast.error("Delete failed");
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger className="h-8 w-8 flex items-center justify-center rounded-full hover:bg-muted transition-colors outline-none">
          <MoreVertical className="h-4 w-4 text-muted-foreground" />
          <span className="sr-only">Actions</span>
        </DropdownMenuTrigger>
        
        <DropdownMenuContent align="end">
         
          <DropdownMenuItem 
            onClick={() => setIsAlertOpen(true)}
            className="text-red-600 focus:text-red-600 focus:bg-red-50 cursor-pointer gap-2"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>


      <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete <span className="font-bold">"{name}"</span>
              {type === 'folder' && " and all its contents"} form your drive.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}