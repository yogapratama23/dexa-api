import { Injectable, BadRequestException } from '@nestjs/common';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { Multer } from 'multer';

@Injectable()
export class MinioService {
  private s3Client: S3Client;
  private bucketName = process.env.MINIO_BUCKET_NAME!;
  private minioEndpoint = process.env.MINIO_HOST!;

  constructor() {
    this.s3Client = new S3Client({
      endpoint: this.minioEndpoint,
      region: 'us-east-1',
      credentials: {
        accessKeyId: process.env.MINIO_ROOT_USER!,
        secretAccessKey: process.env.MINIO_ROOT_PASSWORD!,
      },
      forcePathStyle: true,
    });
  }

  async uploadFile(file: Express.Multer.File): Promise<string> {
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    const uniqueFileName = `uploads/${Date.now()}_${file.originalname}`;

    try {
      const command = new PutObjectCommand({
        Bucket: this.bucketName,
        Key: uniqueFileName,
        Body: file.buffer,
        ContentType: file.mimetype,
      });

      await this.s3Client.send(command);

      // Return the direct local URL to fetch and view the image
      return `${this.minioEndpoint}/${this.bucketName}/${uniqueFileName}`;
    } catch (e) {
      throw new BadRequestException(`MinIO Upload Error: ${e}`);
    }
  }
}