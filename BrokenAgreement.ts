import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
import { defineExtension } from '@civ-clone/core-game/Extension';

/** That a player broke an agreement with another, when, and how (an `AgreementEnding`'s `reason`). */
export class BrokenAgreement extends DataObject {
  private _by: Player;
  private _reason: string;
  private _when: number;
  private _with: Player;

  constructor(by: Player, other: Player, reason: string, when: number) {
    super();

    this._by = by;
    this._reason = reason;
    this._when = when;
    this._with = other;

    this.addKey('by', 'reason', 'when', 'with');
  }

  /** The player who broke it. */
  by(): Player {
    return this._by;
  }

  reason(): string {
    return this._reason;
  }

  /** The turn it was broken on. */
  when(): number {
    return this._when;
  }

  /** The player who was let down. */
  with(): Player {
    return this._with;
  }
}

/** Every agreement broken in a game. */
export class BrokenAgreementRegistry extends EntityRegistry<BrokenAgreement> {
  private _byPlayer = this.index((broken: BrokenAgreement) => broken.by());

  constructor() {
    super(BrokenAgreement);
  }

  /** Those `player` broke, with anyone or with `other`. */
  brokenBy(player: Player, other?: Player): BrokenAgreement[] {
    return this._byPlayer
      .get(player)
      .filter((broken) => other === undefined || broken.with() === other);
  }
}

/** A game's broken agreements, saved with it. */
export const brokenAgreements = defineExtension(
  'core-agreement:broken-agreements',
  {
    create: () => new BrokenAgreementRegistry(),
    disposition: 'state',
  }
);

export default BrokenAgreement;
