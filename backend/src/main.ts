import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Configuration CORS pour permettre la communication depuis le frontend (port 3000)
  app.enableCors({
    origin: 'http://localhost:3000', 
    methods: 'GET',
    credentials: true,
  });

  // Démarrage sur le port 4000
  await app.listen(4000); 
  
  console.log('NestJS Backend is running on: http://localhost:4000');
}
bootstrap();