import { BlobServiceClient } from "@azure/storage-blob";


const containerName = process.env.AZURE_CONTAINER_NAME as string;
const sasToken = process.env.AZURE_API_KEY as string;
const storageAccountName = process.env.AZURE_STORAGE_ACCOUNT_NAME as string;





const uploadUrl = `https://${storageAccountName}.blob.core.windows.net/?${sasToken}`;
console.log(uploadUrl);



const blobService = new BlobServiceClient(uploadUrl);



const containerClient =
  blobService.getContainerClient(containerName);




export const isStorageConfigured = () => {
  return !storageAccountName || !sasToken ? false : true;
};



export const getBlobsInContainer = async () => {
  const returnedBlobUrls = [];


  for await (const blob of containerClient.listBlobsFlat()) {
    console.log(`${blob.name}`);

    const blobItem = {
      url: `https://${storageAccountName}.blob.core.windows.net/${containerName}/${blob.name}?${sasToken}`,
      name: blob.name
    }


    returnedBlobUrls.push(blobItem);
  }

  return returnedBlobUrls;
};


const createBlobInContainer = async (file: File) => {

  const blobClient = containerClient.getBlockBlobClient(file.name);


  const options = { blobHTTPHeaders: { blobContentType: file.type } };


  await blobClient.uploadData(file, options);
};

const uploadFileToBlob = async (file: File | null) => {
  if (!file) return;


  await createBlobInContainer(file);
};


export default uploadFileToBlob;