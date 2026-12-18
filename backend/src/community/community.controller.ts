import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { PostVisibility } from '@prisma/client';
import { IsBoolean, IsEnum, IsOptional, IsString, MinLength } from 'class-validator';
import { memoryStorage } from 'multer';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UploadService } from '../common/upload.service';
import { CommunityService } from './community.service';

class CreatePostDto {
  @IsString() topic!: string;
  @IsString() @MinLength(1) content!: string;
  @IsOptional() @IsBoolean() isAnonymous?: boolean;
  @IsOptional() @IsEnum(PostVisibility) visibility?: PostVisibility;
  @IsOptional() @IsString() imageUrl?: string;
}

class CreateCommentDto {
  @IsString() @MinLength(1) content!: string;
  @IsOptional() @IsBoolean() isAnonymous?: boolean;
}

@UseGuards(JwtAuthGuard)
@Controller('community')
export class CommunityController {
  constructor(private readonly communityService: CommunityService) {}

  @Post('upload')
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
          const unique = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
          cb(null, `${unique}${extname(file.originalname)}`);
        },
      }),
    }),
  )
  uploadImage(@UploadedFile() file: { filename: string }) {
    return { imageUrl: `/uploads/${file.filename}` };
  }

  @Post('posts')
  createPost(@Req() req: { user: { userId: string } }, @Body() dto: CreatePostDto) {
    return this.communityService.createPost(
      req.user.userId,
      dto.topic,
      dto.content,
      dto.isAnonymous ?? true,
      dto.visibility ?? PostVisibility.PUBLIC,
      dto.imageUrl,
    );
  }

  @Get('posts')
  getFeed(@Req() req: { user: { userId: string } }, @Query('topic') topic?: string) {
    return this.communityService.getFeed(req.user.userId, topic);
  }

  @Post('posts/:postId/like')
  toggleLike(@Param('postId') postId: string, @Req() req: { user: { userId: string } }) {
    return this.communityService.toggleLike(postId, req.user.userId);
  }

  @Post('posts/:postId/save')
  toggleSave(@Param('postId') postId: string, @Req() req: { user: { userId: string } }) {
    return this.communityService.toggleSave(postId, req.user.userId);
  }

  @Get('saved')
  getSaved(@Req() req: { user: { userId: string } }) {
    return this.communityService.getSavedPosts(req.user.userId);
  }

  @Post('posts/:postId/comments')
  addComment(
    @Param('postId') postId: string,
    @Req() req: { user: { userId: string } },
    @Body() dto: CreateCommentDto,
  ) {
    return this.communityService.addComment(
      postId,
      req.user.userId,
      dto.content,
      dto.isAnonymous ?? true,
    );
  }

  @Get('posts/:postId/comments')
  getComments(@Param('postId') postId: string) {
    return this.communityService.getComments(postId);
  }

  @Delete('posts/:postId')
  deletePost(@Param('postId') postId: string, @Req() req: { user: { userId: string } }) {
    return this.communityService.deletePost(postId, req.user.userId);
  }
}
