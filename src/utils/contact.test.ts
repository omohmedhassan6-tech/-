import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildFacebookUrl,
  buildInstagramUrl,
  buildWhatsAppUrl,
  computeCardTilt,
  computeExplodeFactor,
  filterProjectsByCategory,
  formatInquiryWhatsAppMessage,
  normalizeFacebookHandle,
  normalizeInstagramHandle,
  sanitizeWhatsAppNumber,
  validateInquiryForm,
} from './contact';
import { SHOWCASE_PROJECTS } from '../data/showcase';

test('sanitizeWhatsAppNumber keeps only digits', () => {
  assert.equal(sanitizeWhatsAppNumber('+212 6 12-34-56-78'), '212612345678');
  assert.equal(sanitizeWhatsAppNumber('(+212) 600.000.000'), '212600000000');
});

test('buildWhatsAppUrl generates properly encoded wa.me links', () => {
  const url = buildWhatsAppUrl('+212 612 345 678', 'مرحبا أريد موقعا');
  assert.equal(url.startsWith('https://wa.me/212612345678?text='), true);
  assert.equal(url.includes(encodeURIComponent('مرحبا أريد موقعا')), true);
});

test('social handle normalizers and URL builders handle @ and full URLs', () => {
  assert.equal(normalizeInstagramHandle('@atlas3d.studio'), 'atlas3d.studio');
  assert.equal(normalizeInstagramHandle('https://instagram.com/my_brand/'), 'my_brand');
  assert.equal(buildInstagramUrl('@my_brand'), 'https://instagram.com/my_brand');

  assert.equal(normalizeFacebookHandle('https://www.fb.com/atlas.page/'), 'atlas.page');
  assert.equal(buildFacebookUrl('atlas.page'), 'https://facebook.com/atlas.page');
});

test('validateInquiryForm rejects empty name and short message', () => {
  const invalid = validateInquiryForm({ name: 'أ', service: 'معماري', message: 'قصير' });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.message);

  const badPhone = validateInquiryForm({
    name: 'يوسف أمين',
    service: 'موشن',
    message: 'أريد تصميم موقع تفاعلي ثلاثي الأبعاد لمتجري الجديد.',
    phone: '123',
  });
  assert.equal(badPhone.valid, false);
  assert.ok(badPhone.errors.phone);

  const valid = validateInquiryForm({
    name: 'يوسف أمين',
    service: 'موقع تفاعلي ثلاثي الأبعاد',
    message: 'أريد تصميم موقع تفاعلي ثلاثي الأبعاد لمتجري الجديد.',
    phone: '+212 655 112 233',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('formatInquiryWhatsAppMessage includes all provided details', () => {
  const text = formatInquiryWhatsAppMessage({
    name: 'سلمى',
    service: 'عرض منتجات',
    message: 'نرغب في تصوير 5 قنينات عطر.',
    phone: '+212 600 111 222',
  });
  assert.ok(text.includes('سلمى'));
  assert.ok(text.includes('عرض منتجات'));
  assert.ok(text.includes('نرغب في تصوير 5 قنينات عطر.'));
  assert.ok(text.includes('+212 600 111 222'));
});

test('filterProjectsByCategory filters accurately', () => {
  assert.equal(filterProjectsByCategory(SHOWCASE_PROJECTS, 'all').length, SHOWCASE_PROJECTS.length);
  const arch = filterProjectsByCategory(SHOWCASE_PROJECTS, 'architecture');
  assert.equal(arch.length, 2);
  assert.equal(arch.every((p) => p.category === 'architecture'), true);
  const product = filterProjectsByCategory(SHOWCASE_PROJECTS, 'product');
  assert.equal(product.length, 1);
});

test('computeCardTilt clamps within bounds and centers neutrally', () => {
  const center = computeCardTilt(150, 100, 300, 200, 8);
  assert.equal(center.rotateX, 0);
  assert.equal(center.rotateY, 0);
  assert.equal(center.glareX, 50);
  assert.equal(center.glareY, 50);

  const clamped = computeCardTilt(999, -50, 300, 200, 8);
  assert.equal(clamped.rotateY, 8);
  assert.equal(clamped.rotateX, 8);
});

test('computeExplodeFactor clamps between 0 and 1', () => {
  assert.equal(computeExplodeFactor(-20), 0);
  assert.equal(computeExplodeFactor(50), 0.5);
  assert.equal(computeExplodeFactor(140), 1);
});
