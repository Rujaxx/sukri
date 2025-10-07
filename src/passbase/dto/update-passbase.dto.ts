import { PartialType } from '@nestjs/swagger';
import { CreatePassbaseDto } from './create-passbase.dto';

export class UpdatePassbaseDto extends PartialType(CreatePassbaseDto) {}
