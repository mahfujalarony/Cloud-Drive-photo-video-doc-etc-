"use client"

import React, { useEffect, useState } from "react"

import { PhotoProvider, PhotoView } from 'react-photo-view';
import 'react-photo-view/dist/react-photo-view.css';

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { IconLoader2, IconAlertCircle } from "@tabler/icons-react"
import { getFileUrl } from "@/actions/file-actions"
import VideoPlayer from "../preview/VideoPreview"

interface FilePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  fileId: string | null;
}

export function FilePreviewModal({ isOpen, onClose, fileId }: FilePreviewModalProps) {
  const [loading, setLoading] = useState(false);
  const [fileData, setFileData] = useState<{ url: string; type: string; name: string } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen && fileId) {
      const fetchUrl = async () => {
        setLoading(true);
        setError("");
        const res = await getFileUrl(fileId);
        
        if (res.success && res.url) {
          setFileData({ url: res.url, type: res.type || "", name: res.name || "" });
        } else {
          setError("Failed to load file");
        }
        setLoading(false);
      };
      fetchUrl();
    } else {
      setFileData(null);
    }
  }, [isOpen, fileId]);

  const renderContent = () => {
    if (loading) return <div className="flex justify-center p-10"><IconLoader2 className="animate-spin size-10 text-blue-500" /></div>;
    if (error) return <div className="flex flex-col items-center p-10 text-red-500"><IconAlertCircle className="size-10 mb-2" /><p>{error}</p></div>;
    if (!fileData) return null;

    const { type, url, name } = fileData;


    if (type.startsWith("image/")) {
        return (
          <PhotoProvider>
            <div className="flex justify-center bg-black/5 rounded-lg overflow-hidden cursor-zoom-in">
              <PhotoView src={url}>
                <img 
                  src={url} 
                  alt={name} 
                  className="max-h-[70vh] w-auto object-contain hover:scale-105 transition-transform duration-300" 
                />
              </PhotoView>
            </div>
            <p className="text-center text-xs text-muted-foreground mt-2">Click image to zoom</p>
          </PhotoProvider>
        );
    }


    if (type.startsWith("video/")) {
        return <VideoPlayer src={url} />;
    }


    if (type.startsWith("audio/")) {
      return (
        <div className="flex flex-col items-center justify-center p-10 bg-slate-50 rounded-lg">
           <div className="size-20 bg-purple-100 rounded-full flex items-center justify-center mb-4">
             <span className="text-4xl">🎵</span>
           </div>
           <audio controls className="w-full mt-4">
            <source src={url} type={type} />
          </audio>
        </div>
      );
    }

    if (type === "application/pdf") {
      return <iframe src={url} className="w-full h-[70vh] rounded-lg border-none" />;
    }

    if (
        type.includes("word") || type.includes("excel") || 
        type.includes("spreadsheet") || type.includes("powerpoint") ||
        type.includes("officedocument")
      ) {
      const encodedUrl = encodeURIComponent(url);
      return <iframe src={`https://view.officeapps.live.com/op/embed.aspx?src=${encodedUrl}`} className="w-full h-[70vh] rounded-lg border-none" />;
    }

    return (
      <div className="text-center py-10">
        <p className="text-muted-foreground mb-4">Preview not available.</p>
        <a href={url} target="_blank" rel="noreferrer" className="bg-primary text-primary-foreground px-4 py-2 rounded-md">Download</a>
      </div>
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-4xl w-full p-0 overflow-hidden bg-background" aria-describedby="preview-desc">
        <DialogHeader className="px-6 py-4 border-b">
          <DialogTitle className="truncate pr-8">{fileData?.name || "File Preview"}</DialogTitle>
          <DialogDescription id="preview-desc" className="sr-only">Preview of file</DialogDescription>
        </DialogHeader>
        
        <div className="p-6">
          {renderContent()}
        </div>
      </DialogContent>
    </Dialog>
  )
}