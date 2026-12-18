"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.brokenAgreements = exports.BrokenAgreementRegistry = exports.BrokenAgreement = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/** That a player broke an agreement with another, when, and how (an `AgreementEnding`'s `reason`). */
class BrokenAgreement extends DataObject_1.DataObject {
    constructor(by, other, reason, when) {
        super();
        this._by = by;
        this._reason = reason;
        this._when = when;
        this._with = other;
        this.addKey('by', 'reason', 'when', 'with');
    }
    /** The player who broke it. */
    by() {
        return this._by;
    }
    reason() {
        return this._reason;
    }
    /** The turn it was broken on. */
    when() {
        return this._when;
    }
    /** The player who was let down. */
    with() {
        return this._with;
    }
}
exports.BrokenAgreement = BrokenAgreement;
/** Every agreement broken in a game. */
class BrokenAgreementRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(BrokenAgreement);
        this._byPlayer = this.index((broken) => broken.by());
    }
    /** Those `player` broke, with anyone or with `other`. */
    brokenBy(player, other) {
        return this._byPlayer
            .get(player)
            .filter((broken) => other === undefined || broken.with() === other);
    }
}
exports.BrokenAgreementRegistry = BrokenAgreementRegistry;
/** A game's broken agreements, saved with it. */
exports.brokenAgreements = (0, Extension_1.defineExtension)('core-agreement:broken-agreements', {
    create: () => new BrokenAgreementRegistry(),
    disposition: 'state',
});
exports.default = BrokenAgreement;
//# sourceMappingURL=BrokenAgreement.js.map