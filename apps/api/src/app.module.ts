import { Controller, Get, Global, Inject, Module, type OnApplicationShutdown } from '@nestjs/common'
import { loadConfig, type AppConfig } from './config.js'
import { openDatabase, type Db } from './db/database.js'
import { AuthGuard } from './game/auth.guard.js'
import { GameController, PlayersController } from './game/game.controller.js'
import { GameService } from './game/game.service.js'
import { Limiter } from './game/limiter.js'
import { StateService } from './game/state.service.js'
import { CLOCK, CONFIG, DB, type Clock } from './tokens.js'

@Controller('health')
class HealthController {
  @Get()
  health() {
    return { status: 'ok' }
  }
}

@Global()
@Module({
  providers: [
    { provide: CONFIG, useFactory: (): AppConfig => loadConfig() },
    { provide: CLOCK, useValue: (() => new Date()) satisfies Clock },
    { provide: DB, inject: [CONFIG], useFactory: (c: AppConfig): Db => openDatabase(c.dbFile) },
  ],
  exports: [CONFIG, CLOCK, DB],
})
class CoreModule implements OnApplicationShutdown {
  constructor(@Inject(DB) private readonly db: Db) {}

  onApplicationShutdown(): void {
    this.db.$client.close()
  }
}

@Module({
  imports: [CoreModule],
  controllers: [HealthController, PlayersController, GameController],
  providers: [GameService, StateService, Limiter, AuthGuard],
})
export class AppModule {}
