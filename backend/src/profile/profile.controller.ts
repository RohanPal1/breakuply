import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ConnectionMode } from '@prisma/client';
import { IsArray, IsBoolean, IsEnum, IsOptional, IsString } from 'class-validator';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ProfileService } from './profile.service';

class UpdateProfileDto {
  @IsOptional() @IsString() displayName?: string;
  @IsOptional() @IsString() gender?: string;
  @IsOptional() @IsString() city?: string;
  @IsOptional() @IsString() bio?: string;
  @IsOptional() @IsArray() @IsString({ each: true }) languages?: string[];
  @IsOptional() @IsArray() @IsString({ each: true }) hobbies?: string[];
  @IsOptional() @IsString() communicationPref?: string;
  @IsOptional() @IsArray() @IsEnum(ConnectionMode, { each: true }) connectionModes?: ConnectionMode[];
  @IsOptional() @IsBoolean() showLocation?: boolean;
  @IsOptional() @IsBoolean() isPublic?: boolean;
}

class UpdateBreakupProfileDto {
  @IsOptional() @IsString() duration?: string;
  @IsOptional() @IsString() breakupDate?: string;
  @IsOptional() @IsString() breakupReason?: string;
  @IsOptional() @IsString() emotionalStage?: string;
  @IsOptional() @IsArray() @IsString({ each: true }) tags?: string[];
  @IsOptional() @IsBoolean() isVisibleToMatches?: boolean;
}

@UseGuards(JwtAuthGuard)
@Controller('profile')
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Get('me')
  getMe(@Req() req: { user: { userId: string } }) {
    return this.profileService.getMyProfile(req.user.userId);
  }

  @Get(':userId')
  getPublicProfile(
    @Req() req: { user: { userId: string } },
    @Param('userId') targetUserId: string,
  ) {
    return this.profileService.getPublicProfile(req.user.userId, targetUserId);
  }

  @Put('me')
  updateProfile(@Req() req: { user: { userId: string } }, @Body() dto: UpdateProfileDto) {
    return this.profileService.updateProfile(req.user.userId, dto);
  }

  @Post('avatar')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 15 * 1024 * 1024 },
      fileFilter: (_req: unknown, file: { mimetype: string }, cb: (err: Error | null, accept: boolean) => void) => {
        const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
        cb(null, allowed.includes(file.mimetype));
      },
      storage: diskStorage({
        destination: './uploads',
        filename: (
          _req: unknown,
          file: { originalname: string },
          cb: (error: Error | null, filename: string) => void,
        ) => {
          const unique = `avatar-${Date.now()}-${Math.round(Math.random() * 1e6)}`;
          cb(null, `${unique}${extname(file.originalname)}`);
        },
      }),
    }),
  )
  uploadAvatar(
    @Req() req: { user: { userId: string } },
    @UploadedFile() file: { filename: string },
  ) {
    return this.profileService.updateAvatar(req.user.userId, `/uploads/${file.filename}`);
  }

  @Put('me/breakup')
  updateBreakupProfile(
    @Req() req: { user: { userId: string } },
    @Body() dto: UpdateBreakupProfileDto,
  ) {
    return this.profileService.updateBreakupProfile(req.user.userId, dto);
  }
}
