import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ObjectEntity, ObjectDocument } from './object.schema';
import { CreateObjectDto } from './dto/create-object.dto';
import { UpdateObjectDto } from './dto/update-object.dto';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class ObjectsService {
  private uploadDir = path.join(process.cwd(), 'uploads');

  constructor(
    @InjectModel(ObjectEntity.name)
    private objectModel: Model<ObjectDocument>,
  ) {
    // Créer le dossier uploads s'il n'existe pas
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  async create(
    createObjectDto: CreateObjectDto,
    file: Express.Multer.File,
    host: string,
  ): Promise<ObjectDocument> {
    // Simuler l'upload S3 en sauvegardant localement
    const fileName = `${Date.now()}-${file.originalname}`;
    const filePath = path.join(this.uploadDir, fileName);
    
    fs.writeFileSync(filePath, file.buffer);

    // Utiliser le host courant pour construire l'URL
    const imageUrl = `${host}/uploads/${fileName}`;

    const createdObject = new this.objectModel({
      ...createObjectDto,
      imageUrl,
      createdAt: new Date(),
    });

    return createdObject.save();
  }

  async findAll(): Promise<ObjectDocument[]> {
    return this.objectModel.find().sort({ createdAt: -1 }).exec();
  }

  async findOne(id: string): Promise<ObjectDocument> {
    const object = await this.objectModel.findById(id).exec();
    if (!object) {
      throw new NotFoundException(`Object with ID ${id} not found`);
    }
    return object;
  }

  async remove(id: string): Promise<void> {
    const object = await this.findOne(id);
    
    // Supprimer l'image du système de fichiers
    const fileName = object.imageUrl.split('/').pop();
    const filePath = path.join(this.uploadDir, fileName);
    
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await this.objectModel.findByIdAndDelete(id).exec();
  }

  async update(
    id: string,
    updateObjectDto: UpdateObjectDto,
    file?: Express.Multer.File,
    host?: string,
  ): Promise<ObjectDocument> {
    const object = await this.findOne(id);
    const updateData: any = { ...updateObjectDto };

    // Si un nouveau fichier est fourni
    if (file) {
      // Supprimer l'ancienne image
      const oldFileName = object.imageUrl.split('/').pop();
      const oldFilePath = path.join(this.uploadDir, oldFileName);
      
      if (fs.existsSync(oldFilePath)) {
        fs.unlinkSync(oldFilePath);
      }

      // Sauvegarder la nouvelle image
      const fileName = `${Date.now()}-${file.originalname}`;
      const filePath = path.join(this.uploadDir, fileName);
      
      fs.writeFileSync(filePath, file.buffer);

      // Utiliser le host courant pour construire l'URL
      updateData.imageUrl = `${host}/uploads/${fileName}`;
    }

    const updatedObject = await this.objectModel.findByIdAndUpdate(
      id,
      updateData,
      { new: true },
    ).exec();

    return updatedObject;
  }
}
