import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { configureApp } from "./app.factory.js";
import { AppModule } from "./app.module.js";
import { AppLoggerService } from "./common/logger.service.js";
import { EnvService } from "./config/env.js";

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  configureApp(app);

  const env = app.get(EnvService);
  const logger = app.get(AppLoggerService);
  const port = env.get("API_PORT");

  await app.listen(port);
  logger.log(`NIYYAHRA API listening on port ${String(port)}`, "Bootstrap");
}

void bootstrap();
