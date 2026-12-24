
export type Gender = 'ذكر' | 'أنثى';

export interface NameInfo {
  name: string;
  slug: string;
  meaning: string;
  origin: string;
  gender: Gender;
  root?: string | null;
  unisex?: boolean;
}
