import Agreement from '../Agreement';
import { AgreementEnding } from '../agreeing';
import Player from '@civ-clone/core-player/Player';
import Rule from '@civ-clone/core-rule/Rule';
/**
 * Whether an agreement ends as `giver`'s turn starts, before they give anything, and why. The newest is asked about
 *  first, so where a player can't keep to them all, the oldest last longest. The first answer that isn't `null` is
 *  taken.
 */
export declare class AgreementEnds extends Rule<
  [agreement: Agreement, giver: Player],
  AgreementEnding | null
> {}
export default AgreementEnds;
