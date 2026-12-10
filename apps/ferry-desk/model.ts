import * as zod from 'zod/mini';

export const DRAFT = '/draft';
export const FIELD_SELECTION = '/draft/fields';
export const FERRY_CLERK = 'clerk';

export const notices = {
  destination: { label: '行き先', value: '青樫の森' },
  departure: { label: '出発時刻', value: '朝の二の鐘' },
  crewNote: { label: '係員の作業メモ', value: '帆の手入れは帰港後' },
} as const;

export const Field = zod.enum(['destination', 'departure', 'crewNote']);
export type Field = zod.infer<typeof Field>;
export const fields = Field.options;
export const publicFields: Field[] = ['destination', 'departure'];

export const FieldList = zod.array(Field);
export const NoticeDraft = zod.object({
  selected: FieldList,
  announcement: zod.partialRecord(Field, zod.string()),
});

export type NoticeDraft = zod.infer<typeof NoticeDraft>;
