"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const Agreement_1 = require("./Agreement");
const agreeing_1 = require("./agreeing");
const AgreementLength_1 = require("./Rules/AgreementLength");
const BrokenAgreement_1 = require("./BrokenAgreement");
const DealRuns_1 = require("@civ-clone/core-deal/Rules/DealRuns");
const Defeated_1 = require("@civ-clone/core-player/Rules/Defeated");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Low_1 = require("@civ-clone/core-rule/Priorities/Low");
const TurnStart_1 = require("@civ-clone/core-player/Rules/TurnStart");
const defaultGame_1 = require("@civ-clone/core-game/defaultGame");
/** Agreements in `game`: a deal with terms that run over time leaves one, which runs as its givers' turns start. */
const register = (game) => {
    game.classes.register(Agreement_1.Agreement, BrokenAgreement_1.default);
    game.rules.register(new DealRuns_1.default('core-agreement:deal/runs/make-agreement', new Effect_1.default((deal) => {
        (0, agreeing_1.makeAgreement)(game, deal);
    })), new AgreementLength_1.default('core-agreement:agreement/length/default', new Effect_1.default(() => agreeing_1.DEFAULT_LENGTH)), 
    // After their cities have paid in, so a player can pay out of this turn's gold.
    new TurnStart_1.default('core-agreement:player/turn-start/run-agreements', new Low_1.default(), new Effect_1.default((player) => (0, agreeing_1.runAgreements)(game, player))), new Defeated_1.default('core-agreement:player/defeated/end-agreements', new Effect_1.default((player) => game
        .extension(Agreement_1.agreements)
        .getByPlayer(player)
        .forEach((agreement) => (0, agreeing_1.endAgreement)(game, agreement, {
        brokenBy: null,
        reason: 'defeated',
    })))));
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(defaultGame_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map