"use client"

import { useState } from "react"
import { FileCard } from "./FileCard"
import { FilePreviewModal } from "./FilePreviewModal"

export function FileList({ files }: { files: any[] }) {
  const [previewFileId, setPreviewFileId] = useState<string | null>(null);

  if (files.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 border border-dashed rounded-lg bg-slate-50/50">
        <p className="text-sm text-muted-foreground">This folder is empty</p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {files.map((file) => (
          <FileCard 
            key={file.id} 
            file={file} 
            onPreview={(id) => setPreviewFileId(id)} 
          />
        ))}
      </div>

      
      <FilePreviewModal 
        isOpen={!!previewFileId} 
        fileId={previewFileId} 
        onClose={() => setPreviewFileId(null)} 
      />
    </>
  )
}