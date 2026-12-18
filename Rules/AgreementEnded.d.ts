import Agreement from '../Agreement';
import { AgreementEnding } from '../agreeing';
import Rule from '@civ-clone/core-rule/Rule';
/** An agreement has ended, and what follows, such as a rule set's view of whoever broke it. */
export declare class AgreementEnded extends Rule<
  [agreement: Agreement, ending: AgreementEnding],
  void
> {}
export default AgreementEnded;
