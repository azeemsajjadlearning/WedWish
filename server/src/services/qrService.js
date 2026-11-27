const QRCode = require('qrcode');

const generateQRCodeDataURL = async (text, options = {}) => {
  try {
    const qrData = await QRCode.toDataURL(text, {
      width: options.width || 400,
      margin: options.margin || 2,
      color: {
        dark: options.darkColor || '#6E1B2E', // WedWish luxury burgundy
        light: options.lightColor || '#FFFFFF',
      },
      errorCorrectionLevel: 'H',
    });
    return qrData;
  } catch (err) {
    console.error('QR code generation error:', err);
    throw err;
  }
};

const generateQRCodeSVG = async (text, options = {}) => {
  try {
    const svgString = await QRCode.toString(text, {
      type: 'svg',
      width: options.width || 400,
      margin: options.margin || 2,
      color: {
        dark: options.darkColor || '#6E1B2E',
        light: options.lightColor || '#FFFFFF',
      },
    });
    return svgString;
  } catch (err) {
    console.error('QR code SVG generation error:', err);
    throw err;
  }
};

module.exports = {
  generateQRCodeDataURL,
  generateQRCodeSVG,
};
