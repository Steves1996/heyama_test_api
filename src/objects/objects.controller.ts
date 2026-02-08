import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Req,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiParam, ApiConsumes, ApiResponse, ApiBody } from '@nestjs/swagger';
import { ObjectsService } from './objects.service';
import { CreateObjectDto } from './dto/create-object.dto';
import { UpdateObjectDto } from './dto/update-object.dto';
import { EventsGateway } from '../gateway/events.gateway';

@ApiTags('objects')
@Controller('objects')
export class ObjectsController {
  constructor(
    private readonly objectsService: ObjectsService,
    private readonly eventsGateway: EventsGateway,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Créer un nouvel objet avec une image' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'Créer un nouvel objet avec un fichier image',
    schema: {
      type: 'object',
      properties: {
        title: {
          type: 'string',
          example: 'Mon bel objet',
          description: 'Titre de l\'objet',
        },
        description: {
          type: 'string',
          example: 'Ceci est la description de mon objet',
          description: 'Description de l\'objet',
        },
        image: {
          type: 'string',
          format: 'binary',
          description: 'Fichier image (jpg, png, gif, etc.)',
        },
      },
      required: ['title', 'description', 'image'],
    },
  })
  @ApiResponse({ status: 201, description: 'Objet créé avec succès' })
  @ApiResponse({ status: 400, description: 'Fichier image requis' })
  @UseInterceptors(FileInterceptor('image'))
  async create(
    @Body() createObjectDto: CreateObjectDto,
    @UploadedFile() file: Express.Multer.File,
    @Req() request: any,
  ) {
    if (!file) {
      throw new BadRequestException('Image file is required');
    }

    // Récupérer le host courant
    const host = `${request.protocol}://${request.get('host')}`;
    
    const object = await this.objectsService.create(createObjectDto, file, host);
    
    // Émettre l'événement en temps réel
    this.eventsGateway.emitObjectCreated(object);
    
    return object;
  }

  @Get()
  @ApiOperation({ summary: 'Récupérer tous les objets' })
  @ApiResponse({ status: 200, description: 'Liste de tous les objets' })
  async findAll() {
    return this.objectsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Récupérer un objet par son ID' })
  @ApiParam({ name: 'id', description: 'ID de l\'objet', example: '507f1f77bcf86cd799439011' })
  @ApiResponse({ status: 200, description: 'Objet trouvé' })
  @ApiResponse({ status: 404, description: 'Objet non trouvé' })
  async findOne(@Param('id') id: string) {
    return this.objectsService.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Mettre à jour un objet' })
  @ApiParam({ name: 'id', description: 'ID de l\'objet', example: '507f1f77bcf86cd799439011' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'Mettre à jour un objet avec optionnellement une nouvelle image',
    schema: {
      type: 'object',
      properties: {
        title: {
          type: 'string',
          example: 'Mon bel objet',
          description: 'Titre de l\'objet',
        },
        description: {
          type: 'string',
          example: 'Ceci est la description de mon objet',
          description: 'Description de l\'objet',
        },
        image: {
          type: 'string',
          format: 'binary',
          description: 'Nouveau fichier image (jpg, png, gif, etc.)',
        },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Objet mis à jour avec succès' })
  @ApiResponse({ status: 404, description: 'Objet non trouvé' })
  @UseInterceptors(FileInterceptor('image'))
  async update(
    @Param('id') id: string,
    @Body() updateObjectDto: UpdateObjectDto,
    @UploadedFile() file: Express.Multer.File,
    @Req() request: any,
  ) {
    // Récupérer le host courant
    const host = `${request.protocol}://${request.get('host')}`;
    
    const object = await this.objectsService.update(id, updateObjectDto, file, host);
    
    // Émettre l'événement en temps réel
    this.eventsGateway.emitObjectUpdated(object);
    
    return object;
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Supprimer un objet' })
  @ApiParam({ name: 'id', description: 'ID de l\'objet', example: '507f1f77bcf86cd799439011' })
  @ApiResponse({ status: 200, description: 'Objet supprimé avec succès' })
  @ApiResponse({ status: 404, description: 'Objet non trouvé' })
  async remove(@Param('id') id: string) {
    await this.objectsService.remove(id);
    
    // Émettre l'événement de suppression
    this.eventsGateway.emitObjectDeleted(id);
    
    return { message: 'Object deleted successfully' };
  }
}
