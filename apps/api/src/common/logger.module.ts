import { Global, Module } from "@nestjs/common";
import { AppLoggerService } from "./logger.service.js";

@Global()
@Module({
  providers: [
    {
      provide: AppLoggerService,
      useFactory: () => new AppLoggerService(),
    },
  ],
  exports: [AppLoggerService],
})
export class LoggerModule {}
