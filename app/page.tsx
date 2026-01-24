import React from 'react'
import { auth } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"
import prisma from "@/lib/prisma"
import { FileList } from "@/components/elements/FileList" 
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { IconPhoto, IconVideo, IconMusic, IconFileText, IconFiles } from "@tabler/icons-react"
import { PhotoGallery } from '@/components/elements/PhotoGallery'
import { ItemActionMenu } from '@/components/elements/ItemActionMenu'


const page = async () => {
  const { userId } = await auth();
  
  if (!userId) {
    return redirect("/sign-in");
  }

  const allFiles = await prisma.file.findMany({
    where: {
      userId: userId,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  const photos = allFiles.filter(f => f.type.startsWith("image/"));
  const videos = allFiles.filter(f => f.type.startsWith("video/"));
  const audio = allFiles.filter(f => f.type.startsWith("audio/"));
  const docs = allFiles.filter(f => 
    f.type === "application/pdf" || 
    f.type.includes("word") || 
    f.type.includes("document") ||
    f.type.includes("text")
  );
  

  const others = allFiles.filter(f => 
    !f.type.startsWith("image/") && 
    !f.type.startsWith("video/") && 
    !f.type.startsWith("audio/") && 
    !f.type.includes("pdf") && 
    !f.type.includes("word") &&
    !f.type.includes("document") &&
    !f.type.includes("text")
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold tracking-tight">Media Gallery</h1>
        <p className="text-sm text-muted-foreground">Total Files: {allFiles.length}</p>
      </div>

    
      <Tabs defaultValue="photos" className="w-full">
        <TabsList className="grid w-full grid-cols-5 mb-8">
          <TabsTrigger value="photos" className="flex items-center gap-2">
            <IconPhoto className="size-4" /> <span className='hidden md:block'>Photos</span> ({photos.length})
          </TabsTrigger>
          <TabsTrigger value="videos" className="flex items-center gap-2">
            <IconVideo className="size-4" /> <span className='hidden md:block'>Videos</span> ({videos.length})
          </TabsTrigger>
          <TabsTrigger value="music" className="flex items-center gap-2">
            <IconMusic className="size-4" /> <span className='hidden md:block'>Music</span> ({audio.length})
          </TabsTrigger>
          <TabsTrigger value="documents" className="flex items-center gap-2">
            <IconFileText className="size-4" />  <span className='hidden md:block'>Docs</span> ({docs.length})
          </TabsTrigger>
          <TabsTrigger value="others" className="flex items-center gap-2">
            <IconFiles className="size-4" /> <span className='hidden md:block'>Others</span> ({others.length})
          </TabsTrigger>
        </TabsList>

        {/* --- PHOTOS --- */}
        <TabsContent value="photos" className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                  <IconPhoto className="text-purple-500" /> Photo Gallery
              </h3>
            </div>
            
        
            <PhotoGallery photos={photos} />
            
        </TabsContent>

        {/* --- VIDEOS --- */}
        <TabsContent value="videos" className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
                <IconVideo className="text-red-500" /> All Videos
            </h3>
            <FileList files={videos} />
        </TabsContent>

        {/* --- MUSIC --- */}
        <TabsContent value="music" className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
                <IconMusic className="text-blue-500" /> All Audio Files
            </h3>
            <FileList files={audio} />
        </TabsContent>

        {/* --- DOCUMENTS --- */}
        <TabsContent value="documents" className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
                <IconFileText className="text-orange-500" /> Documents & PDFs
            </h3>
            <FileList files={docs} />
        </TabsContent>

        {/* --- OTHERS --- */}
        <TabsContent value="others" className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
                <IconFiles className="text-slate-500" /> Other Files
            </h3>
            <FileList files={others} />
        </TabsContent>

      </Tabs>
    </div>
  )
}

export default page