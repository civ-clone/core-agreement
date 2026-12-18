"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AgreementEnds = void 0;
const Rule_1 = require("@civ-clone/core-rule/Rule");
/**
 * Whether an agreement ends as `giver`'s turn starts, before they give anything, and why. The newest is asked about
 *  first, so where a player can't keep to them all, the oldest last longest. The first answer that isn't `null` is
 *  taken.
 */
class AgreementEnds extends Rule_1.default {
}
exports.AgreementEnds = AgreementEnds;
exports.default = AgreementEnds;
//# sourceMappingURL=AgreementEnds.js.map