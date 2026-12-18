import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { extname, join } from 'path';

@Injectable()
export class UploadService {
  private readonly logger = new Logger(UploadService.name);

  constructor(private readonly configService: ConfigService) {}

  async uploadImage(file?: { originalname: string; mimetype: string; buffer: Buffer }): Promise<string> {
    if (!file || !file.buffer) {
      throw new BadRequestException('Please upload a valid image (JPEG, PNG, WebP, GIF under 15MB).');
    }

    const cloudName = this.configService.get<string>('CLOUDINARY_CLOUD_NAME');
    const uploadPreset = this.configService.get<string>('CLOUDINARY_UPLOAD_PRESET');

    if (cloudName && uploadPreset) {
      const formData = new FormData();
      const blob = new Blob([new Uint8Array(file.buffer)], { type: file.mimetype });
      formData.append('file', blob, file.originalname);
      formData.append('upload_preset', uploadPreset);

      const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
        method: 'POST',
        body: formData,
      });

      if (res.ok) {
        const data = (await res.json()) as { secure_url: string };
        return data.secure_url;
      }
      this.logger.warn(`Cloudinary upload failed (${res.status}): ${await res.text()}`);
    }

    // Fallback to local disk in development
    const uploadsDir = join(process.cwd(), 'uploads');
    if (!existsSync(uploadsDir)) {
      mkdirSync(uploadsDir, { recursive: true });
    }
    const filename = `${Date.now()}-${Math.round(Math.random() * 1e6)}${extname(file.originalname)}`;
    writeFileSync(join(uploadsDir, filename), file.buffer);
    return `/uploads/${filename}`;
  }
}
