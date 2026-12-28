import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Ip,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common'
import {
  checkSchema,
  equipSchema,
  joinSchema,
  lightenSchema,
  pickSchema,
  questSchema,
  registerSchema,
  rewardsSchema,
  vacationSchema,
  type InviteResult,
  type QuestInput,
  type RegisterResult,
  type Rewards,
  type State,
} from '@levelup/shared'
import { AuthGuard, Me, type Player } from './auth.guard.js'
import { GameService } from './game.service.js'
import { Limiter } from './limiter.js'
import { StateService } from './state.service.js'

@Controller('players')
export class PlayersController {
  constructor(
    private readonly game: GameService,
    private readonly read: StateService,
    private readonly limiter: Limiter,
  ) {}

  @Post()
  register(
    @Ip() ip: string,
    @Body({ schema: registerSchema }) body: { name: string; color: string },
  ): RegisterResult {
    this.limiter.take(`register:${ip}`)
    const player = this.game.register(body.name, body.color)
    return { token: player.token, state: this.read.state(player.id) }
  }
}

/** Chaque écriture renvoie l'état à jour : l'application n'a rien à recalculer. */
@Controller()
@UseGuards(AuthGuard)
export class GameController {
  constructor(
    private readonly game: GameService,
    private readonly read: StateService,
    private readonly limiter: Limiter,
  ) {}

  private after(player: Player, action: () => void): State {
    action()
    return this.read.state(player.id)
  }

  @Get('state')
  state(@Me() me: Player): State {
    return this.read.state(me.id)
  }

  @Post('team/invite')
  invite(@Me() me: Player): InviteResult {
    return this.game.invite(me)
  }

  @Post('team/join')
  @HttpCode(200)
  join(
    @Me() me: Player,
    @Ip() ip: string,
    @Body({ schema: joinSchema }) body: { code: string },
  ): State {
    this.limiter.take(`join:${ip}`)
    return this.after(me, () => this.game.join(me, body.code))
  }

  @Post('team/leave')
  @HttpCode(200)
  leave(@Me() me: Player): State {
    return this.after(me, () => this.game.leave(me))
  }

  @Put('season/rewards')
  rewards(@Me() me: Player, @Body({ schema: rewardsSchema }) body: Rewards): State {
    return this.after(me, () => this.game.setRewards(me, body))
  }

  @Post('quests')
  addQuest(@Me() me: Player, @Body({ schema: questSchema }) body: Required<QuestInput>): State {
    return this.after(me, () => this.game.addQuest(me, body))
  }

  @Patch('quests/:id')
  lighten(
    @Me() me: Player,
    @Param('id', ParseIntPipe) id: number,
    @Body({ schema: lightenSchema }) body: { perWeek: number },
  ): State {
    return this.after(me, () => this.game.lighten(me, id, body.perWeek))
  }

  @Delete('quests/:id')
  remove(@Me() me: Player, @Param('id', ParseIntPipe) id: number): State {
    return this.after(me, () => this.game.removeQuest(me, id))
  }

  @Put('quests/:id/check')
  check(
    @Me() me: Player,
    @Param('id', ParseIntPipe) id: number,
    @Body({ schema: checkSchema }) body: { date: string; done: boolean; amount: number },
  ): State {
    return this.after(me, () => this.game.check(me, id, body.date, body.done, body.amount))
  }

  @Post('chest/open')
  @HttpCode(200)
  open(@Me() me: Player): State {
    return this.after(me, () => this.game.openChest(me))
  }

  @Post('chest/pick')
  @HttpCode(200)
  pick(@Me() me: Player, @Body({ schema: pickSchema }) body: { itemId: string }): State {
    return this.after(me, () => this.game.pick(me, body.itemId))
  }

  @Put('equipment')
  equip(@Me() me: Player, @Body({ schema: equipSchema }) body: { itemIds: string[] }): State {
    return this.after(me, () => this.game.equip(me, body.itemIds))
  }

  @Put('vacation')
  vacation(@Me() me: Player, @Body({ schema: vacationSchema }) body: { on: boolean }): State {
    return this.after(me, () => this.game.vacation(me, body.on))
  }
}
