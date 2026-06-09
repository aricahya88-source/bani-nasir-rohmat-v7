import type { OtherNoteCategory, ReadingCategory } from '@prisma/client';

export const readingCategoryLabels: Record<ReadingCategory, string> = {
  DOA: 'Doa',
  TAHLIL: 'Tahlil',
  YASIN: 'Yasin',
  SHALAWAT: 'Shalawat',
  DZIKIR: 'Dzikir',
  LAINNYA: 'Lainnya'
};

export const otherNoteCategoryLabels: Record<OtherNoteCategory, string> = {
  UMUM: 'Umum',
  AGENDA: 'Agenda',
  SEJARAH: 'Sejarah keluarga',
  CATATAN: 'Catatan',
  KEUANGAN: 'Keuangan',
  LAINNYA: 'Lainnya'
};
