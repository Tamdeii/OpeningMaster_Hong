import { describe,it,expect } from 'vitest';
import { translations,t } from '../src/i18n/translations';
describe('i18n',()=>{
 it('has matching keys',()=>expect(Object.keys(translations.en).sort()).toEqual(Object.keys(translations.vi).sort()));
 it('interpolates parameters',()=>{
  (translations.en as any).test_value='Move {number}';
  (translations.vi as any).test_value='Nước {number}';
  expect(t('en','test_value',{number:3})).toBe('Move 3');
 });
});
