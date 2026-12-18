import Deal from '@civ-clone/core-deal/Deal';
import Rule from '@civ-clone/core-rule/Rule';
/** For how many of each giver's turns the agreement a deal leaves runs. The last answer is taken. */
export declare class AgreementLength extends Rule<[deal: Deal], number> {}
export default AgreementLength;
