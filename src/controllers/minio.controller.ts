import { Controller, Post, UploadedFile, UseInterceptors } from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { MinioService } from "services/minio.service";

@Controller('minio')
export class MinioController {
    constructor(
        private readonly minioService: MinioService
    ) {}

    @Post('upload-image')
    @UseInterceptors(FileInterceptor('image'))
    async uploadImage(@UploadedFile() file: Express.Multer.File) {
        const url = await this.minioService.uploadFile(file);
        return { url };
    }
}