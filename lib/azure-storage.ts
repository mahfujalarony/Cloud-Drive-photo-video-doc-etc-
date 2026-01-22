import { BlobServiceClient } from "@azure/storage-blob";


if (!process.env.AZURE_CONNECTION_STRING) {
  throw new Error("Azure Storage Connection String not found");
}

const connectionString = process.env.AZURE_CONNECTION_STRING;
const containerName = "cloudstoragenextjs";


const blobService = BlobServiceClient.fromConnectionString(connectionString);
const containerClient = blobService.getContainerClient(containerName);


export { containerClient };