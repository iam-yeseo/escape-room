/** Episode 6: twelve desks laid out like the buttons of a telephone, one call that never ends, and three questions made of noes. */
export const pad = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'] as const;
/** Which fact it is to have rung a desk that matters. */
export const teams: Partial<Record<string, string>> = { 2: 'C', 8: 'D', 5: 'E', '#': 'F' };
/** Who can be sat at a desk. A seating is six numbers: a place on the pad and one of these, three times over. */
export const staff = ['si', 'min', 'ye'] as const;
/** What the machine says at the very end. An answer is 1 for yes and 0 for no, three times. */
export const asks = [
  '고객님은 해지를 원하지 않으시는 것이 아닙니다.',
  '고객님은 지금 하시는 해지를 그만두지 않으실 생각이 없으십니다.',
  '고객님은 해지하지 않으시는 것을 원하지 않으신다는 말씀이 아닌 것이 아니십니다.',
] as const;
