import React from 'react'
import Link from 'next/link'
import { auth } from "@clerk/nextjs/server"
import { redirect, notFound } from "next/navigation"
import prisma from "@/lib/prisma"     
import { IconFolderFilled, IconFileText, IconArrowLeft } from "@tabler/icons-react"
import { Button } from "@/components/ui/button"
import { UploadDropdown } from "@/components/elements/UploadDropdown"
import { ItemActionMenu } from '@/components/elements/ItemActionMenu'

interface FolderPageProps {
  params: {
    folderId: string
  }
}

const FolderDetailsPage = async ({ params }: FolderPageProps) => {
  
  const resolvedParams = await params; 
  const folderId = resolvedParams.folderId;

  const { userId } = await auth();

  if (!userId) {
    return redirect("/sign-in");
  }

  const currentFolder = await prisma.folder.findFirst({
    where: {
      id: folderId,
      userId: userId,
    },
    include: {
      children: {
        orderBy: { createdAt: 'desc' }
      },
      files: {
        orderBy: { createdAt: 'desc' }
      }
    }
  });

  if (!currentFolder) {
    return notFound();
  }

  return (
    <div className="p-6 space-y-8">
      
      {/* --- HEADER --- */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href={currentFolder.parentId ? `/my-drive/${currentFolder.parentId}` : "/my-drive"}>
             <Button variant="outline" size="icon">
               <IconArrowLeft className="size-4" />
             </Button>
          </Link>
          
          <h1 className="text-2xl font-bold tracking-tight truncate max-w-[300px]">
            {currentFolder.name}
          </h1>
        </div>

        <div className='flex items-center gap-2'>
          <UploadDropdown currentFolderId={folderId} className="bg-blue-600 hover:bg-blue-500 px-3"/>
        </div>
      </div>

      {/* --- SUB-FOLDERS SECTION --- */}
      <div>
        <h2 className="text-sm font-medium text-muted-foreground mb-4 uppercase tracking-wider">
          Folders
        </h2>
        
        {currentFolder.children.length === 0 ? (
          <p className="text-sm text-muted-foreground italic">No sub-folders</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {currentFolder.children.map((subFolder) => (
              <div 
                key={subFolder.id} 
                className="group relative flex flex-col items-center justify-between p-4 bg-card border rounded-xl hover:bg-accent/50 hover:border-accent transition-all shadow-sm"
              >
                
          
                <Link href={`/my-drive/${subFolder.id}`} className="absolute inset-0 z-10" />

         
                <IconFolderFilled className="size-12 text-yellow-500 mb-3 group-hover:scale-110 transition-transform duration-200" />
             
                <div className="text-center w-full">
                  <p className="font-medium truncate text-sm" title={subFolder.name}>
                    {subFolder.name}
                  </p>
                </div>
                
    
                <div className="absolute top-2 right-2 z-20 opacity-0 group-hover:opacity-100 transition-opacity">
                  <ItemActionMenu id={subFolder.id} type="folder" name={subFolder.name} />
                </div>

              </div>
            ))}
          </div>
        )}
      </div>

      {/* --- FILES SECTION --- */}
      <div className="pt-4">
        <h2 className="text-sm font-medium text-muted-foreground mb-4 uppercase tracking-wider">
          Files
        </h2>
        
        {currentFolder.files.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 border border-dashed rounded-lg bg-slate-50/50">
            <p className="text-sm text-muted-foreground">This folder is empty</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {currentFolder.files.map((file) => (
              <div 
                key={file.id} 
                className="group relative flex flex-col items-center justify-between p-4 bg-card border rounded-xl hover:bg-accent/50 transition-all"
              >
    
                <IconFileText className="size-10 text-blue-500 mb-3" />
                
      
                <div className="text-center w-full">
                  <p className="font-medium truncate text-sm" title={file.name}>
                    {file.name}
                  </p>
                  <p className="text-[10px] text-muted-foreground mt-1">
                    {(file.size / 1024).toFixed(1)} KB
                  </p>
                </div>

             
                <div className="absolute top-2 right-2 z-20 opacity-0 group-hover:opacity-100 transition-opacity">
                  <ItemActionMenu id={file.id} type="file" name={file.name} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default FolderDetailsPage