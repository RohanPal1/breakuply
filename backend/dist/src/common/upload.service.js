"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var UploadService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.UploadService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const fs_1 = require("fs");
const path_1 = require("path");
let UploadService = UploadService_1 = class UploadService {
    configService;
    logger = new common_1.Logger(UploadService_1.name);
    constructor(configService) {
        this.configService = configService;
    }
    async uploadImage(file) {
        if (!file || !file.buffer) {
            throw new common_1.BadRequestException('Please upload a valid image (JPEG, PNG, WebP, GIF under 15MB).');
        }
        const cloudName = this.configService.get('CLOUDINARY_CLOUD_NAME');
        const uploadPreset = this.configService.get('CLOUDINARY_UPLOAD_PRESET');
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
                const data = (await res.json());
                return data.secure_url;
            }
            this.logger.warn(`Cloudinary upload failed (${res.status}): ${await res.text()}`);
        }
        const uploadsDir = (0, path_1.join)(process.cwd(), 'uploads');
        if (!(0, fs_1.existsSync)(uploadsDir)) {
            (0, fs_1.mkdirSync)(uploadsDir, { recursive: true });
        }
        const filename = `${Date.now()}-${Math.round(Math.random() * 1e6)}${(0, path_1.extname)(file.originalname)}`;
        (0, fs_1.writeFileSync)((0, path_1.join)(uploadsDir, filename), file.buffer);
        return `/uploads/${filename}`;
    }
};
exports.UploadService = UploadService;
exports.UploadService = UploadService = UploadService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], UploadService);
//# sourceMappingURL=upload.service.js.map