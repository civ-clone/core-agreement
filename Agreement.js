"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.agreements = exports.AgreementRegistry = exports.Agreement = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/**
 * What is left of a deal between two players whose terms run over time: gold each turn, a resource lent. Each player who
 *  gives something gives it for `length` of their own turns, counted for each of them, as their turns start at different
 *  points in a round.
 */
class Agreement extends DataObject_1.DataObject {
    /** `made` is the turn it was made on. Only terms that run over time belong on one. */
    constructor(by, other, terms, length, made) {
        super();
        this._byTurns = 0;
        this._otherTurns = 0;
        if (by === other) {
            throw new TypeError('An agreement is between two players.');
        }
        if (terms.length === 0 ||
            !terms.every((term) => term.runs() &&
                term.from() !== term.to() &&
                [by, other].includes(term.from()) &&
                [by, other].includes(term.to()))) {
            throw new TypeError('An agreement has terms that run over time, between its two players.');
        }
        if (!Number.isInteger(length) || length < 1) {
            throw new TypeError('An agreement runs for a whole number of turns.');
        }
        this._by = by;
        this._length = length;
        this._made = made;
        this._other = other;
        this._terms = terms;
        this.addKey('by', 'byLeft', 'length', 'made', 'other', 'otherLeft', 'terms');
    }
    /** The player who put the deal it came from. */
    by() {
        return this._by;
    }
    /** How many more of their turns `by` gives what they give: 0 if that's nothing. */
    byLeft() {
        return this.left(this._by);
    }
    /** Counts one of `player`'s turns, once what they give has been given. */
    countTurn(player) {
        if (player === this._by) {
            this._byTurns++;
        }
        else if (player === this._other) {
            this._otherTurns++;
        }
    }
    isBetween(player, other) {
        return (player !== other &&
            [this._by, this._other].includes(player) &&
            [this._by, this._other].includes(other));
    }
    /** Whether everything on it has been given for as long as it was to be. */
    isDone() {
        return this.byLeft() === 0 && this.otherLeft() === 0;
    }
    /** How many more of their turns `player` gives what they give: 0 if that's nothing. */
    left(player) {
        return this._terms.some((term) => term.from() === player)
            ? Math.max(0, this._length -
                (player === this._by ? this._byTurns : this._otherTurns))
            : 0;
    }
    /** How many turns each giver gives for. */
    length() {
        return this._length;
    }
    /** The turn it was made on. */
    made() {
        return this._made;
    }
    /** The player the deal was put to. */
    other() {
        return this._other;
    }
    otherLeft() {
        return this.left(this._other);
    }
    players() {
        return [this._by, this._other];
    }
    /** What is still being given, or what `from` still gives. */
    running(from) {
        return this._terms.filter((term) => (from === undefined || term.from() === from) &&
            this.left(term.from()) > 0);
    }
    /** Everything on it, given in full or not. */
    terms() {
        return [...this._terms];
    }
}
exports.Agreement = Agreement;
/** The agreements in force, oldest first. One that ends is taken out. */
class AgreementRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(Agreement);
        this._byBy = this.index((agreement) => agreement.by());
        this._byOther = this.index((agreement) => agreement.other());
    }
    getByPlayer(player) {
        const found = new Set([
            ...this._byBy.get(player),
            ...this._byOther.get(player),
        ]);
        // Most players have none, and it is asked often.
        return found.size === 0
            ? []
            : this.entries().filter((agreement) => found.has(agreement));
    }
    getByPlayers(player, other) {
        return this.getByPlayer(player).filter((agreement) => agreement.isBetween(player, other));
    }
}
exports.AgreementRegistry = AgreementRegistry;
/** A game's agreements, saved with it. */
exports.agreements = (0, Extension_1.defineExtension)('core-agreement:agreements', {
    create: () => new AgreementRegistry(),
    disposition: 'state',
});
exports.default = Agreement;
//# sourceMappingURL=Agreement.js.map