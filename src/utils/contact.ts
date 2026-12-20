import type { ProjectCategory, ShowcaseProject } from '../data/showcase';

export interface InquiryInput {
  name: string;
  service: string;
  message: string;
  phone?: string;
}

export interface InquiryValidationResult {
  valid: boolean;
  errors: {
    name?: string;
    message?: string;
    phone?: string;
  };
}

export function sanitizeWhatsAppNumber(raw: string): string {
  return raw.replace(/[^\d]/g, '');
}

export function buildWhatsAppUrl(phone: string, text: string): string {
  const digits = sanitizeWhatsAppNumber(phone);
  const safeDigits = digits.length >= 8 ? digits : '212600000000';
  const encoded = encodeURIComponent(text.trim());
  return encoded ? `https://wa.me/${safeDigits}?text=${encoded}` : `https://wa.me/${safeDigits}`;
}

export function normalizeInstagramHandle(raw: string): string {
  const cleaned = raw.trim().replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/\/+$/, '').replace(/^@+/, '');
  return cleaned || 'atlas3d.studio';
}

export function buildInstagramUrl(handle: string): string {
  return `https://instagram.com/${encodeURIComponent(normalizeInstagramHandle(handle))}`;
}

export function normalizeFacebookHandle(raw: string): string {
  const cleaned = raw.trim().replace(/^https?:\/\/(www\.)?facebook\.com\//i, '').replace(/^https?:\/\/(www\.)?fb\.com\//i, '').replace(/\/+$/, '').replace(/^@+/, '');
  return cleaned || 'atlas3d.studio';
}

export function buildFacebookUrl(handle: string): string {
  return `https://facebook.com/${encodeURIComponent(normalizeFacebookHandle(handle))}`;
}

export function validateInquiryForm(input: InquiryInput): InquiryValidationResult {
  const errors: InquiryValidationResult['errors'] = {};

  if (input.name.trim().length < 2) {
    errors.name = 'المرجو إدخال الاسم الكامل (حرفين على الأقل).';
  }

  if (input.message.trim().length < 10) {
    errors.message = 'المرجو كتابة تفاصيل مشروعك باختصار (10 أحرف على الأقل).';
  }

  if (input.phone && input.phone.trim().length > 0) {
    const digits = sanitizeWhatsAppNumber(input.phone);
    if (digits.length < 8 || digits.length > 15) {
      errors.phone = 'رقم الهاتف غير صالح. تأكد من إدخال رقم صحيح.';
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function formatInquiryWhatsAppMessage(input: InquiryInput): string {
  const lines = [
    `السلام عليكم، أنا ${input.name.trim()}.`,
    `الخدمة المطلوبة: ${input.service.trim() || 'موقع ثلاثي الأبعاد'}`,
  ];
  if (input.phone && input.phone.trim().length > 0) {
    lines.push(`رقم التواصل: ${input.phone.trim()}`);
  }
  lines.push(`تفاصيل المشروع: ${input.message.trim()}`);
  return lines.join('\n');
}

export function filterProjectsByCategory(
  projects: ShowcaseProject[],
  category: ProjectCategory
): ShowcaseProject[] {
  if (category === 'all') return projects;
  return projects.filter((p) => p.category === category);
}

export function computeCardTilt(
  cursorX: number,
  cursorY: number,
  width: number,
  height: number,
  maxDeg = 7
): { rotateX: number; rotateY: number; glareX: number; glareY: number } {
  if (width <= 0 || height <= 0) {
    return { rotateX: 0, rotateY: 0, glareX: 50, glareY: 50 };
  }
  const nx = Math.max(0, Math.min(1, cursorX / width));
  const ny = Math.max(0, Math.min(1, cursorY / height));
  const rotateY = (nx - 0.5) * 2 * maxDeg;
  const rotateX = (0.5 - ny) * 2 * maxDeg;
  return {
    rotateX: Number(rotateX.toFixed(2)),
    rotateY: Number(rotateY.toFixed(2)),
    glareX: Number((nx * 100).toFixed(1)),
    glareY: Number((ny * 100).toFixed(1)),
  };
}

export function computeExplodeFactor(sliderValue: number): number {
  const clamped = Math.max(0, Math.min(100, sliderValue));
  return Number((clamped / 100).toFixed(3));
}
