import { ConfigService } from '@nestjs/config';
export declare class UploadService {
    private readonly configService;
    private readonly logger;
    constructor(configService: ConfigService);
    uploadImage(file?: {
        originalname: string;
        mimetype: string;
        buffer: Buffer;
    }): Promise<string>;
}
