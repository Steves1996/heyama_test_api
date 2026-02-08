import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { ValidationPipe } from "@nestjs/common";
import { NestExpressApplication } from "@nestjs/platform-express";
import { SwaggerModule, DocumentBuilder } from "@nestjs/swagger";
import { join } from "path";

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Enable CORS pour permettre les requêtes depuis web et mobile
  app.enableCors({
    origin: "*",
    methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
    credentials: true,
  });

  // Validation globale
  app.useGlobalPipes(new ValidationPipe());

  // Configuration Swagger
  const config = new DocumentBuilder()
    .setTitle('Heyama API')
    .setDescription('API pour gérer les objets avec images et événements en temps réel')
    .setVersion('1.0.0')
    .addTag('objects', 'Gestion des objets')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  // Servir les fichiers statiques (images uploadées)
  app.useStaticAssets(join(__dirname, "..", "uploads"), {
    prefix: "/uploads/",
  });

  await app.listen(3001);
  console.log("🚀 API running on http://localhost:3001");
  console.log("📚 Documentation Swagger: http://localhost:3001/api/docs");
}
bootstrap();
