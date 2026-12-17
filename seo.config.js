// Single source of truth for all SEO copy. The domain itself is NOT stored here:
// it comes from VITE_SITE_URL at build time (set on the `cloudflare` branch only).

export const NAME = 'HEIC Converter';

export const pages = [
  {
    key: 'home',
    path: '/',
    format: 'jpeg',
    label: 'JPG',
    title: 'HEIC Converter: HEIC to JPG, PNG, WebP (Free, No Upload)',
    desc: 'Convert HEIC to JPG, PNG or WebP online for free. Batch convert iPhone photos in your browser. No upload, no signup, no watermark. Photos never leave your device.',
    h1: 'HEIC converter,<br /><em>beautifully simple.</em>',
    lede: 'Drop your HEIC files and get clean JPG, PNG or WebP in seconds. Nothing is uploaded. Conversion happens right here in your browser.',
    about:
      'HEIC (also called HEIF) is the default photo format on iPhones. It saves space, but many Windows apps, websites and email clients cannot open it. This free HEIC converter turns your photos into JPG, PNG or WebP right in your browser, so you can share, edit and upload them anywhere.',
  },
  {
    key: 'jpg',
    path: '/heic-to-jpg/',
    format: 'jpeg',
    label: 'JPG',
    title: 'HEIC to JPG Converter: Free, Private, No Upload',
    desc: 'Convert HEIC to JPG in seconds. Free batch converter for iPhone photos with adjustable quality and ZIP download. Runs in your browser, nothing is uploaded.',
    h1: 'Convert HEIC to JPG,<br /><em>in seconds.</em>',
    lede: 'Turn iPhone HEIC photos into universally compatible JPG files. Batch convert, adjust quality and download everything as a ZIP. Nothing is uploaded.',
    about:
      'JPG is the most compatible image format on the web. Converting HEIC to JPG makes your iPhone photos open on Windows, Android, social networks, email and every photo editor. Choose a quality level to balance file size and sharpness.',
  },
  {
    key: 'png',
    path: '/heic-to-png/',
    format: 'png',
    label: 'PNG',
    title: 'HEIC to PNG Converter: Free, Lossless, No Upload',
    desc: 'Convert HEIC to PNG online for free. Lossless quality, batch support and ZIP download. Runs entirely in your browser, so your photos stay private.',
    h1: 'Convert HEIC to PNG,<br /><em>lossless.</em>',
    lede: 'Get sharp, lossless PNG files from your iPhone photos. Batch convert in your browser and download them all as a ZIP. Nothing is uploaded.',
    about:
      'PNG is lossless, so it keeps every detail and supports transparency. Converting HEIC to PNG is ideal for editing, screenshots and design work, though PNG files are larger than JPG.',
  },
  {
    key: 'webp',
    path: '/heic-to-webp/',
    format: 'webp',
    label: 'WebP',
    title: 'HEIC to WebP Converter: Free, Small Files, No Upload',
    desc: 'Convert HEIC to WebP online for free. Smaller files than JPG at similar quality, with batch support and ZIP download. Private, in your browser.',
    h1: 'Convert HEIC to WebP,<br /><em>smaller files.</em>',
    lede: 'Create compact WebP images from your iPhone photos, perfect for fast websites. Batch convert in your browser. Nothing is uploaded.',
    about:
      'WebP gives smaller files than JPG at similar quality, which is great for websites and fast loading pages. Convert HEIC to WebP here. If your browser cannot encode WebP (Safari for example), the tool falls back to PNG and tells you.',
  },
];

export const steps = [
  { name: 'Add your HEIC files', text: 'Drag and drop HEIC or HEIF photos onto the page, click to browse, or paste them. You can add as many as you like.' },
  { name: 'Choose format and quality', text: 'Pick JPG, PNG or WebP and set the quality with the slider. Photos convert instantly in your browser.' },
  { name: 'Download your images', text: 'Download each photo on its own, or grab everything as a single ZIP file.' },
];

export const faq = [
  {
    q: 'What is a HEIC file?',
    a: 'HEIC is a modern image format, based on HEIF, that iPhones and iPads use by default. It stores photos at high quality in much smaller files than JPG, but many apps and websites on Windows and Android cannot open it.',
  },
  {
    q: 'How do I convert HEIC to JPG for free?',
    a: 'Open this page, drop your HEIC files in, choose JPG and download the results. It is free, needs no signup and adds no watermark.',
  },
  {
    q: 'Are my photos uploaded to a server?',
    a: 'No. All conversion happens inside your browser using WebAssembly. Your photos never leave your device, which makes this converter safe for private pictures.',
  },
  {
    q: 'How do I open HEIC files on Windows?',
    a: 'Windows needs an extra codec to view HEIC. The easier fix is to convert the files to JPG or PNG with this page, then open them in any app.',
  },
  {
    q: 'How can I stop my iPhone from saving photos as HEIC?',
    a: 'On your iPhone go to Settings, Camera, Formats and choose Most Compatible. New photos are then saved as JPG. Existing HEIC photos can be converted here.',
  },
  {
    q: 'Does converting reduce image quality?',
    a: 'PNG is lossless, so nothing is lost. JPG and WebP are lossy, but the default 92 percent quality looks the same to the eye. Raise the slider for even higher quality. Conversion also removes metadata such as location from the output.',
  },
  {
    q: 'Can I convert many HEIC files at once?',
    a: 'Yes. Drop in as many files as you want and download them together as a ZIP. There is no file limit, only the memory of your device.',
  },
  {
    q: 'Which browsers and devices are supported?',
    a: 'Any modern browser works, including Chrome, Edge, Firefox and Safari, on Windows, macOS, Linux, Android and iOS.',
  },
];

export const compare = [
  ['HEIC', 'Saving space on iPhone', 'Lossy, high', 'Smallest', 'Apple devices, limited elsewhere'],
  ['JPG', 'Sharing and uploading', 'Lossy', 'Small', 'Everything'],
  ['PNG', 'Editing and design', 'Lossless', 'Largest', 'Everything'],
  ['WebP', 'Websites', 'Lossy or lossless', 'Very small', 'Modern browsers'],
];
