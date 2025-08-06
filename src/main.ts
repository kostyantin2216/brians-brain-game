import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  await NestFactory.createApplicationContext(AppModule);
  
  console.log("Brian's Brain Game started");
  console.log("Ready for CLI commands...");

  // Keep the application running
  process.stdin.resume();
}

bootstrap();