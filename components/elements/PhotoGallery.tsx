"use client"

import React, { useState, useEffect } from 'react'
import { PhotoProvider, PhotoView } from 'react-photo-view'
import 'react-photo-view/dist/react-photo-view.css'
import { IconLoader2, IconPhotoOff } from '@tabler/icons-react'
import { getFileUrl } from '@/actions/file-actions' 
import { ItemActionMenu } from './ItemActionMenu'

interface PhotoGalleryProps {
  photos: any[]; 
}

export function PhotoGallery({ photos }: PhotoGalleryProps) {

  const [imagesWithUrls, setImagesWithUrls] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUrls = async () => {
      setLoading(true);
 
      const promises = photos.map(async (photo) => {
        const res = await getFileUrl(photo.id);
        if ('success' in res && res.success && res.url) {
          return { ...photo, src: res.url };
        }
        return null;
      });

      const results = await Promise.all(promises);

      setImagesWithUrls(results.filter((img) => img !== null));
      setLoading(false);
    };

    if (photos.length > 0) {
      fetchUrls();
    } else {
      setLoading(false);
    }
  }, [photos]);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <IconLoader2 className="animate-spin text-primary size-8" />
      </div>
    );
  }

  if (imagesWithUrls.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed rounded-xl bg-slate-50/50 text-muted-foreground">
        <IconPhotoOff className="size-10 mb-2 opacity-50" />
        <p>No photos available to display</p>
      </div>
    );
  }

  return (
    <PhotoProvider 
      speed={() => 800}
      easing={(type) => (type === 2 ? 'cubic-bezier(0.36, 0, 0.66, -0.56)' : 'cubic-bezier(0.34, 1.56, 0.64, 1)')}
    >
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {imagesWithUrls.map((item, index) => (
          <PhotoView key={index} src={item.src}>
            <div className="group relative aspect-square cursor-pointer overflow-hidden rounded-xl bg-gray-100 border shadow-sm">
              
     
              <img 
                src={item.src} 
                alt={item.name} 
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" 
                loading="lazy"
              />

       
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                 <p className="text-white text-xs truncate w-full font-medium">
                   {item.name}
                 </p>
              </div>


              <div 
                className="absolute top-2 right-2 z-20 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={(e) => e.stopPropagation()}
              >
                <ItemActionMenu id={item.id} type="photo" name={item.name} />
              </div>
            </div>
          </PhotoView>
        ))}
      </div>
    </PhotoProvider>
  )
}