import {
  BadRequestException,
  Controller,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../auth/enums/user-role.enum';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import type { JwtUser } from '../auth/interfaces/jwt-user.interface';
import { CloudinaryService } from './cloudinary.service';

const imageFileFilter = (
  _req: unknown,
  file: Express.Multer.File,
  callback: (error: Error | null, acceptFile: boolean) => void,
) => {
  if (!file.mimetype.startsWith('image/')) {
    callback(new BadRequestException('Only image files are allowed'), false);
    return;
  }

  callback(null, true);
};

@ApiTags('Upload')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.GYM_ADMIN)
@Controller('upload')
export class UploadController {
  constructor(private readonly cloudinaryService: CloudinaryService) {}

  @Post('gym-logo')
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @ApiOperation({ summary: 'Upload gym logo' })
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      fileFilter: imageFileFilter,
      limits: { fileSize: 2 * 1024 * 1024 },
    }),
  )
  async uploadGymLogo(@CurrentUser() user: JwtUser, @UploadedFile() file?: Express.Multer.File) {
    if (!user.gymId) {
      throw new BadRequestException('Gym admin is not linked to any gym');
    }

    if (!file) {
      throw new BadRequestException('File is required');
    }

    const uploadResult = await this.cloudinaryService.uploadImage(
      file.buffer,
      `gym-management/${user.gymId}/gym-logos`,
    );

    return {
      message: 'Gym logo uploaded successfully',
      url: uploadResult.secureUrl,
      publicId: uploadResult.publicId,
    };
  }

  @Post('member-photo')
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @ApiOperation({ summary: 'Upload member photo' })
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      fileFilter: imageFileFilter,
      limits: { fileSize: 2 * 1024 * 1024 },
    }),
  )
  async uploadMemberPhoto(@CurrentUser() user: JwtUser, @UploadedFile() file?: Express.Multer.File) {
    if (!user.gymId) {
      throw new BadRequestException('Gym admin is not linked to any gym');
    }

    if (!file) {
      throw new BadRequestException('File is required');
    }

    const uploadResult = await this.cloudinaryService.uploadImage(
      file.buffer,
      `gym-management/${user.gymId}/member-photos`,
    );

    return {
      message: 'Member photo uploaded successfully',
      url: uploadResult.secureUrl,
      publicId: uploadResult.publicId,
    };
  }
}
