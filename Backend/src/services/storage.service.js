const ImageKit = require('imagekit');

// BUG FIX: Original used wrong env var names (PUBLIC_KEY vs IMAGEKIT_PUBLIC_KEY)
// Supporting both naming conventions for compatibility
const imagekit = new ImageKit({
  publicKey: process.env.PUBLIC_KEY || process.env.IMAGEKIT_PUBLIC_KEY,
  privateKey: process.env.PRIVATE_KEY || process.env.IMAGEKIT_PRIVATE_KEY,
  urlEndpoint: process.env.URL_ENDPOINT || process.env.IMAGEKIT_URL_ENDPOINT,
});

// BUG FIX: original hardcoded fileName as 'song-{Date}.mp3' for an image upload app!
async function uploadFile(fileBase64, fileName) {
  try {
    const result = await imagekit.upload({
      file: fileBase64,                          // base64 string
      fileName: fileName || `item-${Date.now()}.jpg`, // BUG FIX: dynamic, image extension
      folder: '/lost-found',
    });
    return result;
  } catch (error) {
    throw new Error('File upload failed: ' + error.message);
  }
}

module.exports = { uploadFile };