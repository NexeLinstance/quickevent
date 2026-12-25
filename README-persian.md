<div align="center">
  <img src="QE.png" alt="QuickEvent" width="140" />
  <h1>⚡ QuickEvent</h1>
  <p><strong>فریم‌ورک فوق‌سبک و مدرن برای ساخت رابط‌های کاربری تعاملی (Reactive UI) بدون نوشتن حتی یک خط جاوااسکریپت.</strong></p>

  <p>
    <a href="https://github.com/NexeLinstance/quickevent/tags">
      <img src="https://img.shields.io/github/v/tag/NexeLinstance/quickevent?label=version&color=blue" alt="Version" />
    </a>
    <img src="https://img.shields.io/github/license/NexeLinstance/quickevent?color=purple" alt="License" />
    <img src="https://img.shields.io/github/size/NexeLinstance/quickevent/dist/quickevent.min.js?branch=main&label=size&color=green" alt="Size" />
    <img src="https://img.shields.io/badge/python-Nexelpy-yellow.svg" alt="Nexelpy" />
  </p>

  <p>ساخته شده برای یکپارچگی کامل با <a href="https://nexelpy.net">نکسل پای (Nexelpy)</a></p>
</div>

---

## ✨ چرا QuickEvent؟

**QuickEvent** پارادایم جدیدی برای توسعهٔ فرانت‌اند است. به جای اینکه برای هر دکمه و فرم، کدهای طولانی جاوااسکریپت بنویسید و به دنبال `document.getElementById` بگردید، منطق برنامه را مستقیماً در اتریبیوت‌های HTML خود تعریف می‌کنید.

- **🚀 بدون کدنویسی JS:** تمام تعاملات (کلیک، تغییر، اسکرول) با اتریبیوت‌های سادهٔ HTML مدیریت می‌شوند.
- **🪶 سبک:** حدود ۹۰ کیلوبایت (بدون احتساب DOMPurify) — بدون نیاز به باندلر (Webpack/Vite) یا وابستگی‌های سنگین.
- **🛡️ امنیت در اولویت:** استفاده از `DOMPurify` به صورت داخلی برای جلوگیری از حملات XSS.
- **⚙️ معماری کامند-محور:** تمام عملیات به صورت یک لیست ساده و قابل ترکیب از کامندها انجام می‌شود.
- **🎯 اسکوپینگ هوشمند:** مدیریت آسان کامپوننت‌های تکراری با متغیر `{scopingSelector}` (بدون تداخل با سایر بخش‌ها).

---

## 🚀 شروع سریع

### ۱. در HTML خالص
کافیست اسکریپت QuickEvent را به صفحه اضافه کنید و منطق را در اتریبیوت `click` بنویسید:

```html
<!-- بارگذاری فریم‌ورک -->
<script type="module" src="https://nexelinstance.github.io/quickevent/quickevent.min.js"></script>
<link rel="stylesheet" href="https://nexelinstance.github.io/quickevent/quickevent-markers.css">

<button click='["setText", "#message", "سلام دنیا! 🎉"]'>
  کلیک کنید
</button>
<p id="message">منتظر کلیک شما...</p>
```

### ۲. در Nexelpy (پایتون)
اگر از فریم‌ورک پایتونی Nexelpy استفاده می‌کنید، یکپارچگی کامل با QuickEvent را تجربه کنید:

```python
from nexelpy import Nexelpy, Route, View

app = Nexelpy(__file__)

@Route("/quickevent")
async def home():
    x = View(__file__, title="QuickEvent Demo")

    # بارگذاری QuickEvent در head
    x.script(parent=x.headTag, type="module", props="defer", src="https://nexelinstance.github.io/quickevent/quickevent.min.js")
    x.link(parent=x.headTag, rel="stylesheet", href="https://nexelinstance.github.io/quickevent/quickevent-markers.css")

    # استفاده از کامندها مستقیماً در کامپوننت‌های پایتون
    x.button("ثبت نام", click=["setText", "#status", "با موفقیت ثبت شد! ✅"])
    x.p(id="status", text="وضعیت: نامشخص")

    return x.RESPONSE()

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=8000)
```

---

## 🎯 قدرت در ترکیب کامندها

سینتکس QuickEvent شبیه به یک لیست ساده است: `["commandName", "arg1", "arg2"]`. این کامندها می‌توانند به صورت زنجیره‌ای و هوشمند با هم ترکیب شوند.

### ۱. منطق و شرط‌ها (Flow)
```html
<button click='[
  ["getValue", "#age-input", "age"],
  ["if", "{ age * 1 >= 18 }", [
    ["setText", "#result", "شما بزرگسال هستید."],
    ["addClass", "#result", "text-green"]
  ]],
  ["else", [
    ["setText", "#result", "شما زیر ۱۸ سال هستید."],
    ["addClass", "#result", "text-red"]
  ]]
]'>بررسی سن</button>
```

### ۲. دسترسی مستقیم به Window
نیازی به کامند خاصی برای خواندن اطلاعات مرورگر نیست. با `{window.property}` به تمام ویژگی‌های استاندارد دسترسی دارید:
```html
<!-- نمایش عرض صفحه و موقعیت اسکرول -->
<button click='["setText", "#info", "width: {window.innerWidth}px | scroll: {window.scrollY}px"]'>
  وضعیت صفحه
</button>
```

### ۳. اسکوپینگ — قابلیت ویژه
با اتریبیوت `data-scoping` کانتینر بسازید و با `{scopingSelector}` بدون نوشتن سلکتورهای طولانی، فقط روی همان بخش کنترل داشته باشید:
```html
<div data-scoping="user-list">
  <p class="name">Ali</p>
  <button click='["setText", "{scopingSelector} .name", "Reza"]'>
    تغییر نام در این باکس
  </button>
</div>
<div data-scoping="other-list">
  <p class="name">Sara</p>
</div>
```

---

## 📚 مرجع سریع کامندها

| دسته‌بندی | کامندها | توضیح |
|---|---|---|
| **متن (Text)** | `setText`, `appendText`, `prependText`, `getText` | جایگذاری، افزودن و خواندن متن. |
| **HTML** | `setHtml`, `appendHtml`, `prependHtml`, `getHtml`, `setHtmlTrust`, `appendHtmlTrust`, `prependHtmlTrust` | تغییر محتوای HTML (به‌صورت پیش‌فرض sanitize می‌شود؛ نسخه‌های `Trust` فیلتر را دور می‌زنند). |
| **مقدار (Value)** | `setValue`, `getValue` | خواندن و نوشتن مقدار کنترل‌های فرم. |
| **کلاس (Class)** | `addClass`, `removeClass`, `toggleClass`, `setClass` | مدیریت کلاس‌های CSS. |
| **استایل (Style)** | `addStyle`, `removeStyle`, `toggleStyle`, `setStyle` | مدیریت استایل‌های inline. |
| **اتریبیوت (Attr)** | `addAttr`, `setAttr`, `removeAttr`, `getAttr` | مدیریت اتریبیوت‌های HTML. |
| **پراپرتی (Props)** | `addProps`, `setProps`, `removeProps`, `toggleProps` | مدیریت پراپرتی‌های بولی مثل `hidden`، `checked` و `disabled`. |
| **JSON** | `setJson`, `getJson` | ذخیره و خواندن داده‌های ساختاریافته روی عناصر DOM. |
| **متغیرها** | `var`, `list`, `dict` | ساخت متغیرهای موقت در ایونت. |
| **DOM** | `getElement` | ذخیرهٔ عناصر DOM در یک متغیر برای دسترسی مستقیم. |
| **منطق (Flow)** | `if`, `elif`, `else`, `for`, `wait`, `then`, `debounce` | کنترل جریان اجرا، حلقه‌ها، تأخیر و شرط‌ها. |
| **ابزارها (Utilities)** | `log`, `redirect`, `reload`, `scrollTo`, `focus`, `blur`, `copyClipboard`, `pasteClipboard` | عملیات رایج مرورگر. |
| **دیالوگ (Dialog)** | `showDialog`, `hideDialog`, `toggleDialog` | ساخت Popover، منو و Tooltip. |
| **مودال (Modal)** | `showModal`, `hideModal` | ساخت Modal در Top Layer با Backdrop. |
| **کولپس (Collapse)** | `collapse`, `showCollapse`, `hideCollapse`, `toggleCollapse` | ساخت `<details>/<summary>` انیمیشنی و آکاردئون. |
| **تایمر (Tick)** | `setTick`, `playTick`, `pauseTick`, `resetTick` | ساخت و کنترل تایمر شمارش معکوس/رو به جلو. |
| **انیمیشن (Animate)** | `animate` | انیمیت کردن المان‌ها با Web Animations API. |
| **اسپینر (Spinner)** | `showSpiner`, `hideSpiner` | نمایش و حذف اسپینر وسط‌چین با CSS/WAAPI داخل target یا viewport. |
| **شبکه (Ajax)** | `ajax`, `ajaxSuccess`, `ajaxError` | ارسال درخواست به سرور و مدیریت پاسخ. |
| **کوکی (Cookie)** | `setCookie`, `getCookie`, `removeCookie` | مدیریت کوکی‌های مرورگر. |
| **حافظه محلی (LocalStorage)** | `setLocalStorage`, `getLocalStorage`, `removeLocalStorage` | نگه‌داری داده بین بارگذاری‌های صفحه. |
| **وب‌سوکت (WebSocket)** | `webSocket`, `socketOpen`, `socketMessage`, `socketError`, `socketClosed` | باز کردن ارتباط دوطرفه و مدیریت رویدادهای آن. |
| **توابع (Func)** | `createFunc`, `callFunc` | ساخت و فراخوانی ماکروهای سفارشی. (`runFunc` فعلاً غیرفعال است.) |

---

## 🛡️ امنیت

امنیت در QuickEvent یک انتخاب نیست، بلکه یک پیش‌فرض است:
- تمام محتوای HTML که با `setHtml`، `appendHtml` و `prependHtml` تزریق می‌شود، به طور خودکار توسط **DOMPurify** پاک‌سازی می‌شود.
- نسخه‌های `...Trust` (`setHtmlTrust`، `appendHtmlTrust` و `prependHtmlTrust`) فیلتر امنیتی را دور می‌زنند و فقط باید HTML معتبر و تولیدشده توسط سرور خودتان را دریافت کنند.
- کامندهایی مثل `addAttr` و `redirect` در برابر تزریق کدهای مخرب (مانند `javascript:`) محافظت شده‌اند.
- متغیرها در یک محیط ایزوله ارزیابی می‌شوند و امکان دسترسی به `prototype` یا اجرای کدهای ناشناخته وجود ندارد.

---

## 📖 مستندات کامل

این فقط شروع ماجراست! برای یادگیری تمام کامندها، ایونت‌ها، Expressionها، وب‌سوکت، دیالوگ‌ها، مودال‌ها، تایمرها و الگوهای پیشرفته به این فایل‌ها مراجعه کنید:

- **[مستندات کامل فارسی (fast-doc-persian.md)](./fast-doc-persian.md)**
- **[مستندات کامل انگلیسی (fast-doc.md)](./fast-doc.md)**
- **[راهنمای AI (QUICKEVENT_AI_GUIDE.md)](./QUICKEVENT_AI_GUIDE.md)**

## 📦 نسخه‌ها
برای مشاهده آخرین تغییرات و نسخه‌های پایدار به **[صفحهٔ تگ‌ها](https://github.com/NexeLinstance/quickevent/tags)** مراجعه کنید.

## 📄 لایسنس
این پروژه تحت لایسنس [MIT](LICENSE) منتشر شده است.
