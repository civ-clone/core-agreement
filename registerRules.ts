import { Agreement, agreements } from './Agreement';
import {
  DEFAULT_LENGTH,
  endAgreement,
  makeAgreement,
  runAgreements,
} from './agreeing';
import AgreementLength from './Rules/AgreementLength';
import BrokenAgreement from './BrokenAgreement';
import Deal from '@civ-clone/core-deal/Deal';
import DealRuns from '@civ-clone/core-deal/Rules/DealRuns';
import Defeated from '@civ-clone/core-player/Rules/Defeated';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Low from '@civ-clone/core-rule/Priorities/Low';
import Player from '@civ-clone/core-player/Player';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { defaultGame } from '@civ-clone/core-game/defaultGame';

/** Agreements in `game`: a deal with terms that run over time leaves one, which runs as its givers' turns start. */
export const register = (game: Game): void => {
  game.classes.register(Agreement, BrokenAgreement);

  game.rules.register(
    new DealRuns(
      'core-agreement:deal/runs/make-agreement',
      new Effect((deal: Deal): void => {
        makeAgreement(game, deal);
      })
    ),
    new AgreementLength(
      'core-agreement:agreement/length/default',
      new Effect((): number => DEFAULT_LENGTH)
    ),
    // After their cities have paid in, so a player can pay out of this turn's gold.
    new TurnStart(
      'core-agreement:player/turn-start/run-agreements',
      new Low(),
      new Effect((player: Player): void => runAgreements(game, player))
    ),
    new Defeated(
      'core-agreement:player/defeated/end-agreements',
      new Effect((player: Player): void =>
        game
          .extension(agreements)
          .getByPlayer(player)
          .forEach((agreement) =>
            endAgreement(game, agreement, {
              brokenBy: null,
              reason: 'defeated',
            })
          )
      )
    )
  );
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
