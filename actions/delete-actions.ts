"use server";

import { auth } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma"; 
import { revalidatePath } from "next/cache";
import { BlobServiceClient } from "@azure/storage-blob";


async function deleteFromAzure(azurePath: string) {
  try {
    const connectionString = process.env.AZURE_STORAGE_CONNECTION_STRING;
    if (!connectionString) return;

    const blobServiceClient = BlobServiceClient.fromConnectionString(connectionString);
    const containerClient = blobServiceClient.getContainerClient(process.env.AZURE_CONTAINER_NAME as string);

   
    if (!(await containerClient.exists())) return;

    const blockBlobClient = containerClient.getBlockBlobClient(azurePath);
    await blockBlobClient.deleteIfExists();

   
  } catch (error: any) {
  
    if (error.code !== 'ContainerNotFound' && error.code !== 'BlobNotFound') {
      console.error(`Failed to delete blob: ${azurePath}`, error);
    }
  }
}

async function getAllFilesRecursively(folderId: string, userId: string) {
  let allFiles: { azurePath: string }[] = [];


  const files = await prisma.file.findMany({
    where: { folderId, userId },
    select: { azurePath: true } 
  });
  allFiles.push(...files);

  const subFolders = await prisma.folder.findMany({
    where: { parentId: folderId, userId },
    select: { id: true }
  });

  for (const subFolder of subFolders) {
    const subFolderFiles = await getAllFilesRecursively(subFolder.id, userId);
    allFiles.push(...subFolderFiles);
  }

  return allFiles;
}

// --- Main Action: File Delete ---
export async function deleteFile(fileId: string) {
  const { userId } = await auth();
  if (!userId) return { error: "Unauthorized" };

  try {
    const file = await prisma.file.findUnique({
      where: { id: fileId, userId },
    });

    if (!file) return { error: "File not found" };

    await deleteFromAzure(file.azurePath);

    await prisma.file.delete({
      where: { id: fileId },
    });

    revalidatePath("/my-drive");
    return { success: true };
  } catch (error) {
    return { error: "Failed to delete file" };
  }
}

// --- Main Action: Folder Delete 
export async function deleteFolder(folderId: string) {
  const { userId } = await auth();
  if (!userId) return { error: "Unauthorized" };

  try {

    const allFilesToDelete = await getAllFilesRecursively(folderId, userId);

    console.log(`Found ${allFilesToDelete.length} files to delete from Azure.`);


    const deletePromises = allFilesToDelete.map(file => deleteFromAzure(file.azurePath));
    await Promise.all(deletePromises);

    
    await prisma.folder.delete({
      where: { id: folderId, userId },
    });

    revalidatePath("/my-drive");
    return { success: true };

  } catch (error) {
    console.error("Critical error during folder deletion:", error);
    return { error: "Failed to delete folder completely" };
  }
}