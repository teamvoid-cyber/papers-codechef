import { PDFDocument } from "pdf-lib";
import sharp from "sharp";

const DEFAULT_PDF_SAVE_OPTIONS = {
  useObjectStreams: true,
  compress: true,
};
const MAX_IMAGE_DIMENSION = 1600;
const JPEG_QUALITY = 0.72;


const MAX_IMAGE_PIXELS = 40_000_000;

async function normalizeImage(file: File): Promise<Buffer> {
  const rawBytes = Buffer.from(await file.arrayBuffer());

  const image = sharp(rawBytes, {
    limitInputPixels: MAX_IMAGE_PIXELS,
    animated: false,
  });

  // Inspect dimensions before processing pixels.
  const metadata = await image.metadata();

  if (
    !metadata.width ||
    !metadata.height ||
    metadata.width * metadata.height > MAX_IMAGE_PIXELS
  ) {
    throw new Error("Image dimensions exceed the allowed limit.");
  }

  return image
    .rotate()
    .resize({
      width: MAX_IMAGE_DIMENSION,
      height: MAX_IMAGE_DIMENSION,
      fit: "inside",
      withoutEnlargement: true,
    })
    .jpeg({
      quality: Math.round(JPEG_QUALITY * 100),
      chromaSubsampling: "4:2:0",
    })
    .toBuffer();
}


export async function createPDFfromImages(files: File[]): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();

  for (const file of files) {
    const normalizedBytes = await normalizeImage(file);
    const img = await pdfDoc.embedJpg(normalizedBytes);
    const page = pdfDoc.addPage([img.width, img.height]);
    page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
  }

  return pdfDoc.save(DEFAULT_PDF_SAVE_OPTIONS);
}

export async function compressPDF(pdfBytes: Uint8Array): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.load(pdfBytes);
  return pdfDoc.save(DEFAULT_PDF_SAVE_OPTIONS);
}