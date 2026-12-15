# KODAMIN

**KODAMIN** منصة تعليمية عربية تجمع الدراسة والجامعة ومكتبة الكتب الرقمية والمساعد الذكي **KODAMIN AI**.

## التقنية
- Next.js 15 (App Router) + React + Tailwind CSS.
- Supabase Auth + PostgreSQL + Storage.
- قارئ PDF داخل الموقع عبر `react-pdf`.

## التشغيل المحلي
1. انسخ `.env.example` إلى `.env.local` وأضف بيانات مشروع Supabase.
2. شغّل `npm install` ثم `npm run dev`.
3. نفّذ ملف `supabase/schema.sql` مرة واحدة في Supabase SQL Editor.

## إعداد Supabase والمسؤول
1. أنشئ مشروع Supabase.
2. أضف `NEXT_PUBLIC_SUPABASE_URL` و`NEXT_PUBLIC_SUPABASE_ANON_KEY` إلى متغيرات البيئة.
3. أنشئ حساباً من Authentication > Users.
4. انسخ UUID الخاص بالحساب، ثم نفّذ في SQL Editor:
   ```sql
   insert into public.admin_users (user_id) values ('YOUR-USER-UUID');
   ```
5. افتح `/admin/login` وسجّل الدخول. صفحة `/admin` تتحقق من دور المسؤول قبل عرض أدوات الإدارة.

**لا تضع service_role key في المتصفح أو GitHub.** المفتاح العام anon/publishable فقط هو الذي يوضع في متغيرات `NEXT_PUBLIC_*`.

## مكتبة KODAMIN
- رفع PDF حتى 50 MB وغلاف حتى 5 MB.
- بيانات الكتاب: العنوان، المؤلف، الوصف، التصنيف، اللغة، المستوى، تاريخ الإضافة.
- تعديل الكتاب واستبدال ملفه أو غلافه، إخفاؤه أو إظهاره، وحذفه.
- إضافة تصنيفات جديدة من لوحة الإدارة.
- تخزين PDF في bucket خاص `books-pdf` والأغلفة في `book-covers`.
- روابط PDF الموقعة قصيرة الصلاحية، مع سياسة قراءة للكتب المنشورة فقط.
- قارئ PDF يدعم التنقل بين الصفحات والتكبير والتصغير وحفظ آخر صفحة للمستخدم المسجل.
- المفضلة والتقدم في القراءة محفوظان لكل مستخدم عبر Supabase.

## النشر
هذا المشروع يستخدم Next.js Server Components وSupabase Auth وServer Actions. لذلك **GitHub Pages وحده لا يشغّل النسخة الديناميكية**. انشر المشروع على Vercel (أو استضافة تدعم Next.js)، واربط المستودع، وأضف متغيرات البيئة نفسها في إعدادات الاستضافة. يمكن إبقاء GitHub مستودعاً للمصدر.

## حقوق النشر
ارفع فقط الكتب التي تملك حقوق نشرها أو حصلت على إذن بإتاحتها. إخفاء زر التحميل لا يمنع النسخ التقني بشكل مطلق؛ لا تنشر مواداً محمية دون إذن.
