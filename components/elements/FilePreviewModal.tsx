"use client"

import React, { useEffect, useState } from "react"

import { PhotoProvider, PhotoView } from 'react-photo-view';
import 'react-photo-view/dist/react-photo-view.css';

import { IconLoader2, IconAlertCircle, IconX } from "@tabler/icons-react"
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
        
        if ('success' in res && res.success && res.url) {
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

  // Close on Escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    
    if (isOpen) {
      window.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }
    
    return () => {
      window.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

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
                  className="max-h-[80vh] w-auto object-contain hover:scale-105 transition-transform duration-300" 
                />
              </PhotoView>
            </div>
            <p className="text-center text-xs text-muted-foreground mt-2">Click image to zoom</p>
          </PhotoProvider>
        );
    }

    if (type.startsWith("video/")) {
        return (
          <div className="w-full">
            <VideoPlayer src={url} />
          </div>
        );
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
      return <iframe src={url} className="w-full h-[80vh] rounded-lg border-none" />;
    }

    if (
        type.includes("word") || type.includes("excel") || 
        type.includes("spreadsheet") || type.includes("powerpoint") ||
        type.includes("officedocument")
      ) {
      const encodedUrl = encodeURIComponent(url);
      return <iframe src={`https://view.officeapps.live.com/op/embed.aspx?src=${encodedUrl}`} className="w-full h-[80vh] rounded-lg border-none" />;
    }

    return (
      <div className="text-center py-10">
        <p className="text-muted-foreground mb-4">Preview not available.</p>
        <a href={url} target="_blank" rel="noreferrer" className="bg-primary text-primary-foreground px-4 py-2 rounded-md">Download</a>
      </div>
    );
  };

  if (!isOpen) return null;

  const isVideo = fileData?.type.startsWith("video/");

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 animate-in fade-in duration-200"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div 
          className={`
            ${isVideo ? 'max-w-7xl w-full' : 'max-w-4xl w-full'}
            bg-background rounded-2xl shadow-2xl 
            pointer-events-auto
            animate-in zoom-in-95 duration-200
            flex flex-col
            max-h-[95vh]
          `}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b shrink-0">
            <h2 className="text-lg font-semibold truncate pr-8">
              {fileData?.name || "File Preview"}
            </h2>
            <button
              onClick={onClose}
              className="size-8 rounded-full hover:bg-muted flex items-center justify-center transition-colors"
            >
              <IconX className="size-5" />
            </button>
          </div>

          {/* Content */}
          <div className="overflow-auto p-6">
            {renderContent()}
          </div>
        </div>
      </div>
    </>
  );
}