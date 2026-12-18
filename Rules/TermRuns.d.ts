import Agreement from '../Agreement';
import Rule from '@civ-clone/core-rule/Rule';
import Term from '@civ-clone/core-deal/Term';
/**
 * What a running term does as its giver's turn starts, such as paying gold. Answers whether it was given: `false` breaks
 *  the agreement. A term with nothing to do each turn, such as a loan, needs no rule.
 */
export declare class TermRuns extends Rule<
  [term: Term, agreement: Agreement],
  boolean
> {}
export default TermRuns;
