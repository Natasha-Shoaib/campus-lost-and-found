const ImageKit = require('imagekit');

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

if (!imagekit) {
  console.log('ImageKit not configured: photo uploads are skipped');
}

async function uploadFile(fileBase64, fileName) {
  // No ImageKit keys: skip the upload so the rest of the app keeps working
  if (!imagekit) {
    return { url: null };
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