import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
import Term from '@civ-clone/core-deal/Term';
/**
 * What is left of a deal between two players whose terms run over time: gold each turn, a resource lent. Each player who
 *  gives something gives it for `length` of their own turns, counted for each of them, as their turns start at different
 *  points in a round.
 */
export declare class Agreement extends DataObject {
  private _by;
  private _byTurns;
  private _length;
  private _made;
  private _other;
  private _otherTurns;
  private _terms;
  /** `made` is the turn it was made on. Only terms that run over time belong on one. */
  constructor(
    by: Player,
    other: Player,
    terms: Term[],
    length: number,
    made: number
  );
  /** The player who put the deal it came from. */
  by(): Player;
  /** How many more of their turns `by` gives what they give: 0 if that's nothing. */
  byLeft(): number;
  /** Counts one of `player`'s turns, once what they give has been given. */
  countTurn(player: Player): void;
  isBetween(player: Player, other: Player): boolean;
  /** Whether everything on it has been given for as long as it was to be. */
  isDone(): boolean;
  /** How many more of their turns `player` gives what they give: 0 if that's nothing. */
  left(player: Player): number;
  /** How many turns each giver gives for. */
  length(): number;
  /** The turn it was made on. */
  made(): number;
  /** The player the deal was put to. */
  other(): Player;
  otherLeft(): number;
  players(): [Player, Player];
  /** What is still being given, or what `from` still gives. */
  running(from?: Player): Term[];
  /** Everything on it, given in full or not. */
  terms(): Term[];
}
/** The agreements in force, oldest first. One that ends is taken out. */
export declare class AgreementRegistry extends EntityRegistry<Agreement> {
  private _byBy;
  private _byOther;
  constructor();
  getByPlayer(player: Player): Agreement[];
  getByPlayers(player: Player, other: Player): Agreement[];
}
/** A game's agreements, saved with it. */
export declare const agreements: import('@civ-clone/core-game/Extension').Extension<AgreementRegistry>;
export default Agreement;
