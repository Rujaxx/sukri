import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { FilesService } from './files.service';
import { FilesController } from './files.controller';

@Global()
@Module({
    imports:[ConfigModule],
    exports:[FilesService],
    providers:[FilesService],
    controllers: [FilesController]
})
export class FilesModule {}
