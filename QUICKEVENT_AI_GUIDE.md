<div align="center">
  <img src="QE.png" alt="QuickEvent" width="120" />
  <h1>QuickEvent AI Guide</h1>
  <p>راهنمای عملی برای ایجنت‌های AI که می‌خواهند با QuickEvent کد تولید یا اصلاح کنند.</p>
</div>

---

## 0. مرز دانسته‌ها (مهم)

این راهنما فقط APIهایی را مستند می‌کند که در نسخهٔ فعلی QuickEvent وجود دارند.

- اگر قابلیت، کامند، متد یا نام متغیری در این راهنما یا `fast-doc.md` مستند نشده، **آن را حدس نزنید**.
- برای تأیید نهایی، منبع حقیقت به این ترتیب است:
  1. `src/commands/manifest.js` و فایل‌های `src/commands/**`
  2. `src/expr/builtins.js` و `src/core/security.js`
  3. `fast-doc.md` / `fast-doc-persian.md`
- اگر API موردنیاز پیدا نشد، از کاربر بپرسید یا پیشنهاد دهید آن را به هستهٔ QuickEvent اضافه کنیم.
- هرگز نام کامند یا متد شبیه‌سازی‌شده (مثل `getResponse`، `setResponse`، `AutoRegister` یا `api.REQUEST.path_params`) نسازید.

---

## 1. هویت و نسخه

| مورد | مقدار |
|---|---|
| نام | QuickEvent |
| نسخهٔ این راهنما | `1.4.27` |
| منبع نسخه | `src/version.js` و `package.json` |
| زبان | JavaScript (ES Modules) |
| وابستگی مرورگر | DOMPurify (به‌صورت جداگانه در `dist/lib/purify.min.js` بارگذاری می‌شود) |
| وابستگی اجرای QuickEvent | بدون وابستگی اجباری؛ برای WebSocket در سمت سرور به ASGI server و کتابخانهٔ WebSocket نیاز است |
| یکپارچگی | HTML خالص و Nexelpy (Python) |

### CDN

```html
<script type="module" src="https://nexelinstance.github.io/quickevent/quickevent.min.js"></script>
<link rel="stylesheet" href="https://nexelinstance.github.io/quickevent/quickevent-markers.css">
```

نسخهٔ ثابت:

```html
<script type="module" src="https://nexelinstance.github.io/quickevent/1.4.27/quickevent.min.js"></script>
```

> نسخهٔ دقیق را همیشه از `src/version.js` بخوانید؛ نسخهٔ بالا فقط در زمان نوشتن این راهنما معتبر است.

---

## 2. شروع سریع

### HTML خالص

```html
<script type="module" src="https://nexelinstance.github.io/quickevent/quickevent.min.js"></script>
<link rel="stylesheet" href="https://nexelinstance.github.io/quickevent/quickevent-markers.css">

<button click='["setText", "#message", "Hello!"]'>Click</button>
<p id="message">Waiting...</p>
```

### Nexelpy

```python
from nexelpy import Nexelpy, Route, View

app = Nexelpy(__file__)

@Route("/quickevent")
async def home():
    x = View(__file__, title="QuickEvent Demo")
    x.script(parent=x.headTag, type="module", props="defer",
             src="https://nexelinstance.github.io/quickevent/quickevent.min.js")
    x.link(parent=x.headTag, rel="stylesheet",
           href="https://nexelinstance.github.io/quickevent/quickevent-markers.css")

    x.button("Click", click=["setText", "#message", "Hello!"])
    x.p(id="message", text="Waiting...")
    return x.RESPONSE()

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=8000)
```

### قواعد مهم Nexelpy

- در Nexelpy، نام اتریبیوت‌های دارای خط تیره را با `__` بنویسید: `submenu__delay=200` → `submenu-delay="200"`.
- در `main.py` از `@app.route` استفاده کنید؛ `@Route` برای فایل‌های دیگر پروژه است.
- `x.headTag` نام درست تگ head در View است.
- در HTML خالص، مقدار اتریبیوت باید JSON معتبر باشد؛ برای همین از کوتیشن دوبل استفاده کنید.

---

## 3. قواعد پایه

### ساختار کامند

هر کامند یک آرایه است که عضو صفر آن نام کامند است:

```python
["setText", "#message", "Hello"]
```

چند کامند در یک ایونت:

```python
click=[
  ["setText", "#title", "Welcome"],
  ["addClass", "#title", "active"],
]
```

### ایونت‌ها

نام ایونت، نام اتریبیوت HTML است:

```html
<button click='["setText", "#out", "Clicked"]'>Click</button>
```

ایونت‌های پشتیبانی‌شده:

| ایونت | توضیح |
|---|---|
| `click` | کلیک |
| `dblclick` | دابل‌کلیک |
| `keyup` | رها کردن کلید |
| `keydown` | فشردن کلید |
| `change` | تغییر مقدار |
| `submit` | ارسال فرم |
| `focusin` | گرفتن فوکوس |
| `mouseenter` | ورود ماوس |
| `mouseleave` | خروج ماوس |
| `tick` | تیک تایمر (هر ثانیه) |
| `loadDom` | آماده شدن DOM |

### رفتار ایونت‌ها

- `click`، `dblclick` و `submit` به‌طور خودکار `event.preventDefault()` صدا می‌زنند.
- `mouseenter` و `mouseleave` فقط روی خود المنتِ دارای اتریبیوت اجرا می‌شوند و از فرزندان bubble نمی‌کنند.
- ایونت‌های دیگر از طریق `closest([event])` به نزدیک‌ترین المنت دارای همان اتریبیوت می‌رسند.
- کامندهای یک ایونت به‌صورت موازی زمان‌بندی می‌شوند؛ برای ترتیب از `then` یا `wait` استفاده کنید.
- کامندهای flow (`wait`، `debounce`، `if`/`elif`/`else`، `for`، `ajaxSuccess`، `ajaxError`، `createFunc`، `callFunc`) بدنهٔ خود را کامل می‌کنند.

### Expressionها

داخل رشته‌ها با `{...}` می‌توانید مقدار محاسبه کنید:

```python
["setText", "#out", "Hello {user.name}"]
```

متغیرها و شناسه‌های ویژه:

| شناسه | معنی |
|---|---|
| `this` | المنت فعلی که ایونت روی آن اجرا شده |
| `event` | آبجکت Event مرورگر |
| `scopingSelector` | سلکتور نزدیک‌ترین والد دارای `data-scoping` |
| `window` | آبجکت window مرورگر (فقط خواندنی) |
| `index` | ایندکس فعلی در حلقهٔ `for` |
| `tick` | مقدار تایمر در ایونت `tick` |
| `socket` | اطلاعات رویداد WebSocket در بدنهٔ `socket*` |
| `response` | پاسخ Ajax در همان ایونت |
| `status_code` | کد وضعیت HTTP پاسخ Ajax |
| `status_message` | متن وضعیت HTTP پاسخ Ajax |
| `content_type` | نوع محتوای پاسخ Ajax |

عملگرها: `+ - * / % **`، مقایسه‌ها، `&& || !`، انتساب‌ها (`+=` و ...)، و `?:`.

توابع Builtin:

```text
sum, sub, min, max, avg, count, abs, floor, ceil, round, sqrt, pow,
replace, upperCase, lowerCase, trim, slice, length,
startsWith, endsWith, indexOf, split
```

### اسکوپینگ

```html
<div data-scoping="user-list">
  <p class="name">Ali</p>
  <button click='["setText", "{scopingSelector} .name", "Reza"]'>Change</button>
</div>
```

`{scopingSelector}` از `element.closest('[data-scoping]')` استفاده می‌کند.

---

## 4. مرجع کامندها

> علامت `?` یعنی آرگومان اختیاری است. `delay` بر حسب میلی‌ثانیه است.

### متن (Text)

```python
["setText", selector, text, delay?]
["appendText", selector, text, delay?]
["prependText", selector, text, delay?]
["getText", selector, alias?, expression?]
```

- `setText` مقدار `textContent` را جایگزین می‌کند.
- `appendText` و `prependText` متن را اضافه می‌کنند.
- `getText` مقدار `textContent` را برمی‌گرداند و در صورت وجود `alias` در متغیر ذخیره می‌کند.
- اگر سلکتور چند المنت را انتخاب کند، آرایه‌ای از مقادیر برگردانده می‌شود.

### HTML

```python
["setHtml", selector, html, delay?]
["appendHtml", selector, html, delay?]
["prependHtml", selector, html, delay?]
["getHtml", selector, alias?, expression?]
["setHtmlTrust", selector, html, delay?]
["appendHtmlTrust", selector, html, delay?]
["prependHtmlTrust", selector, html, delay?]
```

- نسخه‌های عادی با DOMPurify و whitelist محدود پاک‌سازی می‌شوند.
- نسخه‌های `...Trust` بدون فیلتر تزریق می‌کنند؛ فقط برای HTML مورد اعتماد سرور خودتان.
- هرگز HTML ورودی کاربر را به `...Trust` ندهید.

### مقدار (Value)

```python
["setValue", selector, value, delay?]
["getValue", selector, alias?, expression?]
```

- `setValue` پراپرتی `value` را تغییر می‌دهد، نه اتریبیوت `value`.
- برای `input`، `textarea` و `select` استفاده کنید.
- برای `input[type="checkbox"]`، `getValue` مقدار `checked` (بولین `true`/`false`) را برمی‌گرداند.
- مقدار `null` یا `undefined` به رشتهٔ خالی تبدیل می‌شود.

### کلاس (Class)

```python
["addClass", selector, classNames, delay?]
["removeClass", selector, classNames, delay?]
["toggleClass", selector, classNames, delay?]
["setClass", selector, className, delay?]
```

- `classNames` می‌تواند چند کلاس جداشده با فاصله باشد.
- `setClass` کل `className` را جایگزین می‌کند.

### استایل (Style)

```python
["addStyle", selector, "prop:value;prop2:value2", delay?]
["setStyle", selector, "prop:value;prop2:value2", delay?]
["removeStyle", selector, "propertyName", delay?]
["toggleStyle", selector, "prop:value", delay?]
```

- `setStyle` کل `cssText` را پاک و استایل جدید را اعمال می‌کند.
- `removeStyle` فقط نام پراپرتی را می‌گیرد.
- `toggleStyle` به `prop:value` نیاز دارد؛ اگر پراپرتی مقدار داشته باشد حذف وگرنه تنظیم می‌شود.

### اتریبیوت (Attribute)

```python
["addAttr", selector, name, value, delay?]
["setAttr", selector, name, value, delay?]
["removeAttr", selector, name, delay?]
["getAttr", selector, key, alias?, expression?]
["getAttr", selector, [key, alias], expression?]
```

- `addAttr` و `setAttr` هر دو `setAttribute` را صدا می‌زنند و مقدار قبلی را بازنویسی می‌کنند.
- نام‌های `on*` و `srcdoc` مسدودند و URLهای ناامن (`javascript:`، `vbscript:`، `data:` جز `data:image/*` برای `src`) رد می‌شوند.
- `getAttr` مقدار را با `parseValue` پارس می‌کند؛ اگر چند المنت پیدا شود، آرایه برمی‌گرداند.

### پراپرتی‌های بولی (Props)

```python
["addProps", selector, "prop1 prop2", delay?]
["setProps", selector, "prop1 prop2", delay?]
["removeProps", selector, "prop1 prop2", delay?]
["toggleProps", selector, "prop1 prop2", delay?]
```

- برای `hidden`، `checked`، `disabled`، `readonly` و مانند آن‌ها.
- `setProps` در پیاده‌سازی فعلی فقط پراپرتی‌های فهرست‌شده را حذف و دوباره اضافه می‌کند؛ پراپرتی‌های نامرتبط را پاک نمی‌کند.
- `toggleProps` وضعیت هر پراپرتی فهرست‌شده را برمی‌گرداند.

### JSON

```python
["setJson", selector, name, data]
["getJson", selector, name, alias?]
```

- داده در اتریبیوت `data-json-{name}` به‌صورت JSON ذخیره می‌شود.
- `getJson` JSON را پارس می‌کند و در صورت وجود `alias` در متغیر ذخیره می‌کند.

### متغیرها

```python
["var", "name", value]
["list", "name", [1, 2, 3]]
["dict", "name", {"key": "value"}]
```

- نام متغیر باید با `[A-Za-z_][A-Za-z0-9_]*` معتبر باشد.
- `list` مقدار غیرآرایه را به `[]` و `dict` مقدار غیرآبجکت را به `{}` تبدیل می‌کند.
- از نام‌های رزروشده مثل `response`، `status_code`، `status_message`، `content_type`، `index` و `tick` استفاده نکنید.

### دسترسی مستقیم به DOM

```python
["getElement", selector, alias]
```

- المنت یا آرایه‌ای از المنت‌ها را در متغیر `alias` ذخیره می‌کند.
- می‌توانید به پراپرتی‌ها و `dataset` آن دسترسی بگیرید و مقدار را تغییر دهید.

### منطق (Flow)

```python
["if", conditions, body]
["elif", conditions, body]
["else", body]
["for", "item", source, body]
["for", ["key", "value"], source, body]
["wait", milliseconds]
["then"]
["debounce", milliseconds]
```

- `if`/`elif`/`else` باید پشت سر هم و در یک ایونت باشند.
- شرط می‌تواند رشته یا آرایه‌ای از شرط‌ها با `and`/`or` باشد:

```python
["if", [["{score > 50}"], ["{score < 90}"], ["or"], ["{score > 100}"]], ["log", "ok"]]
```

- شرط‌های ترکیبی مثل `"{theme}==true"` یا `"{name}==\"dark\""` هم پشتیبانی می‌شوند؛ هر `{...}` با مقدار واقعی‌اش جایگزین و سپس کل عبارت ارزیابی می‌شود.

- `for` روی آرایه یک متغیر و روی آبجکت دو متغیر `["key", "value"]` می‌گیرد.
- `{index}` در هر تکرار در دسترس است.
- `then` یک کلمهٔ کلیدی مفسر است، نه کامند ثبت‌شده؛ آن را بین کامندها بگذارید.
- `debounce` اجرای ایونت را تا توقف ورودی به تأخیر می‌اندازد.

### ابزارها (Utilities)

```python
["log", value]
["redirect", url]
["reload"]
["scrollTo", target, parentSelector?]
["focus", selector]
["blur", selector]
["copyClipboard", selector, value?]
["pasteClipboard", selector]
```

- `log` فقط در حالت توسعه و سطح `debug` دیده می‌شود.
- `redirect` فقط `http:`/`https:` را می‌پذیرد.
- `scrollTo` اسکرول نرم انجام می‌دهد؛ هدف عددی آفست عمودی پیکسل است.
- `copyClipboard` و `pasteClipboard` به secure context و مجوز کلیپ‌بورد نیاز دارند.

### دیالوگ (Dialog)

```python
["showDialog", [dialogSelector, position, offsetX, offsetY, autoHide], [anchorSelector, anchorPosition], delay?, duration?]
["hideDialog", selector, delay?, duration?]
["toggleDialog", [dialogSelector, position, offsetX, offsetY, autoHide], [anchorSelector, anchorPosition], delay?, duration?]
```

- موقعیت‌ها: `start|center|end` برای X و `top|center|bottom` برای Y؛ مثل `start-top` یا `center-center`.
- پیش‌فرض‌ها: `["showDialog", ["#dialog"]]` معادل `["showDialog", ["#dialog", "start-center", 4, 0, True], ["this", "end-center"], 0, 500]` است.
- اگر دیالوگ از لبهٔ viewport بیرون بزند، در همان محور قرینه می‌شود (`start ↔ end`، `top ↔ bottom`) و offset آن محور هم قرینه می‌شود؛ در نهایت با حاشیهٔ ۸ پیکسل داخل viewport clamp می‌شود.
- `autoHide=True` با کلیک بیرون دیالوگ آن را می‌بندد؛ Escape را خودکار مدیریت نمی‌کند.
- `viewport` و `body` به‌عنوان anchor ویژه پشتیبانی می‌شوند.
- `toggleDialog` همان ورودی‌های `showDialog` را می‌گیرد؛ اگر دیالوگ باز باشد آن را با `hideDialog` می‌بندد و اگر بسته باشد بازش می‌کند.
- دیالوگ‌هایی که به یک المان anchor شده‌اند با `position: absolute` در مختصات سند قرار می‌گیرند؛ بنابراین خود مرورگر آن‌ها را همراه صفحه اسکرول می‌کند و هیچ listener اسکرولی در کار نیست. فقط با تغییر اندازهٔ پنجره موقعیت دوباره محاسبه می‌شود.
- `showDialog` از `dialog.show()` غیرمودال استفاده می‌کند؛ backdrop و Top Layer ندارد.
- برای منوی تک‌باز، اتریبیوت `chain` روی `<dialog>` بگذارید.
- برای زیرمنوی hover از اتریبیوت `submenu` و `submenu-delay` استفاده کنید.
- آرگومان delay در `hideDialog` فعلاً نادیده گرفته می‌شود.

### اسپینر (Spinner)

```python
["showSpiner", target, preset?, size?, color?, offsetX?, offsetY?, delay?]
["hideSpiner", target, delay?]
```

- `target`: سلکتور، المان (مثل `"this"`) یا `"viewport"`.
- `preset`: فعلاً فقط `"ring"` (پیش‌فرض `"ring"`).
- `size`: هر طول CSS مثل `"1rem"` یا `"24px"` (پیش‌فرض `"1rem"`).
- `color`: هر رنگ CSS مثل `"red"` یا `"#fff"`؛ اگر ندهی رنگ محاسبه‌شدهٔ target را ارث می‌برد.
- `offsetX` و `offsetY`: جابه‌جایی اسپینر نسبت به مرکز target (عدد به پیکسل یا طول CSS مثل `"0.5rem"`).
- `delay`: تأخیر اجرا به میلی‌ثانیه؛ طبق قرارداد DSL همیشه آخرین آرگومان است.
- اسپینر به‌صورت یک لایهٔ `fixed` مستقل روی `body` قرار می‌گیرد و فقط مختصات target را می‌گیرد؛ به DOM یا ابعاد target دست نمی‌زند و با اسکرول/ریسایز همراه target جابه‌جا می‌شود.
- اسپینر تا زمانی که `hideSpiner` صدا زده نشود ادامه دارد؛ `setText` آن را حذف نمی‌کند.
- چرخش با WAAPI انجام می‌شود و هیچ inline style استفاده نمی‌شود.

### مودال (Modal)

```python
["showModal", selector, backdropStyle?, autoHide?, delay?, duration?, animation?]
["hideModal", selector, delay?, duration?, animation?]
```

- `showModal` دیالوگ را در Top Layer قرار می‌دهد و backdrop می‌سازد.
- `backdropStyle` خالی (`{}`) backdrop پیش‌فرض تیره با blur می‌سازد.
- `autoHide=True` با کلیک روی backdrop یا Escape می‌بندد.
- انیمیشن‌ها: `fade`، `zoom`، `slideDown`، `slideUp`، `slideLeft`، `slideRight`، `none`.
- نام ناشناخته به `none` برمی‌گردد و warning می‌دهد.

### کولپس و آکاردئون

```python
["collapse", delay?, duration?]
["showCollapse", selector, delay?, duration?]
["hideCollapse", selector, delay?, duration?]
["toggleCollapse", selector, delay?, duration?]
```

- `collapse` روی `<summary>` داخل `<details>` قرار می‌گیرد و باز/بسته را با انیمیشن مدیریت می‌کند.
- برای آکاردئون، اتریبیوت `accordion="groupName"` را روی `<summary>`ها بگذارید.
- در حین انیمیشن، کولپس قفل است و کلیک‌های جدید نادیده گرفته می‌شوند.
- کلاس‌های آمادهٔ مارکر در `quickevent-markers.css` هستند؛ مثل `marker-caret`، `marker-chevron`، `marker-end`.

### تایمر (Tick)

```python
["setTick", selector, time, mode?]
["playTick", selector, time?, mode?]
["pauseTick", selector]
["resetTick", selector, playAfterReset?]
```

- `setTick` فقط تایمر را تنظیم می‌کند و اجرا نمی‌کند.
- `playTick` بدون زمان و mode از مقدار تنظیم‌شده استفاده می‌کند.
- `mode="++"` شمارش رو به جلو و `mode="--"` شمارش معکوس است.
- فرمت زمان: عدد ثانیه یا رشتهٔ دونقطه‌ای مثل `"01:28:32"`.
- برای اجرای هر ثانیه، اتریبیوت `tick` را روی همان المنت بگذارید:

```python
x.div(id="timer", tick=["setText", "this", "{tick}"])
x.button("Start", click=["playTick", "#timer", "01:00", "--"])
```

- متغیرهای `tick`: `{tick}` (رشته)، `{tick.h}`، `{tick.m}`، `{tick.s}`، `{tick.total}`.

### انیمیشن

```python
["animate", selector, {"cssProperty": "value"}, delay?, duration?, easing?]
```

از Web Animations API استفاده می‌کند.

### Ajax

```python
["ajax", url, method?, body?, customHeaders?]
["ajaxSuccess", body]
["ajaxError", body, customMessages?]
```

- `method` پیش‌فرض `GET` است؛ `json` به‌صورت ویژه `POST` با `application/json` ارسال می‌شود.
- برای `GET`/`HEAD` با body، داده‌ها flatten و به query parameter تبدیل می‌شوند.
- برای `POST` با body آبجکت، JSON ارسال می‌شود؛ با `FormData` همان‌طور ارسال می‌شود.
- پاسخ بر اساس `Content-Type` پارس می‌شود: JSON، متن، FormData یا Blob.
- متغیرهای رزروشده در همان ایونت: `{response}`، `{status_code}`، `{status_message}`، `{content_type}`.
- دسترسی به عضو آرایه/آبجکت با براکت هم پشتیبانی می‌شود؛ مثل `{response[0].name}`، `{response[0]["tag_name"]}` یا `{response[0][key]}`.
- `ajaxSuccess` و `ajaxError` منتظر درخواست در جریان می‌مانند.
- اگر پاسخ موفق JSON کلید `QE_links_header` داشته باشد، QuickEvent تگ‌های مجاز head را (با حذف تکراری‌ها و فقط same-origin) به `<head>` تزریق می‌کند.

### کوکی (Cookie)

```python
["setCookie", key, value, options?]
["getCookie", key, alias?, expression?]
["removeCookie", key?, options?]
```

- گزینه‌های `setCookie`: `max_age`، `expires`، `path`، `domain`، `secure`، `samesite`، `partitioned`.
- `samesite` فقط `lax`، `strict` یا `none` است.
- `removeCookie` بدون key همهٔ کوکی‌های قابل‌مشاهده را حذف می‌کند.
- کوکی `HttpOnly` فقط از سمت سرور قابل مدیریت است.

### LocalStorage

```python
["setLocalStorage", key, value]
["getLocalStorage", key, alias?]
["removeLocalStorage", key?]
```

- مقدارها به‌صورت JSON ذخیره و خوانده می‌شوند.
- اگر دادهٔ ذخیره‌شده JSON معتبر نباشد، `getLocalStorage` آن را به‌صورت رشتهٔ خام برمی‌گرداند.
- `removeLocalStorage` بدون key همهٔ کلیدها را پاک می‌کند.

### WebSocket

```python
["webSocket", url, name]
["socketOpen", name, body]
["socketMessage", name, body]
["socketError", name, body]
["socketClosed", name, body]
```

- `name` اجباری است و اتصال را به‌صورت گلوبال در `window[name]` و `window.QE.sockets[name]` قرار می‌دهد.
- `webSocket` فقط یک امضا دارد. اگر همان name و URL قبلاً باز یا در حال اتصال باشد، همان اتصال دوباره استفاده می‌شود.
- URL نسبی پشتیبانی می‌شود؛ در صفحهٔ `http` به `ws` و در `https` به `wss` تبدیل می‌شود.
- هندلرها را بلافاصله بعد از `webSocket` (مثلاً با `then`) ثبت کنید.
- متغیرهای بدنهٔ رویدادها:

| رویداد | متغیرها |
|---|---|
| `socketOpen` | `{socket.name}`، `{socket.connection}` |
| `socketMessage` | `{socket.name}`، `{socket.connection}`، `{socket.message}`، `{socket.messageText}` |
| `socketError` | `{socket.name}`، `{socket.connection}`، `{socket.error}`، `{socket.errorMessage}` |
| `socketClosed` | `{socket.name}`، `{socket.connection}`، `{socket.code}`، `{socket.reason}`، `{socket.wasClean}` |

- `{socket.message}` اگر JSON باشد پارس‌شده است؛ `{socket.messageText}` همیشه متن خام است.
- ارسال و بستن با Expression:

```python
"{chat.send('hello')}"
"""{chat.send('{"text":"hello"}')}"""
"{chat.close()}"
"{chat.readyState}"
```

- مرورگرها هدر سفارشی مثل `Authorization` را در WebSocket نمی‌پذیرند؛ از کوکی یا query string استفاده کنید.

### توابع سفارشی (Func)

```python
["createFunc", argDefinitions, body]
["callFunc", funcName, selector, args?]
```

- `createFunc` روی یک نام اتریبیوت دلخواه قرار می‌گیرد:

```html
<div id="macros" set_color='["createFunc", ["color"], ["addStyle", "this", "color:{color}"]]'></div>
<button click='["callFunc", "set_color", "#macros", ["blue"]]'>Blue</button>
```

- `argDefinitions` می‌تواند لیستی از نام‌ها یا لیستی از دیکشنری‌های مقدار پیش‌فرض باشد.
- `args` در `callFunc` همیشه باید آرایه باشد، حتی برای یک ورودی.
- `runFunc` در نسخهٔ فعلی **غیرفعال** است و در manifest ثبت نشده؛ از آن استفاده نکنید.

---

## 5. الگوهای رایج

### فرم و ارسال Ajax

```python
click=[
  ["getValue", "#name", "name"],
  ["ajax", "/api/save", "json", {"name": "{name}"}],
  ["ajaxSuccess", [
    ["setText", "#status", "Saved"],
    ["removeProps", "this", "disabled"],
  ]],
  ["ajaxError", [
    ["setText", "#status", "Error: {status_code}"],
  ]],
]
```

### Vapi + QuickEvent

```python
click=[
  ["ajax", "/vapi/products", "GET"],
  ["then"],
  ["appendHtmlTrust", "#list", "{response.view}"],
]
```

### WebSocket چت

```html
<body loadDom='[
  ["webSocket", "ws://127.0.0.1:8000/ws/chat", "chat"],
  ["then"],
  ["socketOpen", "chat", [["setText", "#status", "Connected"]]],
  ["socketMessage", "chat", [
    ["appendHtml", "#messages", "<div>{socket.message.text}</div>"]
  ]],
  ["socketClosed", "chat", [
    ["setText", "#status", "Disconnected: {socket.code}"]
  ]]
]'>
  <div id="status">Connecting...</div>
  <div id="messages"></div>
  <button click='["{chat.send(\"hello\")}"]'>Send</button>
</body>
```

### مودال

```python
x.button("Open", click=["showModal", "#modal", {}, True, 0, 300, "zoom"])
with x.dialog(id="modal"):
    x.h2("Title")
    x.button("Close", click=["hideModal", "#modal", 0, 300, "zoom"])
```

### کولپس و آکاردئون

```python
with x.details(id="faq-1"):
    x.summary("Question 1", accordion="faq", click=["collapse", 0, 300], Class="marker-caret")
    x.p("Answer 1")
```

### حلقه روی داده‌ها

```python
click=[
  ["getJson", "#products", "items", "items"],
  ["for", "item", "{items}", [
    ["appendHtmlTrust", "#list", "<li>{item.name}</li>"],
  ]],
]
```

### متغیر موقت

```python
click=[
  ["list", "nums", [1, 2, 3]],
  ["var", "total", "{sum(nums)}"],
  ["setText", "#total", "{total}"],
]
```

---

## 6. محدودیت‌ها و خطاهای رایج

- **کامند ناموجود:** خطای `E001` با پیشنهاد نزدیک‌ترین نام. نام کامند را از manifest تأیید کنید.
- **JSON نامعتبر در اتریبیوت:** خطای `E002`. در HTML از JSON معتبر و کوتیشن دوبل استفاده کنید.
- **آرگومان اشتباه:** خطای `E010`. تعداد و نوع آرگومان‌ها باید با امضای کامند بخواند.
- **کامند source به‌عنوان آرگومان تودرتو:** خطای `E011`/`E012`؛ sourceها را در سطح ایونت اجرا و نتیجه را با alias ذخیره کنید.
- **`elif`/`else` بدون `if`:** خطای `E020`–`E022`.
- **`setHtml` و whitelist:** تگ‌ها و attributeهای خارج از whitelist حذف می‌شوند. برای HTML کامل سرور از `...Trust` استفاده کنید.
- **`setHtmlTrust` و XSS:** هرگز ورودی کاربر را مستقیم به آن ندهید.
- **`toggleStyle` بدون مقدار:** خطا می‌دهد؛ باید `prop:value` بدهید.
- **`setProps`:** پراپرتی‌های نامرتبط را حذف نمی‌کند.
- **`addAttr`:** مقدار قبلی را بازنویسی می‌کند؛ برای شمارنده از Expression مثل `{counter += 1}` استفاده کنید.
- **`runFunc`:** غیرفعال است.
- **`hideDialog` delay:** فعلاً نادیده گرفته می‌شود.
- **`showDialog`:** مودال نیست؛ backdrop و Top Layer ندارد و Escape را خودکار نمی‌بندد.
- **`showModal`:** برای بستن با Escape باید `autoHide=True` باشد.
- **WebSocket:** بدون سرور WebSocket معتبر کار نمی‌کند؛ در HTTPS فقط `wss://` استفاده کنید.
- **`window` در Expression:** فقط خواندنی است؛ برای تغییر از کامندهای DOM استفاده کنید.
- **متغیرهای رزروشده:** `response`، `status_code`، `status_message`، `content_type`، `index`، `tick` را با `var`/`list`/`dict` بازنویسی نکنید.

---

## 7. قواعد پروژه

### ساختار مهم

```text
src/
  commands/          # پیاده‌سازی کامندها و manifest
  core/              # interpreter، context، security، reporter
  events/            # delegate ایونت‌ها
  expr/              # tokenizer/parser/evaluator و builtins
  version.js         # نسخهٔ رسمی
dist/
  quickevent.min.js
  quickevent-markers.css
  lib/purify.min.js
fast-doc.md
fast-doc-persian.md
QUICKEVENT_AI_GUIDE.md
```

### دستورات

```bash
npm test          # اجرای تست‌ها با node --test
npm run build     # همگام‌سازی نسخه و ساخت dist
```

### قواعد تغییر

- نسخه را فقط در `src/version.js` تغییر دهید؛ `npm run build` آن را به `package.json` و `package-lock.json` منتقل می‌کند.
- فایل‌های `dist/` را دستی ویرایش نکنید؛ با build ساخته می‌شوند.
- برای تغییر رفتار یک کامند، ابتدا `src/commands/**` و تست‌های مرتبط را بررسی کنید.
- مستندات را هم‌زمان با تغییر API در `fast-doc.md` و `fast-doc-persian.md` به‌روز کنید.
- CDN از GitHub Pages منتشر می‌شود:
  - `https://nexelinstance.github.io/quickevent/quickevent.min.js`
  - `https://nexelinstance.github.io/quickevent/1.4.27/quickevent.min.js`
- در Nexelpy، `__` در نام اتریبیوت‌ها به `-` تبدیل می‌شود.

### API عمومی جاوااسکریپت

```javascript
import QE, { version, init, logger, configureSecurity, memorySink } from "./quickevent.min.js";
```

- `QE.init({ sinks, dedupWindow })` نمونهٔ سفارشی می‌سازد.
- `memorySink` خطاها را در `window.__QE_ERRORS__` ذخیره می‌کند.
- `configureSecurity({ maxCallDepth, allowedModuleOrigins })` تنظیمات امنیتی را تغییر می‌دهد.

---

## 8. چک‌لیست قبل از تولید کد

- [ ] نام کامند در manifest وجود دارد؟
- [ ] امضا و نوع آرگومان‌ها با این راهنما یا `fast-doc` می‌خواند؟
- [ ] برای `get*`ها alias/expression درست استفاده شده؟
- [ ] برای Ajax از `then` یا `ajaxSuccess`/`ajaxError` استفاده شده؟
- [ ] برای WebSocket نام اتصال اجباری و هندلرها یک‌بار ثبت شده‌اند؟
- [ ] HTML غیرمطمئن با `setHtml` و HTML سرور با `...Trust` مدیریت شده؟
- [ ] در Nexelpy نام‌های دارای خط تیره با `__` نوشته شده‌اند؟
- [ ] از APIهای حدسی یا نسخه‌های قدیمی (مثل `AutoRegister`) استفاده نشده؟
