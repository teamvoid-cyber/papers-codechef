
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
} from "@aws-sdk/client-s3";

import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { randomUUID } from "node:crypto";

function getB2Client() {
  const keyId = process.env.B2_KEY_ID;
  const applicationKey = process.env.B2_APPLICATION_KEY;
  const endpoint = process.env.B2_ENDPOINT;
  const region = process.env.B2_REGION;

  if (!keyId || !applicationKey || !endpoint || !region) {
    throw new Error("Backblaze B2 environment variables are missing");
  }

  return new S3Client({
    endpoint,
    region,
    forcePathStyle: true,
    credentials: {
      accessKeyId: keyId,
      secretAccessKey: applicationKey,
    },
  });
}

function getBucketName() {
  const bucketName = process.env.B2_BUCKET_NAME;

  if (!bucketName) {
    throw new Error("Backblaze bucket name is missing");
  }

  return bucketName;
}

// Upload a PDF and return its private object key.
export async function uploadPDF(folder: string, buffer: Buffer) {
  const client = getB2Client();
  const bucketName = getBucketName();

  const fileKey = `${folder}/${randomUUID()}.pdf`;

  await client.send(
    new PutObjectCommand({
      Bucket: bucketName,
      Key: fileKey,
      Body: buffer,
      ContentType: "application/pdf",
    }),
  );

  return fileKey;
}

// Generate a temporary URL for viewing or downloading a PDF.
export async function getPDFSignedUrl(fileKey: string) {
  const client = getB2Client();
  const bucketName = getBucketName();

  return getSignedUrl(
    client,
    new GetObjectCommand({
      Bucket: bucketName,
      Key: fileKey,
    }),
    { expiresIn: 3600 },
  );
}

// Generate a temporary URL for checking whether a PDF exists.
export async function getPDFHeadSignedUrl(fileKey: string) {
  const client = getB2Client();
  const bucketName = getBucketName();

  return getSignedUrl(
    client,
    new HeadObjectCommand({
      Bucket: bucketName,
      Key: fileKey,
    }),
    { expiresIn: 3600 },
  );
}
