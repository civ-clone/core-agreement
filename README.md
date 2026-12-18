# core-agreement

What is left of a deal ([core-deal](https://github.com/civ-clone/core-deal)) whose terms run over time: gold each turn, a
resource lent.

- `Agreement`: two players, the terms that run, and how many of their own turns each giver has left. The two are counted
  apart, as their turns start at different points in a round.
- `agreements`: the game extension (`core-agreement:agreements`) with those in force, oldest first. It is saved with the
  game. An agreement that ends is taken out.
- `brokenAgreements`: the extension (`core-agreement:broken-agreements`) with who broke an agreement with whom, when and
  how.
- `breakOff(game, agreement, player)`: the player ends it, and has broken it.
- `endAgreement(game, agreement, { brokenBy, reason })`: for a rule with a reason of its own.

Registering its rules in a game gives a deal's running terms an agreement (`DealRuns`). Each runs as its giver's turn
starts, after their cities have paid in. It isn't a treaty: nothing that reads the declarations between two players sees
it.

As a player's turn starts, what they owe is asked about newest first (`AgreementEnds`), then given oldest first
(`TermRuns`). An agreement ends for everything on it, for one of these reasons or one of a rule's own:

| Reason       | When                                                            | Broken by   |
| ------------ | --------------------------------------------------------------- | ----------- |
| `done`       | everything has been given for as long as it was to be           | nobody      |
| `not-given`  | a `TermRuns` rule answers `false`: the giver had nothing to pay | the giver   |
| `broken-off` | a player ends it                                                | that player |
| `defeated`   | either player is defeated                                       | nobody      |

The engine's `agreement:made` event has the agreement, and `agreement:ended` has it and how it ended.

## Rules

- `AgreementLength(deal)`: how many turns each giver gives for. The last answer is taken; 30 if no rule says. Ask with
  `lengthOf(game, deal)`, which can be asked before the deal is made.
- `TermRuns(term, agreement)`: gives what a term gives each turn. A term with nothing to do each turn needs none.
- `AgreementEnds(agreement, giver)`: why one ends, or `null`.
- `AgreementEnded(agreement, ending)`: what follows.

[base-agreement-ends-at-war](https://github.com/civ-clone/base-agreement-ends-at-war) ends them as war is declared.
