const ImageKit = require('imagekit');
const fs = require('fs');
const path = require('path');

// Without ImageKit keys, photos are saved in Backend/uploads (served by app.js at /uploads)
const UPLOAD_DIR = path.join(__dirname, '../../uploads');

// Support both naming conventions for the env vars
const publicKey = process.env.PUBLIC_KEY || process.env.IMAGEKIT_PUBLIC_KEY;
const privateKey = process.env.PRIVATE_KEY || process.env.IMAGEKIT_PRIVATE_KEY;
const urlEndpoint = process.env.URL_ENDPOINT || process.env.IMAGEKIT_URL_ENDPOINT;

// ImageKit is optional: only create the client when real keys are present.
// Blank values and the "your_..." placeholders from .env.example count as not configured.
const isReal = (value) => Boolean(value) && !value.includes('your_');

const imagekit =
  isReal(publicKey) && isReal(privateKey) && isReal(urlEndpoint)
    ? new ImageKit({ publicKey, privateKey, urlEndpoint })
    : null;

if (!imagekit) {  console.log('ImageKit not configured: photos will be saved locally in Backend/uploads');

}

async function uploadFile(fileBase64, fileName) {
    // No ImageKit keys: save the photo on this computer instead
  if (!imagekit) {
    try {
      fs.mkdirSync(UPLOAD_DIR, { recursive: true });
      // path.basename blocks names like "../../something"
      const safeName = path.basename(fileName || `item-${Date.now()}.jpg`);
      fs.writeFileSync(path.join(UPLOAD_DIR, safeName), Buffer.from(fileBase64, 'base64'));
      const port = process.env.PORT || 5000;
      return { url: `http://localhost:${port}/uploads/${safeName}` };
    } catch (error) {
      throw new Error('Local file save failed: ' + error.message);
    }
  }

  try {
    const result = await imagekit.upload({
      file: fileBase64, // base64 string
      fileName: fileName || `item-${Date.now()}.jpg`,
      folder: '/lost-found',
    });
    return result;
  } catch (error) {
    throw new Error('File upload failed: ' + error.message);
  }
}

module.exports = { uploadFile };