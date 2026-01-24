// components/providers/DragDropProvider.tsx
"use client"

import React, { createContext, useContext, useState, useCallback, useRef } from "react"
import { toast } from "sonner"
import axios from "axios"
import { useRouter, usePathname } from "next/navigation"
import { Progress } from "@/components/ui/progress"
import { IconCheck, IconFileText, IconX } from "@tabler/icons-react"

interface UploadingFile {
  name: string
  progress: number
  status: 'uploading' | 'complete' | 'error'
}

interface DragDropContextType {
  isDragging: boolean
  setIsDragging: (value: boolean) => void
  uploadFiles: (files: FileList | File[], folderId?: string) => Promise<void>
  currentFolderId?: string
  setCurrentFolderId: (id: string | undefined) => void
  isUploading: boolean
  uploadingFiles: UploadingFile[]
  currentFileIndex: number
}

const DragDropContext = createContext<DragDropContextType | undefined>(undefined)

export function useDragDrop() {
  const context = useContext(DragDropContext)
  if (!context) {
    throw new Error("useDragDrop must be used within DragDropProvider")
  }
  return context
}

export function DragDropProvider({ children }: { children: React.ReactNode }) {
  const [isDragging, setIsDragging] = useState(false)
  const [currentFolderId, setCurrentFolderId] = useState<string | undefined>()
  const router = useRouter()
  const pathname = usePathname()

  // Upload UI State
  const [isUploading, setIsUploading] = useState(false)
  const [uploadingFiles, setUploadingFiles] = useState<UploadingFile[]>([])
  const [currentFileIndex, setCurrentFileIndex] = useState(0)
  const [allComplete, setAllComplete] = useState(false)

  const dragCounter = useRef(0)

  // Extract folder ID from pathname automatically
  React.useEffect(() => {
    if (pathname?.includes("/my-drive/")) {
      const folderId = pathname.split("/my-drive/")[1]
      setCurrentFolderId(folderId || undefined)
    } else {
      setCurrentFolderId(undefined)
    }
  }, [pathname])

  const uploadFiles = useCallback(
    async (files: FileList | File[], folderId?: string) => {
      const fileArray = Array.from(files)
      if (fileArray.length === 0) return



      const MAX_FILE_SIZE = 10 * 1024 * 1024

      
      const oversizedFiles = fileArray.filter(f => f.size > MAX_FILE_SIZE)
      
      if (oversizedFiles.length > 0) {
        const fileNames = oversizedFiles.map(f => f.name).join(', ')
        toast.error(`File size limit exceeded! Files larger than 10MB cannot be uploaded: ${fileNames}`, {
          duration: 5000,
        })
        return
      }

      const targetFolderId = folderId || currentFolderId

      // Initialize upload state
      const initialFiles: UploadingFile[] = fileArray.map(f => ({
        name: f.name,
        progress: 0,
        status: 'uploading' as const
      }))

      setUploadingFiles(initialFiles)
      setCurrentFileIndex(0)
      setIsUploading(true)
      setAllComplete(false)

      // Upload files sequentially
      for (let i = 0; i < fileArray.length; i++) {
        const file = fileArray[i]
        setCurrentFileIndex(i)

        const formData = new FormData()
        formData.append("file", file)
        formData.append("folderId", targetFolderId || "null")

try {
  await axios.post("/api/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    maxContentLength: Infinity,
    maxBodyLength: Infinity,
    timeout: 300000,
    onUploadProgress: (progressEvent) => {
      if (progressEvent.total) {
        const percentCompleted = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total
        )
        
        setUploadingFiles(prev => 
          prev.map((f, idx) => 
            idx === i ? { ...f, progress: percentCompleted } : f
          )
        )
      }
    },
  })
} catch (error) {
          console.error(error)
          
          // Mark file as error
          setUploadingFiles(prev => 
            prev.map((f, idx) => 
              idx === i ? { ...f, status: 'error' as const } : f
            )
          )
          
          toast.error(`Failed to upload ${file.name}`)
        }
      }

      // All uploads complete
      setAllComplete(true)
      const successCount = uploadingFiles.filter(f => f.status !== 'error').length
      
      if (successCount > 0) {
        toast.success(`${successCount} file(s) uploaded successfully`)
        router.refresh()
        
        // Dispatch event to update storage info
        window.dispatchEvent(new Event('storage-updated'))
      }

      // Auto close after 3 seconds
      setTimeout(() => {
        setIsUploading(false)
        setAllComplete(false)
        setUploadingFiles([])
        setCurrentFileIndex(0)
      }, 3000)
    },
    [currentFolderId, router]
  )

  // Global drag-drop handlers
  React.useEffect(() => {
    const handleDragEnter = (e: DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      dragCounter.current++
      if (e.dataTransfer?.items && e.dataTransfer.items.length > 0) {
        setIsDragging(true)
      }
    }

    const handleDragLeave = (e: DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      dragCounter.current--
      if (dragCounter.current === 0) {
        setIsDragging(false)
      }
    }

    const handleDragOver = (e: DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
    }

    const handleDrop = (e: DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      setIsDragging(false)
      dragCounter.current = 0

      if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) {
        uploadFiles(e.dataTransfer.files)
      }
    }

    window.addEventListener("dragenter", handleDragEnter)
    window.addEventListener("dragleave", handleDragLeave)
    window.addEventListener("dragover", handleDragOver)
    window.addEventListener("drop", handleDrop)

    return () => {
      window.removeEventListener("dragenter", handleDragEnter)
      window.removeEventListener("dragleave", handleDragLeave)
      window.removeEventListener("dragover", handleDragOver)
      window.removeEventListener("drop", handleDrop)
    }
  }, [uploadFiles])

  const currentFile = uploadingFiles[currentFileIndex]

  return (
    <DragDropContext.Provider
      value={{
        isDragging,
        setIsDragging,
        uploadFiles,
        currentFolderId,
        setCurrentFolderId,
        isUploading,
        uploadingFiles,
        currentFileIndex
      }}
    >
      {children}

      {/* Global Drag Overlay */}
      {isDragging && (
        <div className="fixed inset-0 z-[999] bg-primary/10 backdrop-blur-sm border-4 border-dashed border-primary flex items-center justify-center animate-in fade-in duration-200">
          <div className="bg-background/95 rounded-2xl shadow-2xl p-12 text-center border-2 border-primary">
            <div className="size-20 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
              <IconFileText className="size-10 text-primary" />
            </div>
            <h3 className="text-2xl font-bold mb-2">Drop files to upload</h3>
            <p className="text-muted-foreground">
              {currentFolderId ? "Files will be uploaded to current folder" : "Files will be uploaded to My Drive"}
            </p>
          </div>
        </div>
      )}

      {/* Upload Progress Widget */}
      {isUploading && currentFile && (
        <div className="fixed bottom-6 right-6 z-[100] w-80 bg-background border rounded-lg shadow-2xl overflow-hidden animate-in slide-in-from-bottom-5 duration-300">
          <div className="bg-primary/90 text-primary-foreground px-4 py-3 flex items-center justify-between">
            <span className="font-medium text-sm">
              {allComplete
                ? "Upload complete"
                : `Uploading ${currentFileIndex + 1} of ${uploadingFiles.length}...`}
            </span>
            <button
              onClick={() => setIsUploading(false)}
              className="hover:bg-primary-foreground/20 rounded p-1 transition-colors"
            >
              <IconX className="size-4" />
            </button>
          </div>

          <div className="p-4 bg-card space-y-3">
            {/* Current File */}
            <div className="flex items-center gap-3">
              <div className="flex-shrink-0">
                {currentFile.status === 'complete' ? (
                  <div className="size-8 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                    <IconCheck className="size-5" />
                  </div>
                ) : (
                  <IconFileText className="size-8 text-blue-500" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate" title={currentFile.name}>
                  {currentFile.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {currentFile.status === 'complete' 
                    ? "Saved to Drive" 
                    : `${currentFile.progress}% uploaded`}
                </p>
              </div>
            </div>

            {/* Progress Bar */}
            {currentFile.status === 'uploading' && (
              <div className="space-y-1">
                <Progress value={currentFile.progress} className="h-1.5" />
                {currentFile.progress === 100 && (
                  <p className="text-[10px] text-blue-500 text-center animate-pulse">
                    Finishing up...
                  </p>
                )}
              </div>
            )}

            {/* Show remaining files count */}
            {uploadingFiles.length > 1 && (
              <div className="text-xs text-muted-foreground text-center pt-2 border-t">
                {uploadingFiles.filter(f => f.status === 'complete').length} of {uploadingFiles.length} complete
              </div>
            )}
          </div>
        </div>
      )}
    </DragDropContext.Provider>
  )
}