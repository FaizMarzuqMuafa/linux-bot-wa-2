import * as fsModule from "fs";
import * as axiosModule from "axios";
import * as fileTypeModule from "file-type";
const fs = (fsModule.default ?? fsModule);
const axios = (axiosModule.default ?? axiosModule);
const { fromBuffer } = (fileTypeModule.default ?? fileTypeModule);

async function uploaden(filePath) {
  const buffer = fs.readFileSync(filePath);
  const { ext, mime } = (await fromBuffer(buffer)) || {};
  const fileName = Date.now() + "." + ext;

  const folder = "uploads";
  const responsej = await axios.post("https://pxpic.com/getSignedUrl", { folder, fileName }, {
    headers: {
      "Content-Type": "application/json",
    },
  });

  const { presignedUrl } = responsej.data;

  await axios.put(presignedUrl, buffer, {
    headers: {
      "Content-Type": mime,
    },
  });

  const cdnDomain = "https://files.fotoenhancer.com/uploads/";
  const sourceFileUrl = cdnDomain + fileName;

  return sourceFileUrl;
}

export default { uploaden }