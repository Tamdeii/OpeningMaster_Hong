import { describe, expect, it } from 'vitest';
import { vibrate } from '../src/engine/haptics';

describe('haptics', () => {
  it('falls back silently outside browser vibration support', () => {
    expect(() => vibrate('move')).not.toThrow();
    expect(() => vibrate('success')).not.toThrow();
    expect(() => vibrate('error')).not.toThrow();
  });
});
