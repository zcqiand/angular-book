import { describe, expect, it } from 'vitest';
import { TruncatePipe } from './truncate.pipe';

describe('TruncatePipe', () => {
  const pipe = new TruncatePipe();

  it('超过上限时截断并补省略号', () => {
    expect(pipe.transform('a'.repeat(41))).toBe('a'.repeat(40) + '…');
  });

  it('恰好等于上限时原样返回', () => {
    expect(pipe.transform('a'.repeat(40))).toBe('a'.repeat(40));
  });

  it('空值返回空串', () => {
    expect(pipe.transform(null)).toBe('');
  });
});
