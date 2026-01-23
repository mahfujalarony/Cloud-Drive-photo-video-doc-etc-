import React from 'react'
import Link from 'next/link'
import { auth } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"
import prisma from "@/lib/prisma" 
import { IconFolderFilled, IconFileText } from "@tabler/icons-react"
import { ItemActionMenu } from '@/components/elements/ItemActionMenu'
import { FileList } from '@/components/elements/FileList' 

const DashboardPage = async () => {
  const { userId } = await auth();
  
  if (!userId) {
    return redirect("/sign-in");
  }

  
  const folders = await prisma.folder.findMany({
    where: {
      userId: userId,
      parentId: null,
    },
    orderBy: {
      createdAt: "desc",
    },
  });


  const files = await prisma.file.findMany({
    where: {
      userId: userId,
      folderId: null, 
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <div className="p-6 space-y-8">
      
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">My Drive</h1>
      </div>

      {/* --- FOLDERS SECTION --- */}
      <div>
        <h2 className="text-sm font-medium text-muted-foreground mb-4 uppercase tracking-wider">
          Folders
        </h2>

        {folders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 border-2 border-dashed rounded-lg text-muted-foreground mb-8">
            <p>No folders found</p>
            <span className="text-xs">Create a new folder to get started.</span>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {folders.map((folder) => (
              <div 
                key={folder.id} 
                className="group relative flex flex-col items-center justify-between p-4 bg-card border rounded-xl hover:bg-accent/50 hover:border-accent transition-all shadow-sm"
              >
                
           
                <Link 
                  href={`/my-drive/${folder.id}`} 
                  className="absolute inset-0 z-10" 
                />
            
                <IconFolderFilled className="size-12 text-yellow-500 mb-3 group-hover:scale-110 transition-transform duration-200" />
                
       
                <div className="text-center w-full">
                  <p className="font-medium truncate text-sm" title={folder.name}>
                    {folder.name}
                  </p>
                  
                  <p className="text-[10px] text-muted-foreground mt-1">
                    {folder.createdAt.toLocaleDateString()}
                  </p>
                </div>

                <div className="absolute top-2 right-2 z-20 opacity-0 group-hover:opacity-100 transition-opacity">
                  <ItemActionMenu id={folder.id} type="folder" name={folder.name} />
                </div>

              </div>
            ))}
          </div>
        )}
      </div>

      {/* --- FILES SECTION --- */}
      <FileList files={files} />
      
    </div>
  )
}

export default DashboardPage