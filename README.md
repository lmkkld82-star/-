# Single-file web apps / تطبيقات ويب بملف واحد

A collection of small, dependency-free web apps written in plain HTML and JavaScript, built with Claude. Each app lives in its own folder and runs in the browser. Most keep their data on the user's device (localStorage); Silver, Villa and Trip also sync between devices through Firebase. Several are installable as PWAs on Android and iOS. The repository root (`index.html`) lists every app.

مجموعة تطبيقات ويب صغيرة بلا اعتماديات، مكتوبة بـ HTML وJavaScript، وكل تطبيق في مجلده ويعمل داخل المتصفح. أغلبها يحفظ البيانات على جهاز المستخدم، وسيلفر وفلل المعبيلة ورحلتي تزامن بياناتها بين الأجهزة عبر Firebase. بعض التطبيقات قابل للتثبيت على الجوال، والصفحة الرئيسية للمستودع (`index.html`) تعرض كل التطبيقات.

## Apps / التطبيقات

| Folder | Description / الوصف |
|---|---|
| [`silver`](silver/) | Sales, stock, customers, expenses and loans for the Silver shop; installable PWA, syncs through Firebase / المبيعات والمخزون والعملاء والقروض لمتجر سيلفر |
| [`villa`](villa/) | Villa construction expenses (materials, workers, bills), local-first saving with sync, installable PWA / مصاريف بناء الفلل، حفظ محلي ومزامنة |
| [`wps`](wps/) | Oman Wage Protection System (WPS) payroll file helper, generates the bank upload (SIF) file / تجهيز ملف رواتب نظام حماية الأجور |
| [`maintenance`](maintenance/) | Equipment maintenance log: scan a QR sticker at every visit, reports and CSV export / سجل صيانة المعدات بمسح ستيكر QR |
| [`ai`](ai/) | Arabic chat page for an OmniRoute server (OpenAI-compatible API), installable PWA / المساعد الذكي عبر OmniRoute |
| [`trip`](trip/) | Trip planner for Guangzhou and Bangkok, installable PWA / مخطط رحلة قوانغتشو وبانكوك |
| [`tour`](tour/) | Two-day Guangzhou tour (Arabic and English) / جولة يومين في قوانغتشو |
| [`guide`](guide/) | Guangzhou shopping itinerary / دليل التسوق |

The maintenance log itself is the `.html` file in the repository root; `maintenance/` is its short address. Opened from claude.ai it shares data with the team; opened anywhere else it saves on the device.

## Usage / الاستخدام

No build step. Open the app's `index.html` in a browser, or serve the repository with GitHub Pages and open the app's folder URL. To install a PWA, use the browser's "Add to Home screen".

لا يلزم بناء. افتح `index.html` في المتصفح أو انشر المستودع على GitHub Pages، ولتثبيت التطبيق استخدم «إضافة إلى الشاشة الرئيسية».

## Privacy / الخصوصية

Apps store their data in the browser of whoever uses them (localStorage). Silver, Villa and Trip also sync it through a Firebase project so the same data shows on every phone. The WPS page contains the payroll data encrypted with a password (see [`wps/README.md`](wps/README.md)).

تحفظ التطبيقات بياناتها في متصفح المستخدم (localStorage)، وسيلفر وفلل المعبيلة ورحلتي تزامنها أيضاً عبر Firebase لتظهر نفس البيانات على كل الجوالات. صفحة الرواتب تحتوي بيانات الرواتب مشفّرة بكلمة مرور (التفاصيل في [`wps/README.md`](wps/README.md)).

## Contributing / المساهمة

Issues and pull requests are welcome, including bug reports, translations and accessibility improvements.

الملاحظات وطلبات الدمج مرحب بها، من إصلاح الأخطاء إلى الترجمة وتحسين إمكانية الوصول.

## License / الرخصة

[MIT](LICENSE)
