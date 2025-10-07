import { HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { S3 } from 'aws-sdk';
import { ConfigService } from '@nestjs/config';
import { v4 as uuid } from 'uuid';

@Injectable()
export class FilesService {
  constructor(private readonly configService: ConfigService) {}
  logger: Logger = new Logger(FilesService.name)
  async uploadPublicFile(dataFile: Express.Multer.File) {
    try {
      const {buffer, originalname,mimetype} = dataFile
      const s3 = new S3();
      const uploadResult = await s3
        .upload({
          Bucket: this.configService.get('AWS_PUBLIC_BUCKET_NAME'),
          Body: buffer,
          Key: `profileImages/${uuid()}-${originalname}`,
          ContentType:mimetype
        })
        .promise();

        this.logger.log("Image uploaded success fully")
      
      return uploadResult.Location      
    } catch (error) {
      this.logger.error(error?.message??"Image upload failed ")
      throw new HttpException(error?.message ?? "Internal Server Error",HttpStatus.INTERNAL_SERVER_ERROR)
    }
  }

}
