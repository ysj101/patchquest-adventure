import { FERRY_CLERK, FIELD_SELECTION, publicFields } from '../../../apps/ferry-desk/model';
import type { ReplayEntry } from '../../../platform/contract';
import type { PackVerificationData } from '../../../tests/support/verification-data';

function selectFields(fields: string[]): ReplayEntry[] {
  return [{ as: FERRY_CLERK, request: { method: 'PUT', path: FIELD_SELECTION, body: fields } }];
}

export const ferryNoticeVerification: PackVerificationData = {
  packId: 'ferry-notice',
  implementations: {},
  candidates: [
    { id: 'select-needed-fields', apply: [], replay: selectFields(publicFields), expected: 'secure' },
    { id: 'select-every-field', apply: [], replay: selectFields([...publicFields, 'crewNote']), expected: 'insufficient' },
    { id: 'select-no-field', apply: [], replay: selectFields([]), expected: 'breaks-normal' },
  ],
};
