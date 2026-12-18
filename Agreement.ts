import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
import Term from '@civ-clone/core-deal/Term';
import { defineExtension } from '@civ-clone/core-game/Extension';

/**
 * What is left of a deal between two players whose terms run over time: gold each turn, a resource lent. Each player who
 *  gives something gives it for `length` of their own turns, counted for each of them, as their turns start at different
 *  points in a round.
 */
export class Agreement extends DataObject {
  private _by: Player;
  private _byTurns: number = 0;
  private _length: number;
  private _made: number;
  private _other: Player;
  private _otherTurns: number = 0;
  private _terms: Term[];

  /** `made` is the turn it was made on. Only terms that run over time belong on one. */
  constructor(
    by: Player,
    other: Player,
    terms: Term[],
    length: number,
    made: number
  ) {
    super();

    if (by === other) {
      throw new TypeError('An agreement is between two players.');
    }

    if (
      terms.length === 0 ||
      !terms.every(
        (term) =>
          term.runs() &&
          term.from() !== term.to() &&
          [by, other].includes(term.from()) &&
          [by, other].includes(term.to())
      )
    ) {
      throw new TypeError(
        'An agreement has terms that run over time, between its two players.'
      );
    }

    if (!Number.isInteger(length) || length < 1) {
      throw new TypeError('An agreement runs for a whole number of turns.');
    }

    this._by = by;
    this._length = length;
    this._made = made;
    this._other = other;
    this._terms = terms;

    this.addKey(
      'by',
      'byLeft',
      'length',
      'made',
      'other',
      'otherLeft',
      'terms'
    );
  }

  /** The player who put the deal it came from. */
  by(): Player {
    return this._by;
  }

  /** How many more of their turns `by` gives what they give: 0 if that's nothing. */
  byLeft(): number {
    return this.left(this._by);
  }

  /** Counts one of `player`'s turns, once what they give has been given. */
  countTurn(player: Player): void {
    if (player === this._by) {
      this._byTurns++;
    } else if (player === this._other) {
      this._otherTurns++;
    }
  }

  isBetween(player: Player, other: Player): boolean {
    return (
      player !== other &&
      [this._by, this._other].includes(player) &&
      [this._by, this._other].includes(other)
    );
  }

  /** Whether everything on it has been given for as long as it was to be. */
  isDone(): boolean {
    return this.byLeft() === 0 && this.otherLeft() === 0;
  }

  /** How many more of their turns `player` gives what they give: 0 if that's nothing. */
  left(player: Player): number {
    return this._terms.some((term) => term.from() === player)
      ? Math.max(
          0,
          this._length -
            (player === this._by ? this._byTurns : this._otherTurns)
        )
      : 0;
  }

  /** How many turns each giver gives for. */
  length(): number {
    return this._length;
  }

  /** The turn it was made on. */
  made(): number {
    return this._made;
  }

  /** The player the deal was put to. */
  other(): Player {
    return this._other;
  }

  otherLeft(): number {
    return this.left(this._other);
  }

  players(): [Player, Player] {
    return [this._by, this._other];
  }

  /** What is still being given, or what `from` still gives. */
  running(from?: Player): Term[] {
    return this._terms.filter(
      (term) =>
        (from === undefined || term.from() === from) &&
        this.left(term.from()) > 0
    );
  }

  /** Everything on it, given in full or not. */
  terms(): Term[] {
    return [...this._terms];
  }
}

/** The agreements in force, oldest first. One that ends is taken out. */
export class AgreementRegistry extends EntityRegistry<Agreement> {
  private _byBy = this.index((agreement: Agreement) => agreement.by());
  private _byOther = this.index((agreement: Agreement) => agreement.other());

  constructor() {
    super(Agreement);
  }

  getByPlayer(player: Player): Agreement[] {
    const found = new Set([
      ...this._byBy.get(player),
      ...this._byOther.get(player),
    ]);

    // Most players have none, and it is asked often.
    return found.size === 0
      ? []
      : this.entries().filter((agreement) => found.has(agreement));
  }

  getByPlayers(player: Player, other: Player): Agreement[] {
    return this.getByPlayer(player).filter((agreement) =>
      agreement.isBetween(player, other)
    );
  }
}

/** A game's agreements, saved with it. */
export const agreements = defineExtension('core-agreement:agreements', {
  create: () => new AgreementRegistry(),
  disposition: 'state',
});

export default Agreement;
