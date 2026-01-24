"use client"

import { IconFileText, IconVideo, IconMusic, IconPhoto, IconFileTypePdf } from "@tabler/icons-react"
import { ItemActionMenu } from "./ItemActionMenu"

interface FileCardProps {
  file: any; 
  onPreview: (id: string) => void;
}

export function FileCard({ file, onPreview }: FileCardProps) {

  const getIcon = (type: string) => {
    if (type.startsWith("image/")) return <IconPhoto className="size-10 text-purple-500 mb-3" />;
    if (type.startsWith("video/")) return <IconVideo className="size-10 text-red-500 mb-3" />;
    if (type.startsWith("audio/")) return <IconMusic className="size-10 text-blue-400 mb-3" />;
    if (type === "application/pdf") return <IconFileTypePdf className="size-10 text-orange-500 mb-3" />;
    return <IconFileText className="size-10 text-slate-500 mb-3" />;
  };

  return (
    <div 
      className="group relative flex flex-col items-center justify-between p-4 bg-card border rounded-xl hover:bg-accent/50 hover:border-accent transition-all cursor-pointer shadow-sm"
      onClick={() => onPreview(file.id)}
    >
      {getIcon(file.type)}
      
      <div className="text-center w-full">
        <p className="font-medium truncate text-sm" title={file.name}>
          {file.name.length > 20 ? file.name.slice(0, 17) + '...' : file.name}
        </p>
        <p className="text-[10px] text-muted-foreground mt-1">
          {(file.size / 1024 / 1024).toFixed(2)} MB
        </p>
      </div>

      <div 
        className="absolute top-2 right-2 z-20 opacity-0 group-hover:opacity-100 transition-opacity"
        onClick={(e) => e.stopPropagation()} 
      >
        <ItemActionMenu id={file.id} type="file" name={file.name.length > 20 ? file.name.slice(0, 17) + '...' : file.name} />
      </div>
    </div>
  )
}