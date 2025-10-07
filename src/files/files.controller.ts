import { Controller, HttpException, HttpStatus, Logger, Post, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { User } from '../users/decorators/user.decorator';
import { GetUser } from '../users/dto/get-user.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { FilesService } from './files.service';

@ApiTags('Uploadfiles')
@Controller('files')
export class FilesController {
    logger:Logger = new Logger(FilesController.name)

    constructor(private filesService:FilesService){}
    
  @UseGuards(JwtAuthGuard)
  @Post('upload')
  @ApiBearerAuth()
  @UseInterceptors(FileInterceptor('file'))
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { // 👈 this property
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @ApiConsumes('multipart/form-data')
  
  async upload(@UploadedFile() file: Express.Multer.File) {
    try {
      if(!file){
        throw new HttpException("Please add a file", HttpStatus.BAD_REQUEST);
      }
      if(!file.mimetype.startsWith('image')){
        throw new HttpException("Please upload an image file", HttpStatus.BAD_REQUEST);
      }
      return this.filesService.uploadPublicFile(file);
    } catch (error) {
      this.logger.error(error);
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
  }
}
