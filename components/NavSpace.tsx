"use client"

import React, { useEffect, useState } from 'react'
import { getUserTotalSize } from '@/actions/file-actions'
import { Progress } from '@/components/ui/progress'
import { IconCloudUpload, IconRefresh } from '@tabler/icons-react'
import { useRouter } from 'next/navigation'

function NavSpace() {
  const [usedSpace, setUsedSpace] = useState(0)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  
  // 1 GB = 1073741824 bytes
  const totalSpace = 1073741824
  
  const fetchSpace = async () => {
    setLoading(true)
    try {
      const used = await getUserTotalSize()
      setUsedSpace(used)
    } catch (error) {
      console.error('Failed to fetch space:', error)
    } finally {
      setLoading(false)
    }
  }
  
  useEffect(() => {
    fetchSpace()
    
    // Listen for storage update events
    const handleStorageUpdate = () => {
      console.log('Storage updated, refreshing...')
      fetchSpace()
    }
    
    window.addEventListener('storage-updated', handleStorageUpdate)
    
    // Auto refresh every 30 seconds
    const interval = setInterval(() => {
      fetchSpace()
    }, 30000)
    
    return () => {
      window.removeEventListener('storage-updated', handleStorageUpdate)
      clearInterval(interval)
    }
  }, [])
  
  // Convert bytes to human readable format
  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
  }
  
  // Calculate percentage
  const usagePercentage = Math.min((usedSpace / totalSpace) * 100, 100)
  
  if (loading) {
    return (
      <div className="px-4 py-3 border rounded-lg bg-card animate-pulse">
        <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
        <div className="h-2 bg-muted rounded w-full"></div>
      </div>
    )
  }
  
  return (
    <div className="px-4 py-3 border rounded-lg bg-card/50 backdrop-blur-sm">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <IconCloudUpload className="size-4 text-primary" />
          <span className="text-xs font-medium text-muted-foreground">Storage</span>
        </div>
        <button
          onClick={() => {
            router.refresh()
            fetchSpace()
          }}
          disabled={loading}
          className="size-5 flex items-center justify-center hover:bg-muted rounded transition-colors disabled:opacity-50"
          title="Refresh storage"
        >
          <IconRefresh className={`size-3.5 text-muted-foreground ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>
      
      <Progress 
        value={usagePercentage} 
        className="h-2 mb-2"
      />
      
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">
          {formatBytes(usedSpace)} used
        </span>
        <span className="font-medium">
          {formatBytes(totalSpace)} total
        </span>
      </div>
      
      {usagePercentage > 90 && (
        <p className="text-[10px] text-orange-500 mt-1">
          ⚠️ Storage almost full!
        </p>
      )}
      
      {usagePercentage >= 100 && (
        <p className="text-[10px] text-red-500 mt-1">
          🚫 Storage limit reached!
        </p>
      )}
    </div>
  )
}

export default NavSpace
