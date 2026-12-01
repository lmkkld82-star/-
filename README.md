# Single-file web apps / تطبيقات ويب بملف واحد

A collection of small, dependency-free web apps written in plain HTML and JavaScript, built with Claude. Each app lives in its own folder and runs entirely in the browser; data stays on the user's device (localStorage). Several are installable as PWAs on Android and iOS.

مجموعة تطبيقات ويب صغيرة بلا اعتماديات، مكتوبة بـ HTML وJavaScript، وكل تطبيق في مجلده ويعمل بالكامل داخل المتصفح. تُحفظ البيانات على جهاز المستخدم فقط، وبعض التطبيقات قابل للتثبيت على الجوال.

## Apps / التطبيقات

| Folder | Description / الوصف |
|---|---|
| [`silver`](silver/) | Loan and repayment tracker, installable PWA with offline support / تتبع القروض والسداد، يعمل دون إنترنت |
| [`villa`](villa/) | Villa management app, local-first saving, installable PWA / إدارة الفلل، حفظ محلي |
| [`wps`](wps/) | Oman Wage Protection System (WPS) payroll file helper, generates the bank upload (SIF) file / تجهيز ملف رواتب نظام حماية الأجور |
| [`trip`](trip/) | Trip planner for Guangzhou and Bangkok, installable PWA / مخطط رحلة قوانغتشو وبانكوك |
| [`tour`](tour/) | Two-day Guangzhou tour (Arabic and English) / جولة يومين في قوانغتشو |
| [`guide`](guide/) | Guangzhou shopping itinerary / دليل التسوق |

There is also a standalone equipment maintenance log (the `.html` file in the repository root).

## Usage / الاستخدام

No build step. Open the app's `index.html` in a browser, or serve the repository with GitHub Pages and open the app's folder URL. To install a PWA, use the browser's "Add to Home screen".

لا يلزم بناء. افتح `index.html` في المتصفح أو انشر المستودع على GitHub Pages، ولتثبيت التطبيق استخدم «إضافة إلى الشاشة الرئيسية».

## Privacy / الخصوصية

Apps store their data in the browser of whoever uses them (localStorage), not on a server.

تحفظ التطبيقات بياناتها في متصفح المستخدم (localStorage) وليس على خادم.

## Contributing / المساهمة

Issues and pull requests are welcome, including bug reports, translations and accessibility improvements.

الملاحظات وطلبات الدمج مرحب بها، من إصلاح الأخطاء إلى الترجمة وتحسين إمكانية الوصول.

## License / الرخصة

[MIT](LICENSE)
