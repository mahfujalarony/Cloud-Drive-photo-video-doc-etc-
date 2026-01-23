import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { BlobServiceClient } from "@azure/storage-blob";
import prisma from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File;
    const folderId = formData.get("folderId") as string;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const connectionString = process.env.AZURE_STORAGE_CONNECTION_STRING as string;
    if (!connectionString) {
      return NextResponse.json({ error: "Azure config missing" }, { status: 500 });
    }

    const blobServiceClient = BlobServiceClient.fromConnectionString(connectionString);
    const containerClient = blobServiceClient.getContainerClient(process.env.AZURE_CONTAINER_NAME as string);
    await containerClient.createIfNotExists();

    const pathPrefix = folderId && folderId !== "null" ? folderId : "root";
    const uniqueFileName = `${userId}/${pathPrefix}/${Date.now()}-${file.name}`;
    const blockBlobClient = containerClient.getBlockBlobClient(uniqueFileName);


    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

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

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}