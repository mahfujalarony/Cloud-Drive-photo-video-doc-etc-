"use server";

import { auth } from "@clerk/nextjs/server";
import prisma from "../lib/prisma"; 
import { revalidatePath } from "next/cache";



export async function createFolder(formData: FormData) {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  const name = formData.get("name") as string;


  const parentId = formData.get("parentId") as string;

  if (!name) {
    return { error: "Folder name is required" };
  }

  try {
    await prisma.folder.create({
      data: {
        name: name,
        userId: userId,
        parentId: parentId && parentId !== "null" ? parentId : null,
      },
    });


    revalidatePath("/dashboard"); 
    return { success: true };

  } catch (error) {
    console.error("Error creating folder:", error);
    return { error: "Failed to create folder" };
  }
}