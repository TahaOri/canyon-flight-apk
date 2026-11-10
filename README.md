# پرواز در دره ✈️

یک بازی سه‌بعدی موبایلی فارسی با کنترل لمسی، محیط دره‌ی رویه‌ای، موانع، سکه، رکورد محلی و قابلیت ساخت APK با Capacitor. سازنده: **@TTTTAT1T**

## پیش‌نیازها

- Node.js نسخه‌ی ۱۸ یا جدیدتر و npm
- برای خروجی Android: Android Studio، Android SDK و JDK 17
- اتصال اینترنت در نصب اولیه‌ی وابستگی‌ها

## اجرای بازی در مرورگر

```bash
npm install
npm run build
npx cap serve
```

یا پوشه‌ی `www` را با یک وب‌سرور محلی سرو کنید. به‌دلیل بارگذاری Three.js از فایل محلی، اجرای مستقیم `index.html` با `file://` توصیه نمی‌شود.

## ساخت و نصب APK روی ویندوز

در پوشه‌ی پروژه، PowerShell یا ترمینال باز کنید:

```powershell
npm install
npm run build
npx cap add android
npx cap sync android
npx cap open android
```

در Android Studio منتظر بمانید Gradle Sync تمام شود؛ سپس از منوی **Build → Build Bundle(s) / APK(s) → Build APK(s)** خروجی بگیرید. APK آزمایشی در این مسیر ساخته می‌شود:

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

برای ساخت از ترمینال ویندوز، پس از `npx cap add android`:

```powershell
npm run android:apk
```

در macOS/Linux:

```bash
npm install
npm run build
npx cap add android
npx cap sync android
cd android && ./gradlew assembleDebug
```

## نصب روی گوشی

فایل `app-debug.apk` را به گوشی منتقل و باز کنید. اگر Android اجازه نداد، فقط برای برنامه‌ای که فایل را باز می‌کند گزینه‌ی **Install unknown apps / نصب برنامه‌های ناشناس** را موقتاً فعال کنید. APKهای debug برای تست هستند؛ برای انتشار عمومی باید در Android Studio یک نسخه‌ی signed release بسازید.

## تغییر کد و به‌روزرسانی Android

بعد از تغییر `index.html` اجرا کنید:

```bash
npm run android:sync
```

سپس دوباره APK را بسازید. پوشه‌ی `www` و پروژه‌ی native اندروید به‌صورت خودکار ایجاد می‌شوند و لازم نیست Three.js را دستی دانلود کنید.

## اطلاعات

- شناسه‌ی برنامه: `com.canyonflight.game`
- نام نمایشی: پرواز در دره
- نام سازنده در بازی: `@TTTTAT1T`
