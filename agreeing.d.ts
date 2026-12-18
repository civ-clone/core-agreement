import { Agreement } from './Agreement';
import Deal from '@civ-clone/core-deal/Deal';
import Game from '@civ-clone/core-game/Game';
import Player from '@civ-clone/core-player/Player';
/**
 * Why an agreement ended, and who broke it, if anyone did. Those here are `done` (its length is up), `not-given` (its
 *  giver couldn't give what they owed), `broken-off` (a player ended it) and `defeated`. A term's own package, or a rule
 *  set, may have others.
 */
export type AgreementEnding = {
  brokenBy: Player | null;
  reason: string;
};
/** How long an agreement runs for, where no rule says. */
export declare const DEFAULT_LENGTH = 30;
/** How many of each giver's turns an agreement made of `deal` would run for. */
export declare const lengthOf: (game: Game, deal: Deal) => number;
/** Makes an agreement of what runs over time on `deal`, or answers `null` if nothing does. */
export declare const makeAgreement: (
  game: Game,
  deal: Deal
) => Agreement | null;
/** Ends `agreement`, for everything on it. Nothing happens if it has ended already. */
export declare const endAgreement: (
  game: Game,
  agreement: Agreement,
  ending: AgreementEnding
) => void;
/** `player` breaks off `agreement`, which is theirs. */
export declare const breakOff: (
  game: Game,
  agreement: Agreement,
  player: Player
) => void;
/**
 * `giver`'s turn starts: their agreements are checked for ending, newest first, and then what they owe is given, oldest
 *  first. One whose last turn this is ends with it, so it can't be broken once it is paid.
 */
export declare const runAgreements: (game: Game, giver: Player) => void;
