import { Module } from '@nestjs/common';
import { CliService } from './cli/cli.service';
import { GameService } from './game/providers/game.service';
import { GameServiceImpl } from './game/providers/impl/game.service-impl';

@Module({
    providers: [
        {
            provide: GameService,
            useClass: GameServiceImpl,
        },
        CliService
    ],
})
export class AppModule { }
