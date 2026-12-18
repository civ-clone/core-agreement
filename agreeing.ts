import { Agreement, agreements } from './Agreement';
import { BrokenAgreement, brokenAgreements } from './BrokenAgreement';
import AgreementEnded from './Rules/AgreementEnded';
import AgreementEnds from './Rules/AgreementEnds';
import AgreementLength from './Rules/AgreementLength';
import Deal from '@civ-clone/core-deal/Deal';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
import TermRuns from './Rules/TermRuns';

/**
 * Why an agreement ended, and who broke it, if anyone did. Those here are `done` (its length is up), `not-given` (its
 *  giver couldn't give what they owed), `broken-off` (a player ended it) and `defeated`. A term's own package, or a rule
 *  set, may have others.
 */
export type AgreementEnding = { brokenBy: Player | null; reason: string };

/** How long an agreement runs for, where no rule says. */
export const DEFAULT_LENGTH = 30;

/** How many of each giver's turns an agreement made of `deal` would run for. */
export const lengthOf = (game: Game, deal: Deal): number => {
  const lengths = game.rules.process(AgreementLength, deal);

  return lengths[lengths.length - 1] ?? DEFAULT_LENGTH;
};

/** Makes an agreement of what runs over time on `deal`, or answers `null` if nothing does. */
export const makeAgreement = (game: Game, deal: Deal): Agreement | null => {
  const terms = deal.terms().filter((term) => term.runs());

  if (terms.length === 0) {
    return null;
  }

  const agreement = new Agreement(
    deal.by(),
    deal.other(),
    terms,
    lengthOf(game, deal),
    game.turn.value()
  );

  game.extension(agreements).register(agreement);
  game.engine.emit('agreement:made', agreement);

  return agreement;
};

/** Ends `agreement`, for everything on it. Nothing happens if it has ended already. */
export const endAgreement = (
  game: Game,
  agreement: Agreement,
  ending: AgreementEnding
): void => {
  const registry = game.extension(agreements),
    { brokenBy, reason } = ending;

  if (!registry.includes(agreement)) {
    return;
  }

  registry.unregister(agreement);

  if (brokenBy !== null) {
    game
      .extension(brokenAgreements)
      .register(
        new BrokenAgreement(
          brokenBy,
          agreement.players().find((player) => player !== brokenBy)!,
          reason,
          game.turn.value()
        )
      );
  }

  game.rules.process(AgreementEnded, agreement, ending);
  game.engine.emit('agreement:ended', agreement, ending);
};

/** `player` breaks off `agreement`, which is theirs. */
export const breakOff = (
  game: Game,
  agreement: Agreement,
  player: Player
): void => {
  if (!agreement.players().includes(player)) {
    throw new TypeError('A player can only break off an agreement of theirs.');
  }

  endAgreement(game, agreement, { brokenBy: player, reason: 'broken-off' });
};

/**
 * `giver`'s turn starts: their agreements are checked for ending, newest first, and then what they owe is given, oldest
 *  first. One whose last turn this is ends with it, so it can't be broken once it is paid.
 */
export const runAgreements = (game: Game, giver: Player): void => {
  const registry = game.extension(agreements),
    owed = (): Agreement[] =>
      registry
        .getByPlayer(giver)
        .filter((agreement) => agreement.left(giver) > 0);

  owed()
    .reverse()
    .forEach((agreement) => {
      const endings = game.rules
          .process(AgreementEnds, agreement, giver)
          .filter((answer): answer is AgreementEnding => answer !== null),
        // One somebody is to blame for says more than one that nobody is, whichever rule came first.
        ending =
          endings.find(({ brokenBy }) => brokenBy !== null) ?? endings[0];

      if (ending) {
        endAgreement(game, agreement, ending);
      }
    });

  owed().forEach((agreement) => {
    // What the one before did may have ended this.
    if (!registry.includes(agreement)) {
      return;
    }

    const given = agreement
      .running(giver)
      .every((term) =>
        game.rules
          .process(TermRuns, term, agreement)
          .every((answer) => answer !== false)
      );

    if (!given) {
      endAgreement(game, agreement, { brokenBy: giver, reason: 'not-given' });

      return;
    }

    agreement.countTurn(giver);

    if (agreement.isDone()) {
      endAgreement(game, agreement, { brokenBy: null, reason: 'done' });
    }
  });
};
