# شغلي · ServUp

موقع خاص لتتبع مشاريعي وزبايني وعروضي وإحصائيات دخلي.

## التشغيل لأول مرة (مرة وحدة بس)

### ١. قاعدة البيانات (Supabase)
1. ادخلي على https://supabase.com واعملي مشروع جديد (اسمه مثلاً `shughli`).
2. من القائمة: **SQL Editor** ← New query ← الصقي محتوى ملف `supabase/schema.sql` ← **Run**.
3. من **Authentication → Users → Add user → Create new user**: حطي إيميلك وكلمة سر، وعلّمي على *Auto Confirm User*.
4. من **Authentication → Sign In / Providers**: طفّي **Allow new users to sign up** عشان ما حدا غيرك يقدر يعمل حساب.
5. من **Project Settings → API** (أو Data API): انسخي **Project URL** و **anon / publishable key**.

### ٢. ربط الموقع
افتحي `js/config.js` وحطي الرابط والمفتاح:
```js
SUPABASE_URL: "https://xxxx.supabase.co",
SUPABASE_ANON_KEY: "eyJ...",
```
المفتاح هاد مصمم يكون ظاهر بالمتصفح. البيانات محمية بقواعد RLS: كل حساب بشوف بياناته هو بس، وبدون تسجيل دخول ما بينشاف إشي.

### ٣. النشر على GitHub Pages
Settings ← Pages ← Source: *Deploy from a branch* ← `main` / root ← Save.
بعد دقيقة بيصير الموقع على `https://<username>.github.io/<repo>/`.

على الجوال: افتحي الرابط ← مشاركة ← **إضافة إلى الشاشة الرئيسية**، وبيصير زي تطبيق.

## بدون Supabase
إذا `config.js` فاضي، الموقع بيشتغل بوضع التجربة ببيانات وهمية محفوظة على المتصفح بس.

## تحديث ٣ (ميزات جديدة)
شغّلي `supabase/update-3.sql` مرة وحدة بـ SQL Editor. بيضيف: مؤقت الشغل، المرفقات (Storage bucket خاص اسمه `files`)، الردود الجاهزة، معرض الأعمال العام، وفورم الطلبات.
- **معرض الأعمال** `portfolio.html?u=...` و **فورم الطلبات** `request.html?u=...`: صفحات عامة، بتقرأ/بتكتب بس عن طريق دوال آمنة (`portfolio`, `submit_request`) وبتشتغل بس إذا فعّلتيها من صفحة الأدوات.
- التطبيق بينزل على الموبايل (PWA) وبيفتح آخر نسخة من البيانات بدون نت.
