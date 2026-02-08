import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { ObjectsModule } from "./objects/objects.module";
import { EventsGateway } from "./gateway/events.gateway";

@Module({
  imports: [
    MongooseModule.forRoot(
      process.env.MONGODB_URI || "mongodb+srv://steveskamdem6_db_user:OpjWHbPXPEXesvhw@heyama-dev.xbewidp.mongodb.net/?appName=heyama-dev",
    ),
    ObjectsModule,
  ],
  providers: [EventsGateway],
})
export class AppModule {}

