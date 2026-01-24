"use server";

import { auth } from "@clerk/nextjs/server";
import  prisma  from "@/lib/prisma";
import { revalidatePath, unstable_cache } from "next/cache";
import { BlobSASPermissions, BlobServiceClient } from "@azure/storage-blob";


export async function uploadFile(formData: FormData) {
  const { userId } = await auth();

  if (!userId) {
    return { error: "Unauthorized" };
  }

  const file = formData.get("file") as File;
  const folderId = formData.get("folderId") as string;

  if (!file) {
    return { error: "No file provided" };
  }

  try {

    const connectionString = process.env.AZURE_STORAGE_CONNECTION_STRING as string;
    if (!connectionString) throw new Error("Azure Storage Connection String missing");

    const blobServiceClient = BlobServiceClient.fromConnectionString(connectionString);
    const containerName = process.env.AZURE_CONTAINER_NAME as string; 
    const containerClient = blobServiceClient.getContainerClient(containerName);

    
    await containerClient.createIfNotExists(); 

    const pathPrefix = folderId && folderId !== "null" ? folderId : "root";
    const uniqueFileName = `${userId}/${pathPrefix}/${Date.now()}-${file.name}`;
    
    const blockBlobClient = containerClient.getBlockBlobClient(uniqueFileName);

   
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer); // Node.js Buffer
    
    await blockBlobClient.upload(buffer, buffer.length, {
      blobHTTPHeaders: { blobContentType: file.type }
    });

   
    await prisma.file.create({
      data: {
        name: file.name,
        size: file.size,
        type: file.type,
        url: blockBlobClient.url,
        azurePath: uniqueFileName, 
        userId: userId,
        folderId: folderId && folderId !== "null" ? folderId : null,
      },
    });

    
    revalidatePath("/my-drive");
    return { success: true };

  } catch (error) {
    console.error("Upload error:", error);
    return { error: "Failed to upload file" };
  }
}

const getCachedFileUrl = unstable_cache(async function getFileUrl(fileId: string, userId: string) {
  if (!userId) return { error: "Unauthorized" };

  try {
    const file = await prisma.file.findUnique({
      where: { id: fileId, userId },
    });

    if (!file) return { error: "File not found" };

    const connectionString = process.env.AZURE_STORAGE_CONNECTION_STRING!;
    const blobServiceClient = BlobServiceClient.fromConnectionString(connectionString);
    const containerName = process.env.AZURE_CONTAINER_NAME!;
    

    const containerClient = blobServiceClient.getContainerClient(containerName);
    const blobClient = containerClient.getBlobClient(file.azurePath);

  
    
    const sasToken = await blobClient.generateSasUrl({
      permissions: BlobSASPermissions.parse("r"), 
      expiresOn: new Date(new Date().valueOf() + 3600 * 1000), 
    });

    return { success: true, url: sasToken, type: file.type, name: file.name };

  } catch (error) {
    console.error("SAS Error:", error);
    return { error: "Failed to generate link" };
  }
},
['file-url'],
{ revalidate: 300, tags: ['file-url'] }
);

export async function getFileUrl(fileId: string) {
  const { userId } = await auth();
  if (!userId) return { error: "Unauthorized" };

  return getCachedFileUrl(fileId, userId);
}





export async function getUserTotalSize() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");



  const result = await prisma.file.aggregate({
    where: {
      userId: userId,
      isTrashed: false, 
    },
    _sum: {
      size: true,
    },
  });

  return result._sum?.size || 0;
}
