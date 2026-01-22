import Image from "next/image";

interface BlobItem {
    url: string;
    name: string;
  }

interface DisplayImagesFromContainerProps {
    blobList: BlobItem[];
  }

const DisplayImagesFromContainer = ({blobList}: DisplayImagesFromContainerProps) => (
    <div>
      <h2>Container items</h2>
      <ul>
        {blobList.map((item) => {
          return (
            <li key={item.name}>
              <div>
                {item.name}
                <br />
                <Image src={item.url} alt={item.name} height="200" />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );

  export default DisplayImagesFromContainer;