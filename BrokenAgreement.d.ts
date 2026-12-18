import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
/** That a player broke an agreement with another, when, and how (an `AgreementEnding`'s `reason`). */
export declare class BrokenAgreement extends DataObject {
  private _by;
  private _reason;
  private _when;
  private _with;
  constructor(by: Player, other: Player, reason: string, when: number);
  /** The player who broke it. */
  by(): Player;
  reason(): string;
  /** The turn it was broken on. */
  when(): number;
  /** The player who was let down. */
  with(): Player;
}
/** Every agreement broken in a game. */
export declare class BrokenAgreementRegistry extends EntityRegistry<BrokenAgreement> {
  private _byPlayer;
  constructor();
  /** Those `player` broke, with anyone or with `other`. */
  brokenBy(player: Player, other?: Player): BrokenAgreement[];
}
/** A game's broken agreements, saved with it. */
export declare const brokenAgreements: import('@civ-clone/core-game/Extension').Extension<BrokenAgreementRegistry>;
export default BrokenAgreement;
