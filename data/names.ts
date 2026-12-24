import namesJson from './names.json';
import type { NameInfo } from '../types';

// مصدر البيانات الواحد: data/names.json (267 اسمًا)
// تستخدمه الصفحة الرئيسية، ويستخدمه سكربت scripts/prerender.mjs
// لتوليد صفحة ثابتة مستقلة لكل اسم عند البناء.
export const namesData = namesJson as unknown as NameInfo[];
