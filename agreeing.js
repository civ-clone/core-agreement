"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.runAgreements = exports.breakOff = exports.endAgreement = exports.makeAgreement = exports.lengthOf = exports.DEFAULT_LENGTH = void 0;
const Agreement_1 = require("./Agreement");
const BrokenAgreement_1 = require("./BrokenAgreement");
const AgreementEnded_1 = require("./Rules/AgreementEnded");
const AgreementEnds_1 = require("./Rules/AgreementEnds");
const AgreementLength_1 = require("./Rules/AgreementLength");
const TermRuns_1 = require("./Rules/TermRuns");
/** How long an agreement runs for, where no rule says. */
exports.DEFAULT_LENGTH = 30;
/** How many of each giver's turns an agreement made of `deal` would run for. */
const lengthOf = (game, deal) => {
    var _a;
    const lengths = game.rules.process(AgreementLength_1.default, deal);
    return (_a = lengths[lengths.length - 1]) !== null && _a !== void 0 ? _a : exports.DEFAULT_LENGTH;
};
exports.lengthOf = lengthOf;
/** Makes an agreement of what runs over time on `deal`, or answers `null` if nothing does. */
const makeAgreement = (game, deal) => {
    const terms = deal.terms().filter((term) => term.runs());
    if (terms.length === 0) {
        return null;
    }
    const agreement = new Agreement_1.Agreement(deal.by(), deal.other(), terms, (0, exports.lengthOf)(game, deal), game.turn.value());
    game.extension(Agreement_1.agreements).register(agreement);
    game.engine.emit('agreement:made', agreement);
    return agreement;
};
exports.makeAgreement = makeAgreement;
/** Ends `agreement`, for everything on it. Nothing happens if it has ended already. */
const endAgreement = (game, agreement, ending) => {
    const registry = game.extension(Agreement_1.agreements), { brokenBy, reason } = ending;
    if (!registry.includes(agreement)) {
        return;
    }
    registry.unregister(agreement);
    if (brokenBy !== null) {
        game
            .extension(BrokenAgreement_1.brokenAgreements)
            .register(new BrokenAgreement_1.BrokenAgreement(brokenBy, agreement.players().find((player) => player !== brokenBy), reason, game.turn.value()));
    }
    game.rules.process(AgreementEnded_1.default, agreement, ending);
    game.engine.emit('agreement:ended', agreement, ending);
};
exports.endAgreement = endAgreement;
/** `player` breaks off `agreement`, which is theirs. */
const breakOff = (game, agreement, player) => {
    if (!agreement.players().includes(player)) {
        throw new TypeError('A player can only break off an agreement of theirs.');
    }
    (0, exports.endAgreement)(game, agreement, { brokenBy: player, reason: 'broken-off' });
};
exports.breakOff = breakOff;
/**
 * `giver`'s turn starts: their agreements are checked for ending, newest first, and then what they owe is given, oldest
 *  first. One whose last turn this is ends with it, so it can't be broken once it is paid.
 */
const runAgreements = (game, giver) => {
    const registry = game.extension(Agreement_1.agreements), owed = () => registry
        .getByPlayer(giver)
        .filter((agreement) => agreement.left(giver) > 0);
    owed()
        .reverse()
        .forEach((agreement) => {
        var _a;
        const endings = game.rules
            .process(AgreementEnds_1.default, agreement, giver)
            .filter((answer) => answer !== null), 
        // One somebody is to blame for says more than one that nobody is, whichever rule came first.
        ending = (_a = endings.find(({ brokenBy }) => brokenBy !== null)) !== null && _a !== void 0 ? _a : endings[0];
        if (ending) {
            (0, exports.endAgreement)(game, agreement, ending);
        }
    });
    owed().forEach((agreement) => {
        // What the one before did may have ended this.
        if (!registry.includes(agreement)) {
            return;
        }
        const given = agreement
            .running(giver)
            .every((term) => game.rules
            .process(TermRuns_1.default, term, agreement)
            .every((answer) => answer !== false));
        if (!given) {
            (0, exports.endAgreement)(game, agreement, { brokenBy: giver, reason: 'not-given' });
            return;
        }
        agreement.countTurn(giver);
        if (agreement.isDone()) {
            (0, exports.endAgreement)(game, agreement, { brokenBy: null, reason: 'done' });
        }
    });
};
exports.runAgreements = runAgreements;
//# sourceMappingURL=agreeing.js.map