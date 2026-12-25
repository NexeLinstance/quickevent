
# 📘 مستندات کامل QuickEvent

## مقدمه

**کوییک ایونت (QuickEvent)** یک فریم‌ورک مدرن جاوااسکریپت است که برای کار با DOM و ایونت‌ها و تغییرات روی المنت‌ها توسط **nexelpy** و برای استفاده در پایتون نوشته شده است. هرچند که این فریم‌ورک اتریبیوت‌محور است و به زبان خاصی برای استفاده وابسته نیست، اما استفاده از آن با پایتون در nexelpy بسیار خوش‌خط‌تر و خوش‌دست‌تر است.

---

## سینتکس

کوییک ایونت توابع زیادی برای کار با DOM ایجاد کرده است. همان‌طور که در زبان‌های برنامه‌نویسی برای استفاده از یک تابع، نام آن را می‌نویسیم و در پرانتزهای بعد آن ورودی‌ها را پاس می‌دهیم:

```python
setText(selector, text)
```

در کوییک ایونت هم همین رویکرد را برای صدا کردن تابع داریم که به آن‌ها **command** می‌گوییم و برای صدا کردنشان از این روش استفاده می‌کنیم:

```python
["setText", "#selector", "text"]
```

```python
["setText", "#my-div", "this is new text"]
["addClass", "#btn", "bg-red"]
["addStyle", "#my-span", "color:red;margin:8px;"]
```

هر command در کوییک ایونت یک **لیست (آرایه)** است که ایندکس صفر آن نام کامند و ایندکس‌های بعدی ورودی‌های آن هستند.

---
## Quick start
#### html
```html
<script type="module" src="https://nexelinstance.github.io/quickevent/quickevent.min.js"></script>
<link rel="stylesheet" href="https://nexelinstance.github.io/quickevent/quickevent-markers.css">
```
#### Nexelpy (Python)
```python
x.script(parent=x.headTag, type="module", props="defer", src="https://nexelinstance.github.io/quickevent/quickevent.min.js")
x.link(parent=x.headTag, rel="stylesheet", href="https://nexelinstance.github.io/quickevent/quickevent-markers.css")
```



## ایونت‌ها

کوییک ایونت از ایونت‌های زیر پشتیبانی می‌کند:

| ایونت | توضیح |
|---|---|
| `click` | کلیک |
| `dblclick` | دابل‌کلیک |
| `keyup` | رها شدن کلید |
| `keydown` | فشرده شدن کلید |
| `change` | تغییر مقدار |
| `submit` | ارسال فرم | 
| `focusin` | ورود فوکوس |
| `mouseenter` | ورود موس |
| `mouseleave` | خروج موس |
| `tick` | تایمر هر ثانیه |
| `loadDom` | آماده شدن DOM |

برای استفاده و فعال کردن هر کدام، یک اتریبیوت به نام همان ایونت ایجاد کنید.

**مثال HTML:**

```html
<button click='["setText", "#my-paragraph", "hello world!"]'>click me</button>
<!-- Note: In HTML attributes, array/JSON strings must use double quotes (") so that JavaScript can parse them correctly. Single quotes (') will cause a parsing error. -->
```
💡 **نکته: ** در نکسل پای تک کوتیشن و یا دابل کوتیشن برای نوشتن کامند ها مهم نیست و اروری نداریم.

**مثال nexelpy:**

```python
from nexelpy import Route, View

@Route("/quickevent")
async def home():
    x = View(__file__, title="QuickEvent Demo")

    x.button("click me", click=["setText", "#my-paragraph", "hello world!"])
    return x.RESPONSE()
```

در این مثال‌ها که هر دو یکی هستند، با کلیک روی دکمه کامند setText، المنتی با آی‌دی `my-paragraph` را سلکت کرده و متن آن را به `hello world!` تغییر می‌دهد.

💡 **نکته:** برای اجرای چند کامند در یک ایونت از لیست تو در تو استفاده می‌کنیم:

```python
x.button("click me", click=[
   ["setText", "#my-paragraph", "this is new content"],
   ["setText", "#my-title", "this is new title"],
])
```

💡 **نکته:** همهٔ کامندهای درون یک ایونت به‌صورت async زمان‌بندی می‌شوند و لزوماً منتظر اتمام یکدیگر نمی‌مانند؛ برای اجرای ترتیبی از `wait`، `then` یا `delay` استفاده کنید.

🔘 **loadDom:** این ایونت معادل رویداد استاندارد `DOMContentLoaded` در مرورگر است. تمام کامندهای تعریف‌شده در اتریبیوت `loadDom` بلافاصله پس از آماده‌سازی و پارس کامل ساختار DOM (حتی قبل از لود کامل تصاویر و استایل‌ها) به‌صورت خودکار اجرا می‌شوند.

```python
x.div(id="app", loadDom=["setText", "#welcome", "DOM is ready!"])
```

### نکات رفتار ایونت‌ها

- هندلرهای `click`، `dblclick` و `submit` به‌صورت خودکار `event.preventDefault()` را صدا می‌زنند. یعنی یک `<a href="...">` که کامند `click` دارد به‌طور پیش‌فرض ناوبری نمی‌کند، و یک چک‌باکس با کامند `click` پیش‌فرض تغییر وضعیت نمی‌دهد. اگر این رفتار را می‌خواهید از کامندهای اختصاصی (`redirect`، `setProps` و…) استفاده کنید.
- `mouseenter` و `mouseleave` فقط روی همان المنتی که اتریبیوت را دارد شلیک می‌شوند؛ برخلاف بقیهٔ ایونت‌ها از فرزندان بالا نمی‌آیند.
- چند کامند درون یک ایونت موازی زمان‌بندی می‌شوند. کامندهای flow (`wait`، `then`، `debounce`، `if`/`elif`/`else`، `for`، `ajaxSuccess`، `ajaxError`، `createFunc`، `callFunc`) بدنهٔ خود را کامل می‌کنند و بعد کامند بعدی اجرا می‌شود. بقیه fire-and-forget هستند مگر از `then` استفاده کنید.

---

## Text Commands

```python
["setText", "#selector", "text", "delay"]
["appendText", "#selector", "text", "delay"]
["prependText", "#selector", "text", "delay"]
```

🧾 **مثال:**

```python
click=["setText", "#el1", "this is new text", 1000]
click=["appendText", "#el1", "this is new text", 1000]
click=["prependText", "#el1", "this is new text", 1000]
```

➕ **ایندکس 0:** نام کامند
➕ **ایندکس 1:** سلکتور که می‌تواند هر سلکتور استاندارد CSS و JS و از کلمهٔ `this` به معنی همین المنت باشد. اگر سلکتور چند المنت برگرداند، setText روی همهٔ آن‌ها اعمال می‌شود. (این رفتار برای همهٔ کامندها صادق است.)
➕ **ایندکس 2:** می‌تواند متن خام باشد یا با کامندهای get مقداردهی شود.
➕ **ایندکس 3:** تأخیر در اجرای این کامند که به میلی‌ثانیه است. (مقدار پیش‌فرض در صورت وارد نکردن، 0 است)

🔘 `setText`: متن جدید را جایگزین محتوای درون المنت یا المنتهای سلکت‌شده می‌کند.
🔘 `appendText`: متن جدید را به انتهای محتوای المنت(های) سلکت‌شده اضافه می‌کند.
🔘 `prependText`: متن جدید را به ابتدای محتوای المنت(های) سلکت‌شده اضافه می‌کند.

💡 **نکته:** کامند setText، متن ورودی را در قالب رشته به المنت اضافه می‌کند؛ یعنی حتی اگر یک تگ HTML در ورودی بنویسید، در نتیجهٔ نهایی متن تگ را می‌بینید و تگ نوشته‌شده به المنت و به DOM اضافه نمی‌شود.

```python
click=["setText", "#el1", "<span>this is new text</span>"]
```

💻 **نتیجه در مرورگر:** `<span>this is new text</span>`

### getText — الگوی یکپارچهٔ Getter

```python
["getText", "#selector"]
["getText", "#selector", "alias"]
["getText", "#selector", "alias", "expression"]
```

➕ **ایندکس 0:** نام کامند<br>
➕ **ایندکس 1:** سلکتور المنتی که می‌خواهید متن آن را دریافت کنید.<br>
➕ **ایندکس 2:** (اختیاری) مقدار برگشتی را در یک متغیر با نامی که پاس می‌دهید ذخیره می‌کند. این نام تا پایان اجرای ایونت و کامندهای درونش در دسترس است و بعد از آن از بین می‌رود.<br>
➕ **ایندکس 3:** (اختیاری) expression برای پردازش مقدار.<br>

🧾 **مثال:** جایگذاری مستقیم مقدار برگشتی:

```python
click=["setText", "#el2", ["getText", "#el3"]]
```

کد بالا متن المنت با آی‌دی el3 را جایگزین محتوای المنت با آی‌دی el2 می‌کند.

💡 **نکته:** می‌توانید به‌جای نوشتن متن خام و مستقیم، با کامند getText متن یک المنت را بگیرید و مقداردهی کنید. مدل پایتونی این دستور می‌شود (یک تابع در ورودی تابع دیگر):

```python
setText("#my-paragraph", getText("#content-div"))
```

🧾 **مثال:** استفاده از alias در چند کامند:

```python
click=[
   ["getText", "#el1", "my_p"],   # Save '#el1' element text to the 'my_p' variable
   ["setText", "#el2", "{my_p}"], # Assign 'my_p' variable value to '#el2' element text
   ["setText", "#el3", "{my_p}"], # Assign 'my_p' variable value to '#el3' element text as well

]
```

🧾 **مثال:** استفاده از alias در قالب متن:

```python
click=[
   ["getText", "#el1", "my_p"],
   ["setText", "#el2", "text of element 2 is {my_p}"],
   ["setText", "#el3", "{my_p} is my new content"],
]
```

🧾 **مثال:** استفاده از expression:

```python
["setText", "#el1", ["getText", "#el2", "my_txt", "el2 change to {my_txt}"], 0]
```

می‌توانید از متدهای استرینگ زیر در ایندکس expression استفاده کنید:

`replace` · `upperCase` · `lowerCase` · `trim` · `slice` · `length` · `startsWith` · `endsWith` · `indexOf` · `split`

🧾 **مثال:**

```python
click=[
   ["getText", "#content-div", "my_p"],
   ["setText", "#my-paragraph", "content-div text is { upperCase(my_p) }"],
   ["setText", "#my-span", "{ replace(my_p,old text,NEW TEXT) } is my new content"],
]
```

```python
"{replace(my_p,old text,new text)}"
"{upperCase(my_p)}"
"{lowerCase(my_p)}"
"{trim(my_p)}"
"{slice(my_p,5)}"
"{length(my_p)}"
"{startsWith(my_p)}"
"{endsWith(my_p)}"
"{indexOf(my_p,letter)}"
"{split(my_p)}"
```

💡 **نکته:** `startsWith` و `endsWith` مقدار True یا False برمی‌گردانند و کاربرد اصلی آن‌ها در بخش if و elif و else است.
💡 **نکته:** `split` یک لیست از کلمات را برمی‌گرداند که می‌توانیم روی آن حلقه بزنیم که در بخش for بررسی‌اش می‌کنیم.

---

## Html Commands

```python
["setHtml", "#selector", "html", "delay"]
["appendHtml", "#selector", "html", "delay"]
["prependHtml", "#selector", "html", "delay"]
```
🔘 این کامندها HTML را به DOM اضافه می‌کنند.

🛡️ امنیت (DOMPurify): این سه کامند به طور خودکار از کتابخانه‌ی همراه پروژه (DOMPurify) استفاده می‌کنند. تگ‌های خطرناک مانند `script` و `iframe` و اتریبیوت‌های مخرب مثل `onerror` حذف می‌شوند تا از حملات XSS جلوگیری شود.

⚠️ **هشدار لیست سفید:** این سنیتایزر یک پاک‌کننده‌ی عمومی HTML نیست. فقط این تگ‌ها مجازند: `b`، `i`، `em`، `strong`، `a`، `p`، `br`، `ul`، `ol`، `li`، `span`، `div`، `pre`، `code`. اتریبیوت‌های مجاز هم فقط `href`، `title`، `target`، `class`، `id` و `rel` هستند. هر چیز دیگر، از جمله اتریبیوت‌های `data-*`، حذف می‌شود. اگر HTML غنی‌تر می‌خواهید، آن را در بک‌اند خودتان بسازید و با کامندهای `...Trust` تزریق کنید.

### getHtml — الگوی یکپارچهٔ Getter

```python
["getHtml", "#selector"]
["getHtml", "#selector", "alias"]
["getHtml", "#selector", "alias", "expression"]
```

➕ **ایندکس 0:** نام کامند<br>
➕ **ایندکس 1:** سلکتور که می‌تواند هر سلکتور استاندارد CSS و JS و کلمهٔ `this` باشد.<br>
➕ **ایندکس 2:** (اختیاری) نام متغیر (alias) برای HTML برگشتی.<br>
➕ **ایندکس 3:** (اختیاری) اکسپریشن برای پردازش HTML برگشتی.<br>

🔘 `getHtml` مقدار `innerHTML` تگ سلکت‌شده را برمی‌گرداند. اگر سلکتور چند المنت را مطابقت دهد، یک آرایه برمی‌گرداند.

🧾 **مثال:** این کامند برخلاف setText، محتوا را به‌صورت المنت به DOM اضافه می‌کند. در این مثال تگ p به DOM اضافه می‌شود:

```python
click=["setHtml", "#el1", "<p>this is paragraph</p>", 0]
```
### HTML Trust Commands (بدون فیلتر)
```python
["setHtmlTrust", "#selector", "html", "delay"] 
["appendHtmlTrust", "#selector", "html", "delay"] 
["prependHtmlTrust", "#selector", "html", "delay"]
```
⚠️ هشدار امنیتی جدی: این کامندها HTML را بدون هیچ فیلتر یا پاک‌سازی مستقیماً در DOM قرار می‌دهند. این کامندها فقط برای محتوایی استفاده شوند که از بک‌اند امن خودتان (مثل Nexelpy/Vapi) می‌آید و مطمئن هستید حاوی کد مخرب نیست. هرگز داده‌های کاربری را به این کامندها ندهید.

🧾 **مثال:**

```python
click = ["setHtml", "#el1", ["getHtml", "#el3"], 0]      # Sanitizes content via DOMPurify to prevent XSS
click = ["setHtmlTrust", "#el1", "{response}", 0]        # Injects raw HTML without sanitization (trusted source: own server)
```

🔘 در مورد `response` در بخش Ajax مفصل توضیح داده می‌شود.

💡💡💡 **نکتهٔ امنیتی:** کامندهای `setHtmlTrust` و `appendHtmlTrust` و `prependHtmlTrust` کدهای HTML را مستقیماً به DOM تزریق می‌کنند. همواره اطمینان حاصل کنید داده‌هایی که مستقیماً توسط کاربر نهایی در فرم‌ها نوشته می‌شوند را با `setText` مقداردهی کنید یا در صورت استفاده در ساختار HTML، مقادیر متنی آن‌ها در سمت سرور پاک‌سازی (Escape) شده باشند.

---

## Value Commands

```python
["setValue", "#selector", "value", "delay"]
```

### setValue

```python
["setValue", "#selector", "value", "delay"]
```

پراپرتی `value` المنت را تغییر می‌دهد (نه اتریبیوت `value`). برای `<input>`، `<textarea>`، `<select>` و کنترل‌های فرم مناسب است. مقدار `delay` اختیاری و بر حسب میلی‌ثانیه است. مقدار `null` یا `undefined` به رشتهٔ خالی تبدیل می‌شود.

🧾 **مثال:**

```python
click=["setValue", "#input1", "alex", 0]
click=["setValue", "#el3", ["getValue", "#input2"], 0]
```

### getValue — الگوی یکپارچهٔ Getter

```python
["getValue", "#selector"]
["getValue", "#selector", "alias"]
["getValue", "#selector", "alias", "expression"]
```

🧾 **مثال:**

```python
click=["setValue", "#input1", "alex", 0]
click=["setValue", "#el3", ["getValue", "#input2"], 0]
click=["setValue", "#el3", ["getValue", "#input2", "my_number", "{my_number+1}"], 0]
```

💡 **نکته:** کامند value، پراپرتی یک المنت را تغییر می‌دهد نه اتریبیوت آن را.

🧾 **مثال:**

```python
click=[
   ["getValue", "#input2", "my_number"],
   ["setText", "#el1", "{my_number+1}"],
   ["setText", "#el2", "{my_number*2}"],
   ["setText", "#el3", "my number is {my_number} ."],
]
```


## Class Commands

```python
["addClass", "#selector", "class", "delay"]
["removeClass", "#selector", "class", "delay"]
["toggleClass", "#selector", "class", "delay"]
["setClass", "#selector", "class", "delay"]
```

🔘 `setClass`: کلاس‌های موجود را حذف و کلاس جدید را اضافه می‌کند.

💡 `addClass`، `removeClass` و `toggleClass` چند نام کلاس جدا‌شده با فاصله را می‌پذیرند و هر کدام را اعمال می‌کنند. `setClass` کل رشته‌ی `className` را جایگزین می‌کند.

---

## Style Commands

```python
["addStyle", "#selector", "style", "delay"]
["removeStyle", "#selector", "style", "delay"]
["toggleStyle", "#selector", "style", "delay"]
["setStyle", "#selector", "style", "delay"]
```

🔘 `setStyle`: مقدار `cssText` inline المان را پاک و سپس استایل‌های جدید را اعمال می‌کند.
🔘 `addStyle`: هر جفت `property:value` را بدون پاک کردن استایل‌های قبلی اعمال می‌کند.
🔘 `removeStyle`: فقط **نام پراپرتی** را می‌گیرد (مثل `"color"`)، نه جفت `property:value`.
🔘 `toggleStyle`: جفت `property:value` می‌گیرد؛ اگر پراپرتی مقدار داشته باشد حذف می‌شود، وگرنه مقدار داده‌شده ست می‌شود. اگر مقدار ندهید خطا می‌دهد.

💡 **نکته:** کامندهای style مقادیر **inline style** را تغییر می‌دهند.

🧾 **مثال:**

```python
click=["addStyle", "#el1", "color:red;margin:8px;", 0]
```

---

## Animate Command

```python
["animate", "selector", {"css property": "value"}, "delay", "duration", "ease"]
```

از Web API Animation و متد animate جاوااسکریپت، CSS فعلی المنت را به CSS که در ورودی پاس می‌دهیم انیمیت می‌کند.

🧾 **مثال:**

```python
["animate", "this", {"color": "red", "margin": "8px"}, 0, 2000, "ease"]
```

---

## اسپینر (Spinner)

```python
["showSpiner", "target", "ring", "1rem", "red", 0, 0, 0]
["hideSpiner", "target", 0]
```

`showSpiner` یک اسپینر وسط‌چین روی `target` می‌سازد بدون اینکه چیدمان صفحه را تغییر دهد: از یک لایهٔ `fixed` مستقل روی `body` با `pointer-events: none` استفاده می‌کند و حلقه با Web Animations API انیمیت می‌شود. اسپینر تا زمانی که `hideSpiner` صدا زده نشود ادامه دارد.

➕ **ایندکس 0:** نام کامند<br>
➕ **ایندکس 1:** سلکتور target، یک المان (مثلاً `"this"`)، یا `"viewport"` برای نمایش وسط صفحه به‌صورت fixed<br>
➕ **ایندکس 2:** نام پریست؛ فعلاً فقط `"ring"` موجود است (پیش‌فرض: `"ring"`)<br>
➕ **ایندکس 3:** اندازهٔ اسپینر با هر واحد CSS مثل `"1rem"` یا `"24px"` (پیش‌فرض: `"1rem"`)<br>
➕ **ایندکس 4:** رنگ اسپینر با هر رنگ CSS مثل `"red"`، `"#fff"` یا `"rgb(0 0 0)"`؛ اگر داده نشود، رنگ محاسبه‌شدهٔ target ارث‌بری می‌شود<br>
➕ **ایندکس 5:** جابه‌جایی افقی نسبت به مرکز target (عدد به پیکسل یا هر طول CSS)<br>
➕ **ایندکس 6:** جابه‌جایی عمودی نسبت به مرکز target (عدد به پیکسل یا هر طول CSS)<br>
➕ **ایندکس 7:** تأخیر اجرای کامند به میلی‌ثانیه (پیش‌فرض: `0`)؛ تأخیر همیشه آخرین آرگومان است

`hideSpiner` اسپینر را از target (یا از `"viewport"`) حذف می‌کند. آرگومان دوم اختیاری آن تأخیر به میلی‌ثانیه است.

```python
["showSpiner", "#box"]
["showSpiner", "#box", "ring", "2rem", "#0ea5e9", 0, 0, 100]
["showSpiner", "viewport", "ring", "3rem", "white"]
["hideSpiner", "#box"]
```

💡 همهٔ استایل‌های اسپینر در یک تگ `<style>` تزریق می‌شوند و از inline style استفاده نمی‌شود. لایه روی `body` قرار می‌گیرد و به DOM یا چیدمان target دست نمی‌زند.

---

## Attribute Commands

```python
["addAttr", "#selector", "Attribute key", "Attribute value", "delay"]
["setAttr", "#selector", "Attribute key", "Attribute value", "delay"]
["removeAttr", "#selector", "Attribute key", "delay"]
["getAttr", "#selector", "Attribute key"]
["getAttr", "#selector", "Attribute key", "alias"]
["getAttr", "#selector", "Attribute key", "expression"]
["getAttr", "#selector", ["Attribute key", "alias"]]
["getAttr", "#selector", ["Attribute key", "alias"], "expression"]
```

در کوییک ایونت از اتریبیوت 2 استفادهٔ متفاوت داریم: استفادهٔ اول تغییر اتریبیوت‌های رسمی HTML است و دومی از آن به‌عنوان متغیر و نگهداری مقادیر استفاده می‌کنیم.

💡 **نکته:** `addAttr` و `setAttr` در پیاده‌سازی فعلی یکسان هستند: هر دو `setAttribute` را صدا می‌زنند و مقدار قبلی را بازنویسی می‌کنند. `removeAttr` اتریبیوت را حذف می‌کند. نام اتریبیوت اعتبارسنجی می‌شود: هندلرهای رویداد (`on*`) و `srcdoc` مسدودند و اسکیم‌های ناامن URL (`javascript:`، `vbscript:`، `data:` جز `data:image/*` برای `src`) رد می‌شوند.

```python
click=["addAttr", "#el1", "href", "https://www.nexelpy.net", 0]
click=["addAttr", "#el1", "counter", 1]
```

`counter` یک اتریبیوت رسمی نیست و ما به‌عنوان متغیر برای شمارنده از آن استفاده می‌کنیم.

🧾 **مثال:**

```python
click=[
   ["addAttr", "#el1", "counter", 1],
   ["addAttr", "#el2", ["getAttr", "#el1", "counter"]],
   ["addAttr", "#el3", ["getAttr", "#el1", "my_count", "{my_count+1}"]],
]
```

🧾 **مثال:**

```python
click=["setText", "#el4", ["getAttr", "#el1", "my_count", "{my_count+=1}"]]
```

💡 **نکته:** در این مثال عملیات assignment انجام دادیم. نه‌تنها مقداری که به el4 دادیم یک واحد بیشتر شده، بلکه مقدار اتریبیوت counter در el1 هم آپدیت و یک واحد اضافه شده است.

### Operators

| Operator | Description |
|---|---|
| `+ - * / % **` | Arithmetic |
| `> < >= <= == != === !==` | Comparison |
| `&& \|\| !` | Logical |
| `+= -= *= /= %=` | Assignment |
| `?:` | شرط سه‌گانه، مثل `{ score > 10 ? "big" : "small" }` |

💡 اکسپریشن‌ها از آرایه‌ی مستقیم (`[1, 2, 3]`)، دسترسی به عضو با `.` یا `[]` (`{ user.name }`، `{ items[0] }`) و انتساب به عضو (`{ user.age += 1 }`) هم پشتیبانی می‌کنند. تنها توابع قابل فراخوانی، توابع داخلی جدول زیر هستند.

🧾 **مثال:** می‌توانید از کلید اتریبیوت برای نام متغیر استفاده کنید، به‌جای alias:

```python
click=[
   ["getAttr", "#el1", "number1"],
   ["getAttr", "#el2", "number2"],
   ["getAttr", "#el3", "result", "{result += number1 + number2}"],
   ["setText", "#el4", ["getAttr", "#el3", "result"], 0],
]
```

🧾 **مثال:** در این مثال getAttr مقدار تمام تگ‌های span که اتریبیوت `number` دارند را در `numbers` ذخیره می‌کند (به‌صورت لیست). در بخش expression با تابع sum همهٔ مقادیر جمع می‌شوند و درون el1 قرار می‌گیرند:

```python
click=["setText", "#el1", ["getAttr", "span", ["number", "numbers"], "{sum(numbers)}"]]
```

### توابع ریاضی

| Function | Description |
|---|---|
| `sum(x)` | Sum |
| `sub(x)` | Subtract |
| `min(x)` | Minimum |
| `max(x)` | Maximum |
| `avg(x)` | Average |
| `count(x)` | Count |
| `abs(x)` | Absolute |
| `floor(x)` | Floor |
| `ceil(x)` | Ceiling |
| `round(x)` | Round |
| `sqrt(x)` | Square root |
| `pow(x, n)` | Power |

---

## Props Commands

```python
["addProps", "#selector", "Props", "delay"]
["setProps", "#selector", "Props", "delay"]
["removeProps", "#selector", "Props", "delay"]
["toggleProps", "#selector", "Props", "delay"]
```

پراپ‌ها اتریبیوت‌های بدون value مثل `hidden`، `checked`، `readonly` هستند.

```python
click=["addProps", "this", "hidden"]
```

💡 **نکته:** پارامتر Props می‌تواند شامل یک یا چند خصوصیت باشد که با فاصله (space) از هم جدا شده‌اند؛ کوییک ایونت تمام آن‌ها را به‌صورت همزمان اعمال می‌کند.

🧾 **مثال (تغییر وضعیت چند پراپرتی همزمان):**

```python
click=["addProps", "#terms-checkbox", "checked disabled"]
click=["removeProps", "#submit-btn", "disabled hidden"]
```

⚠️ **مهم:** در پیاده‌سازی فعلی `setProps` پراپ‌های نامرتبط را حذف نمی‌کند؛ فقط پراپ‌های فهرست‌شده را حذف و دوباره اضافه می‌کند، پس برای همان نام‌ها مثل `addProps` عمل می‌کند. `toggleProps` وضعیت هر پراپ فهرست‌شده را برمی‌گرداند.

## 🔍 دسترسی مستقیم به عناصر (getElement)

کامند `getElement` به شما اجازه می‌دهد یک یا چند المان DOM را در یک متغیر ذخیره کنید. سپس می‌توانید با استفاده از نقطه (`.`) به تمام ویژگی‌ها (Properties) و اتریبیوت‌های `data-*` آن المان (از طریق `data`) دسترسی داشته باشید. این کار نیاز به استفاده از کامندهای تکراری برای خواندن اطلاعات را از بین می‌برد.

### 📝 سینتکس
```javascript
["getElement", "selector", "alias"]
```
*   **selector**: سلکتور CSS برای پیدا کردن المان.
*   **alias**: نام متغیری که المان در آن ذخیره می‌شود.

### 💡 مثال کاربردی

```html
<div id="user-profile" class="active" data-role="admin" style="color: blue;">
  <span>Ali</span>
</div>

<button click='[
  ["getElement", "#user-profile", "USER"],
  ["setText", "#out-id", "{USER.id}"],
  ["setText", "#out-class", "{USER.className}"],
  ["setText", "#out-role", "{USER.data.role}"],
  ["setText", "#out-text", "{USER.innerText}"],
  ["setText", "#out-color", "{USER.style.color}"]
]'>
  خواندن اطلاعات المان
</button>
```

### 📌 پراپرتی‌های پرکاربرد
با استفاده از این کامند، می‌توانید به همه‌ی پراپرتی‌های استاندارد DOM دسترسی داشته باشید. چند نمونه پرکاربرد:
- **`innerText` و `innerHTML`**: خواندن متن یا HTML داخل المان.
- **`id` و `className`**: خواندن شناسه و کلاس‌ها.
- **`tagName`**: نام تگ (مثلاً `DIV`).
- **`data`**: پروکسی مخصوص QuickEvent برای اتریبیوت‌های `data-*` (مثلاً `{USER.data.userId}` مقدار `data-user-id` را می‌خواند). پراپرتی استاندارد `dataset` عمداً پروکسی نشده است.
- **`style`**: دسترسی به استایل‌های inline (مثلاً `style.color`).
- **`children` و `parentElement`**: دسترسی به فرزندان و والد المان.

💡 **نکته:** نوشتن روی یک پراپرتی پروکسی‌شده یا روی مقدار `data` به المان برگشت داده می‌شود. برای یک المان، alias خودِ پروکسی المان است؛ برای چند المان، یک پروکسی آرایه‌ای است که `{MY_ARRAY.length}` و `{count(MY_ARRAY)}` در آن کار می‌کنند و `{MY_ARRAY.someProp}` پراپرتی را از اولین المان می‌خواند.

### 🎯 حالت‌های خاص
- **چند المان**: اگر سلکتور شما به چند المان اشاره کند (مثلاً یک کلاس)، یک آرایه برگردانده می‌شود. می‌توانید از `count()` یا `{MY_ARRAY.length}` استفاده کنید.
- **استفاده در `if`**: می‌توانید مقادیر المان را مستقیماً در شرط‌ها بررسی کنید:
```python
  ["getElement", "#my-btn", "BTN"],
  ["if", "{BTN.disabled}", ["log", "دکمه غیرفعال است"]]
```


## 📦 کامندهای JSON (مدیریت داده‌های ساختاریافته)

در پروژه‌های پیچیده (مثل ساخت درخت، لیست‌های تودرتو یا ذخیره وضعیت)، نیاز دارید داده‌های ساختاریافته (آبجکت یا دیکشنری) را به یک المان متصل کنید. نوشتن JSON به صورت رشته (String) در HTML باعث کثیف شدن کد، تداخل با آکولادهای QuickEvent و خطاهای پارس می‌شود. کامندهای `setJson` و `getJson` برای حل این مشکل طراحی شده‌اند.

### 📝 ذخیره داده (setJson)

```python
["setJson", "selector", "name", {"key": "value"}]
```

➕ **ایندکس 0:** نام کامند (`setJson`)
➕ **ایندکس 1:** سلکتور المانی که می‌خواهید داده روی آن ذخیره شود.
➕ **ایندکس 2:** نام کلید (Name). داده در اتریبیوتی به نام `data-json-{name}` ذخیره می‌شود.
➕ **ایندکس 3:** آبجکت یا دیکشنری حاوی داده‌ها. تمام مقادیر داخل این آبجکت (حتی مقادیر متغیرها مثل `{tag}`) قبل از ذخیره شدن ارزیابی و جایگذاری می‌شوند.

🧾 **مثال:**
```python
click=[
  ["setJson", "#my-div", "user-info", {
    "id": 123,
    "name": "{ user_input }",
    "roles": ["admin", "editor"]
  }]
]
```
*(در این مثال، داده‌ها به صورت یک رشته JSON تمیز در اتریبیوت `data-json-user-info` قرار می‌گیرند.)*

### 📝 خواندن داده (getJson)

```python
["getJson", "selector", "name"]
["getJson", "selector", "name", "alias"]
```

➕ **ایندکس 0:** نام کامند (`getJson`)
➕ **ایندکس 1:** سلکتور المانی که داده روی آن ذخیره شده است.
➕ **ایندکس 2:** نام کلید (Name) که هنگام `setJson` استفاده کرده‌اید.
➕ **ایندکس 3:** (اختیاری) نام متغیری (alias) که آبجکت خوانده‌شده در آن ذخیره می‌شود.

🧾 **مثال:**
```python
click=[
  ["getJson", "#my-div", "user-info", "user"],
  ["setText", "#output", "User: { user.name }"]
]
```

---

### 💡 چرا از این کامندها استفاده کنیم؟ (مقایسه)

فرض کنید می‌خواهید یک لیست از اطلاعات را در HTML رندر کنید و همزمان داده‌های هر آیتم را برای کلیک‌های بعدی ذخیره کنید.

**روش قدیمی (زشت و مستعد خطا):**
```python
# نوشتن JSON به صورت دستی داخل HTML
["appendHtmlTrust", "#list", "<li data-info='{\"id\":\"{id}\", \"tag\":\"{tag}\"}'>...</li>"]
```

**روش جدید (تمیز و استاندارد):**
```python
# ۱. داده‌ها را در متغیر ذخیره می‌کنیم
["setJson", "#list", "info", {"id": "{id}", "tag": "{tag}"}]

# ۲. HTML خالی را بدون هیچ داده‌ای تزریق می‌کنیم
["appendHtmlTrust", "#list", "<li id=\"item-{id}\">...</li>"]
```

**مزایای روش جدید:**
1. **بدون Escape:** نیازی به escape کردن کوتیشن‌ها و آکولادها نیست.
2. **پارس امن:** QuickEvent آبجکت را قبل از ذخیره پردازش می‌کند، پس پارسر HTML به هم نمی‌ریزد.
3. **دسترسی آسان:** داده‌های هر المان به راحتی در یک `data-json-*` تمیز ذخیره می‌شوند و با `getJson` خوانده می‌شوند.

## متغیرها (`var`، `list`، `dict`)

کوییک ایونت سه کامند برای ساخت متغیر مستقیماً داخل ایونت دارد. این‌ها effect هستند، پس موازی با بقیه‌ی effectها اجرا می‌شوند؛ مقدارشان برای کامندهای بعدی همان ایونت در دسترس است.

```python
["var", "name", value]          # هر مقدار
["list", "name", ["a", "b"]]    # فقط آرایه
["dict", "name", {"k": "v"}]    # فقط آبجکت ساده
```

➕ **ایندکس 1:** نام متغیر. باید یک شناسه‌ی معتبر باشد (`[A-Za-z_][A-Za-z0-9_]*`). ⚠️ `var`/`list`/`dict` فعلاً نام‌های رزرو (`response`، `status_code`، `status_message`، `content_type`، `index`، `tick`) را مسدود نمی‌کنند؛ پس از بازنویسی آن‌ها خودداری کنید، چون می‌تواند Ajax و tick همان ایونت را خراب کند.
➕ **ایندکس 2:** مقدار. `list` مقدار غیرآرایه را به `[]` و `dict` مقدار غیرآبجکت را به `{}` تبدیل می‌کند.

```python
click=[
  ["list", "items", [1, 2, 3]],
  ["dict", "user", {"name": "Alex"}],
  ["var", "total", "{sum(items)}"],
  ["setText", "#out", "{user.name}: {total}"],
]
```

💡 برای داده‌ی موقت همان ایونت از `var`/`list`/`dict` استفاده کنید. اگر داده باید روی یک المان DOM بماند از `setJson`/`getJson`، و اگر باید بین بارگذاری‌های صفحه باقی بماند از `setLocalStorage`/`getLocalStorage` استفاده کنید.

---
## Utilities

```python
["wait", "ms"]
["then"]
["debounce", "ms"]
["log", "value"]
["redirect", "url"]
["reload"]
["scrollTo", "target", "parent_selector"]
["focus", "selector"]
["blur", "selector"]
["copyClipboard", "selector", "value"]
["pasteClipboard", "selector"] 
```

🧾 **نکات Utilities:**
- `then` یک کلمه‌ی کلیدی ترتیبی است که مفسر هندل می‌کند، نه یک کامند ثبت‌شده. آن را بین کامندها بگذارید.
- `log` از `logger.debug` استفاده می‌کند، پس فقط وقتی حالت توسعه فعال و سطح لاگ `debug` باشد دیده می‌شود.
- `redirect` فقط URLهای `http:`/`https:` را می‌پذیرد؛ `javascript:`، `data:` و `vbscript:` مسدودند.
- `reload` آرگومان ندارد. `scrollTo` اسکرول نرم انجام می‌دهد؛ هدف عددی به‌عنوان آفست عمودی پیکسلی در نظر گرفته می‌شود.
- `focus` و `blur` فوکوس را روی المنت می‌برند یا از آن برمی‌دارند.
- `copyClipboard` و `pasteClipboard` blocking هستند و به context امن (HTTPS یا localhost) و مجوز کلیپ‌بورد مرورگر نیاز دارند. `copyClipboard` اگر `.value` داشته باشد از آن و وگرنه از `.textContent` می‌خواند.

🔘 `wait`: <br>
بین دو دسته از کامندها تأخیر ایجاد می‌کند. کامندهای بعد از ,ویت هم‌زمان با کامندهای قبل اجرا نمی‌شوند، بلکه پس از مدت تعیین‌شده اجرا می‌شوند.<br>
درمثال زیر کامند های 1 و 2 همزمان اجرا میشه و بعد از 2 ثانیه کامند های 4 و 4 همزمان اجرا میشن
```python
click=[
   ["getValue", "#input2", "my_number"],#1
   ["setText", "#el1", "{my_number+1}"],#2
   ["wait", 2000],
   ["setText", "#el2", "{my_number*2}"],#3
   ["setText", "#el3", "my number is {my_number} ."],#4
]
```

🔘 `then`:<br>
 تضمین می‌کند کامند بعدی پس از اتمام کامند یا عملیات ای سینک قبلی اجرا شود. در مثال زیر ست تکست برای ال3 بعد از اتمام انیمیشن اجرا می‌شود؛ ست تکست برای ال4 هم‌زمان با شروع انیمیشن اجرا می‌شود. برای اجرای خطی همهٔ کامندها، پس از هر کامند از دن استفاده کنید.
در مثال زیر کامند 1 و 3 همزمان اجرا میشن اما کامند 2 منتظر اتمام کامند 1 میماند و بعد اجرا میشود.
```python
click=[
   ["animate", "this", {"color": "red", "margin": "8px"}, 0, 2000, "ease"],#1
   ["then"],
   ["setText", "#el3", "set new text after animate"],#2
   ["setText", "#el4", "set new text when click and run animate"],#3
]
```
در این مثال هر کامند بعد از اتمام کامند قبل از خودش ران میشه 
```python
click=[
   ["animate", "this", {"color": "red", "margin": "8px"}, 0, 2000, "ease"],#1
   ["then"],
   ["setText", "#el3", "set new text after animate", 2000],#2
   ["then"],
   ["setText", "#el4", "set new text when click and run animate"],#3
]
```

🔘 `debounce`:<br>
 فرض کنید یک اینپوت جست‌وجو با هر کی آپ به سرور درخواست می‌فرستد. برای کنترل تعداد درخواست‌ها نمی‌توان از ویت استفاده کرد، چون ویت فقط تأخیر می‌اندازد و تضمین می‌کند تمام ایونت‌های فراخوانی‌شده اجرا شوند. اما دیبانس تا زمان مشخص‌شده از اجرای ایونت جلوگیری می‌کند و پس از توقف ورودی، آخرین اجرا را انجام می‌دهد.

```python
keyup=[
   ["debounce", 1000],
   ["setText", "#el1", ["getValue", "#input1"]],
   ["setText", "#el2", ["getValue", "#input2"]],
]
```

🔘 `scrollTo`:<br>
اسکرول به یک المنت یا به یک موقعیت پیکسلی. اگر می‌خواهید درون یک کانتینر خاص (مثلاً یک div با overflow) اسکرول کنید، می‌توانید سلکتور والد را در ایندکس سوم پاس دهید. پیش‌فرض این پارامتر، `window` (کل صفحه) است.
```python
# اسکرول کل صفحه به المنت
click=["scrollTo", "#section-2"]

# اسکرول درون یک کانتینر خاص
click=["scrollTo", "#target-item", "#my-scrollable-div"]
```

---

## Cookie

```python
["setCookie", "key", "value", {"options"}]
["getCookie", "key"]
["getCookie", "key", "alias"]
["getCookie", "key", "alias", "expression"]
["removeCookie", "key"]
["removeCookie"] # حذف تمام کوکی‌ها
```
### آپشن‌های setCookie (مقادیر پیش‌فرض):
```python
{
  "max_age": 0,
  "expires": 0,
  "path": "/",
  "domain": "",
  "secure": "auto",
  "samesite": "lax",
  "partitioned": False
}
```
💡 مقدار `secure` به‌صورت خودکار وقتی صفحه HTTPS باشد، وقتی `samesite` برابر `"none"` باشد یا وقتی `partitioned` روشن باشد اضافه می‌شود؛ برای اجبار `"secure": true` بدهید. `samesite` مقادیر `lax`، `strict` یا `none` را می‌پذیرد و مقدار دیگر خطا می‌دهد. `expires` می‌تواند timestamp ثانیه‌ای یا رشته‌ی تاریخ باشد. اگر `max_age` بزرگ‌تر از صفر باشد اول استفاده می‌شود.

(نکته: HttpOnly فقط از سمت سرور قابل تنظیم است و اینجا نادیده گرفته می‌شود. `removeCookie` فقط کوکی‌های قابل‌مشاهده با `document.cookie` را منقضی می‌کند، پس کوکی‌های HttpOnly از کلاینت حذف نمی‌شوند.)

🛡️ امنیت: مقادیر path و domain در برابر تزریق کاراکترهای کنترلی محافظت می‌شوند.

🧾 **مثال:**

```python
click=["setCookie", "theme", "dark"]
click=["setText", "#el1", ["getCookie", "theme", "my_theme"], 0]
```

---

## Ajax

```python
["ajax", "url", "method", {"data": "value"}, {"custom": "headers"}]
```

💡 **نکته:** url می‌تواند آدرس سرور داخلی، خارجی یا یک فایل استاتیک باشد.

💡 ورودی `method` نوع ارسال و پردازش درخواست را مشخص می‌کند:

- `GET`: دریافت اطلاعات با Query Parameters.
- `POST`: ارسال داده‌های استاندارد فرم.
- `json`: داده‌ها را با هدر `application/json` بسته‌بندی و با متد POST به سرور ارسال می‌کند تا مستقیماً در بک‌اند در دسترس باشد.<br>

💡 **جزئیات پیاده‌سازی:**
- متد به حروف بزرگ تبدیل می‌شود. `json` به‌صورت ویژه `POST` می‌شود.
- برای `GET` و `HEAD` با بدنه، بدنه flatten می‌شود (آبجکت تودرتو به `key[inner]` تبدیل می‌شود) و به‌عنوان query parameter اضافه می‌شود.
- برای متدهای غیر GET: بدنه‌ی `FormData` همان‌طور ارسال می‌شود؛ بدنه‌ی رشته‌ای همان‌طور ارسال می‌شود و `Content-Type` روی `text/plain` می‌ماند مگر خود رشته JSON معتبر باشد (آنگاه `application/json`)؛ بدنه‌ی آبجکت به JSON تبدیل و با `application/json` ارسال می‌شود.
- درخواست با `credentials: "same-origin"` و `mode: "cors"` انجام می‌شود.
- پاسخ بر اساس `Content-Type` پارس می‌شود: JSON پارس می‌شود، `text/*` و `xml` و `javascript` به‌صورت متن، `form-data` به‌صورت `FormData`، و بقیه به‌صورت `Blob`.
🧾 **مثال:** دریافت دیتا در بک اند

```python
#client side
click=["ajax", "/example", "json", {"id": "36","name": "nexelpy"}, {"custom": "headers"}]

#server side
id = await x.REQUEST.payload("json", "id")
   #or
id = await x.REQUEST.json("id")
```

🧾 **مثال:** درخواست به سرور برای فایل `my_file.txt`؛ محتوای فایل در el1 قرار می‌گیرد. متغیر `response` بدون نیاز به کامند get، در ایونتی که درخواست Ajax فرستاده شده در دسترس است.<br>
اگر در  ایونتی از کامند ایجکس استفاده کرده باشید ، تا پایان آن ایونت {response} برای استفاده در دسترس است .{response} یک متغییر رزرو شده در کوییک ایونت است که بدون کامند getResponse در دسترس است .
```python
click=[
   ["ajax", "/my_file.txt"],
   ["setText", "#el1", "{response}"],
]
```

🧾 **مثال:** درخواست به سرور یک JSON برمی‌گرداند و با dot notation مقدار کلید name در المنت قرار می‌گیرد:

```python
#server side
from nexelpy import RestApi, Route
@Route("/restapi")
async def rest():
    x = RestApi(__file__)
    x.RESPONSE_json(name="Quick Event")

#client side
click=[
   ["ajax", "/json-api", "GET"],
   ["setText", "#el1", "{response.name}"],
]
```

🧾 **مثال:** اگر از Vapi در nexelpy استفاده می‌کنید، خروجی یک JSON است که با کلید `view` المنت‌های ساخته‌شده سمت سرور را به DOM اضافه می‌کند.

```python
#server side
from nexelpy import Route, Vapi
@Route("/vapi", methods=["GET"])
async def vapi():
    x = Vapi(__file__)
    x.p(id="message", text="hello Vapi")
    return x.RESPONSE()

#client side
click=[
   ["ajax", "/vapi", "GET"],
   ["then"],
   ["appendHtml", "#el1", "{response.view}"],
]
```

💡 از then استفاده می‌کنیم تا تضمین شود بعد از برگشت پاسخ از سرور و مقدار گرفتن response، appendHtml اجرا شود.

### متغیرهای رزرو Ajax

بعد از هر درخواست Ajax، این متغیرها بدون کامند get در همان ایونت در دسترس‌اند:

| متغیر | معنی |
|---|---|
| `{response}` | بدنه‌ی پارس‌شده‌ی پاسخ (آبجکت، متن، FormData یا Blob). وقتی خود درخواست شکست بخورد `null` است. |
| `{status_code}` | کد وضعیت HTTP، یا `0` برای خطای شبکه. |
| `{status_message}` | متن وضعیت HTTP، یا `"Connection failed. Check your internet."` برای خطای شبکه. |
| `{content_type}` | هدر `Content-Type` پاسخ. |

⚠️ `{response.status_code}` و `{response.status_message}` فقط وقتی کار می‌کنند که سرور خودتان این کلیدها را داخل JSON بگذارد؛ به‌طور خودکار به آبجکت پاسخ اضافه نمی‌شوند. از متغیرهای رزرو سطح بالا استفاده کنید.

### `QE_links_header` در پاسخ Vapi

اگر پاسخ موفق JSON کلید `QE_links_header` داشته باشد، کوییک ایونت آن را پارس می‌کند و تگ‌های `<meta>`، `<link>` (stylesheet/preload/icon) و `<script src>` جدید را به `<head>` اضافه می‌کند. تکراری‌ها رد می‌شوند، برای link فقط `rel`های `stylesheet`، `preload` و `icon` مجازند و URLها باید same-origin باشند. اسکریپت‌ها async اضافه می‌شوند.

### مدیریت موفقیت و خطا

برای پروژه‌های واقعی معمولاً لازم است از نتیجهٔ درخواست مطلع شویم و پیام متناسب به کاربر نشان دهیم.

```python
["ajaxSuccess", ["commands"]]
["ajaxError", ["commands"]]
["ajaxError", ["commands"], {"statusCode": "custom message"}]
```
`ajaxSuccess`: اگر درخواست با موفقیت ارسال شد و پاسخ با موفقیت برگشت و ریسپانس مقداردهی شد، کامندهای درون آن اجرا می‌شوند.

`ajaxError`:<br>
اگر درخواست یا ارسال ناموفق بود، کامندهای درون آن اجرا می‌شوند. داخل هر دو شاخه‌ی `ajaxSuccess` و `ajaxError` از متغیرهای رزرو بالای همین بخش، یعنی `{status_code}` و `{status_message}`، استفاده کنید. `ajaxError` اول منتظر درخواست در جریان Ajax می‌ماند.

💡 در خطاهای زیرساختی و قطعی (0 و 5xx و 404 روتینگ) که بک‌اند نمی‌تواند status message بفرستد، کوییک ایونت این جدول پیش‌فرض را دارد:

| کد | پیام پیش‌فرض |
|---:|---|
| 0 | Connection failed. Check your internet. |
| 400 | Invalid request. Please check your inputs. |
| 401 | Session expired. Please log in again. |
| 403 | Access denied. |
| 404 | Resource not found. |
| 405 | Method not allowed. |
| 408 | Request timed out. Try again. |
| 409 | Conflict occurred. Please refresh. |
| 410 | Resource no longer available. |
| 413 | File size exceeds the limit. |
| 415 | Unsupported file format. |
| 422 | Unprocessable data. Verify your inputs. |
| 429 | Too many requests. Please wait. |
| 500 | Internal server error. |
| 501 | Not implemented. |
| 502 | Bad gateway. Try again shortly. |
| 503 | Service unavailable. Under maintenance. |
| 504 | Gateway timeout. Try again. |

⚠️ **محدودیت فعلی:** جدول پیش‌فرض و مپ پیام سفارشی فقط وقتی اعمال می‌شوند که مرورگر status text خالی بدهد (رایج در HTTP/2). وقتی مرورگر متنی مثل `Not Found` بفرستد، همان حفظ می‌شود. همچنین مقدار محاسبه‌شده روی اجرا ذخیره می‌شود اما داخل متغیر قالبی `{status_message}` نوشته نمی‌شود. بهتر است `{response.status_message}` را از JSON سرور خودتان بخوانید یا روی `{status_code}` شرط بگذارید. برای سفارشی‌سازی پیام، مپ را در ایندکس آخر بدهید:

```python
["ajaxError", ["setText", "#el4", "{status_code}: {status_message}"], {404: "This item has been removed."}]
```

🧾 **مثال:** فقط یکی از دو شاخهٔ ajaxSuccess یا ajaxError اجرا می‌شود:

```python
click=[
   ["ajax", "/json-api", "GET", {"name": "nexelpy", "id": 927}],
   ["ajaxSuccess", ["appendHtml", "#el1", "{response.view}"]],
   ["ajaxError", ["setText", "#el4", "error : {response.status_message}"]],
]
```

🧾 **مثال:** با کلیک روی دکمه، اتریبیوت disabled به دکمه اضافه می‌شود تا کاربر نتواند پی‌درپی کلیک کند. پس از دریافت پاسخ و جایگذاری آن در DOM، disabled پاک می‌شود.

```python
#server side
from nexelpy import Route, Vapi
@Route("/vapi")
async def vapi():
    x = Vapi(__file__)
    getid = await x.REQUEST.args("id")
    if DB.user.find(getid):
        x.p(id="message", text="hello Vapi")
    else:
        return x.RESPONSE(status_message= "user not found")

    return x.RESPONSE()

#client side
click=[
   ["addProps", "this", "disabled"],
   ["ajax", "/vapi", "GET", {"name": "nexelpy", "id": 927}],
   ["ajaxSuccess", [
       ["appendHtml", "#el1", "{response.view}"],
       ["log", "{response.status_code}"],
       ["removeProps", "this", "disabled"],
   ]],
   ["ajaxError", ["setText", "#el4", "error : {response.status_message}"]],
   # status_message assignment from server, so do not use default message. {response.status_message} returns "user not found"
]
```

💡 همانند دیگر بخش‌ها از لیست تو در تو برای چند کامند استفاده می‌کنیم. ajaxSuccess و ajaxError یک لیست (آرایه) در ورودی می‌گیرند.

💡 اگر از Vapi در nexelpy استفاده می‌کنید، ممکن است در view بک‌اند لینک‌های style و script را به تگ head اضافه کرده باشید. آن تگ‌ها در کلیدی به نام `QE_links_header` ایجاد می‌شوند. کوییک ایونت تضمین می‌کند لینک‌های غیر تکراری را بدون نوشتن کامند به تگ head صفحهٔ فعلی اضافه کند.



## 🔌 اتصال WebSocket (ارتباط دوطرفه با سرور)

### WebSocket چیست؟

در Ajax، مرورگر یک درخواست می‌فرستد و سرور یک پاسخ برمی‌گرداند. اما در WebSocket، مرورگر و سرور یک اتصال باز و دائمی با هم دارند و هر دو طرف می‌توانند در هر لحظه پیام بفرستند. این برای چت، اعلان لحظه‌ای، وضعیت زنده و هر چیزی که نباید مدام درخواست جدید بفرستد مناسب است.

در QuickEvent یک اتصال WebSocket را با کامند `webSocket` می‌سازید. بعد از آن، خود اتصال با همان نامی که انتخاب کرده‌اید به‌صورت یک متغیر global در دسترس است و می‌توانید با Expression پیام بفرستید یا اتصال را ببندید.

### ساخت اتصال

```python
["webSocket", "ws://127.0.0.1:8000/ws/chat", "chat"]
```

این کامند فقط یک امضا دارد:

| آرگومان | معنی |
|---|---|
| آرگومان اول | آدرس WebSocket؛ مثلاً `ws://127.0.0.1:8000/ws/chat` یا `wss://example.com/ws/chat` |
| آرگومان دوم | نام متغیر global؛ اجباری است و باید نام معتبر باشد |

بعد از اجرا:

```js
window.chat              // خود شیء WebSocket
window.QE.sockets.chat   // همان اتصال در رجیستری QuickEvent
```

نام `chat` تا وقتی صفحه رفرش شود باقی می‌ماند. اگر همین نام و همین آدرس را دوباره بسازید، QuickEvent اتصال باز یا در حال اتصال را دوباره نمی‌سازد و همان را استفاده می‌کند.

آدرس نسبی هم پشتیبانی می‌شود:

```python
["webSocket", "/ws/chat", "chat"]
```

در این حالت اگر صفحه با `http` باز شده باشد، آدرس به `ws` و اگر با `https` باز شده باشد، به `wss` تبدیل می‌شود.

### رویدادهای اتصال

برای اینکه بدانید اتصال باز شد، پیام آمد، خطا رخ داد یا اتصال بسته شد، چهار کامند داریم:

```python
["socketOpen", "chat", [ ... ]]
["socketMessage", "chat", [ ... ]]
["socketError", "chat", [ ... ]]
["socketClosed", "chat", [ ... ]]
```

آرگومان اول نام همان اتصال است و آرگومان دوم لیستی از کامندهایی است که باید وقتی آن رویداد رخ داد اجرا شوند.

نکته مهم: این کامندها خودشان بدنه را فوراً اجرا نمی‌کنند؛ فقط منتظر رویداد می‌مانند. یعنی `socketMessage` هر بار که یک پیام از سرور برسد، بدنه‌اش را اجرا می‌کند. اگر اتصال از قبل باز شده باشد، `socketOpen` بدنه‌اش را همان لحظه اجرا می‌کند.

بهتر است handlerها را بلافاصله بعد از `webSocket` ثبت کنید:

```python
["webSocket", "ws://127.0.0.1:8000/ws/chat", "chat"],
["then"],
["socketOpen", "chat", [
  ["setText", "#status", "Connected"]
]],
["socketMessage", "chat", [
  ["appendHtml", "#messages", "<div>{socket.message.text}</div>"]
]],
["socketError", "chat", [
  ["setText", "#status", "Connection error"]
]],
["socketClosed", "chat", [
  ["setText", "#status", "Disconnected: {socket.code} {socket.reason}"]
]],
```

### متغیرهای داخل هر رویداد

داخل بدنه هر رویداد، یک آبجکت `socket` در دسترس است که اطلاعات همان رویداد را نگه می‌دارد. خود اتصال WebSocket هم همچنان با نام global مثل `{chat}` در دسترس است:

| رویداد | متغیرها |
|---|---|
| `socketOpen` | `{socket.name}`، `{socket.connection}` |
| `socketMessage` | `{socket.name}`، `{socket.connection}`، `{socket.message}`، `{socket.messageText}` |
| `socketError` | `{socket.name}`، `{socket.connection}`، `{socket.error}`، `{socket.errorMessage}` |
| `socketClosed` | `{socket.name}`، `{socket.connection}`، `{socket.code}`، `{socket.reason}`، `{socket.wasClean}` |

`{socket.connection}` همان شیء WebSocket است؛ یعنی `{socket.connection.send('hello')}` معادل `{chat.send('hello')}` است. `{socket.name}` هم نام اتصال است.

درباره `{socket.message}`:

- اگر سرور JSON بفرستد، `{socket.message}` یک آبجکت پارس‌شده است؛ مثلاً `{socket.message.text}`.
- اگر سرور متن ساده بفرستد، `{socket.message}` همان متن است.
- `{socket.messageText}` همیشه متن خام پیام است.

### ارسال پیام و بستن اتصال با Expression

چون اتصال با نام `chat` به‌صورت global در دسترس است، می‌توانید مستقیم متدهای WebSocket را صدا بزنید:

```python
"{chat.send('hello')}"
```

اگر بخواهید JSON بفرستید، متن JSON را به‌صورت رشته بدهید:

```python
"""{chat.send('{"text":"hello"}')}"""
```

بستن اتصال:

```python
"{chat.close()}"
```

خواندن وضعیت اتصال:

```python
"{chat.readyState}"
```

مقدارهای `readyState`:

| مقدار | معنی |
|---:|---|
| `0` | در حال اتصال (`CONNECTING`) |
| `1` | باز است (`OPEN`) |
| `2` | در حال بسته شدن (`CLOSING`) |
| `3` | بسته است (`CLOSED`) |

### مثال کامل

در این مثال، اتصال یک بار بعد از آماده شدن صفحه ساخته می‌شود و handlerها هم یک بار ثبت می‌شوند:

```html
<body loadDom='[
  ["webSocket", "ws://127.0.0.1:8000/ws/chat", "chat"],
  ["then"],
  ["socketOpen", "chat", [
    ["setText", "#status", "Connected"]
  ]],
  ["socketMessage", "chat", [
    ["appendHtml", "#messages", "<div>{socket.message.text}</div>"]
  ]],
  ["socketError", "chat", [
    ["setText", "#status", "Connection error"]
  ]],
  ["socketClosed", "chat", [
    ["setText", "#status", "Disconnected: {socket.code} {socket.reason}"]
  ]]
]'>
  <div id="status">Connecting...</div>
  <div id="messages"></div>
  <button click='["{chat.send(\"hello\")}"]'>Send hello</button>
</body>
```

### چند اتصال هم‌زمان

هر اتصال نام global خودش را دارد:

```python
["webSocket", "ws://127.0.0.1:8000/ws/chat", "chat"],
["webSocket", "ws://127.0.0.1:8000/ws/notify", "notify"],
```

بعد می‌توانید جداگانه با آن‌ها کار کنید:

```python
"{chat.send('hello')}"
"{notify.send('ping')}"
"{notify.close()}"
```

### نکات مهم برای شروع

- سرور شما باید در همان آدرس یک route از نوع WebSocket داشته باشد؛ اگر route معمولی HTTP باشد، اتصال برقرار نمی‌شود.
- اگر صفحه با `https` باز شده است، از `wss://` استفاده کنید. مرورگر معمولاً اجازه اتصال `ws://` از صفحه `https` را نمی‌دهد.
- مرورگر برای WebSocket اجازه دادن هدر سفارشی مثل `Authorization` را نمی‌دهد. برای احراز هویت از کوکی یا query string (مثلاً `?token=...`) استفاده کنید.
- `socketError` در مرورگر معمولاً جزئیات زیادی ندارد؛ برای نمایش پیام مناسب به کاربر، خطا را در `socketError` مدیریت کنید و وضعیت اتصال را در `socketClosed` هم بررسی کنید.
- handlerها را در `loadDom` یا یک رویداد یک‌باره ثبت کنید تا با هر کلیک دوباره ثبت نشوند.

## If / Else

```python
["if", ["Conditions"], ["commands"]]
["elif", ["Conditions"], ["commands"]]
["else", ["commands"]]
```

🧾 **مثال:** اگر اتریبیوت score در el1 بزرگ‌تر از 100 بود، بدنه که یک log است اجرا می‌شود:

```python
click=["if", ["getAttr", "#el1", "score", "{score > 100}"], ["log", "User wins!"]]
```

🧾 **مثال:** دو شرط بررسی می‌شود؛ اگر score بزرگ‌تر از 50 و کوچک‌تر از 90 باشد log اجرا می‌شود:

```python
click=[
   ["getAttr", "#el1", "score"],
   ["if", [["{score > 50}"], ["{score < 90}"]], ["log", "continue!!"]],
]
```

برای شرط OR از این روش استفاده می‌کنیم:

```python
click=[
   ["getAttr", "#el1", "score"],
   ["if", [["{score > 50}"], ["or"], ["{score < 90}"]], ["log", "continue!!"]],
]
```

🧾 **مثال:**

```python
click=[
   ["getAttr", "#el1", "score"],
   ["if", [
      ["{score > 50}"],
      ["{score < 60}"],
      ["or"],
      ["{score > 90}"],
      ["{score < 100}"],
   ], ["log", "continue!!"]],
]
```

معادل پایتونی کد بالا:

```python
score=getAttr("#el1", "score")
if (score > 50 and score < 60) or (score > 90 and score < 100):
   log("continue!!")
```

🧾 **مثال:** چند کامند در بدنهٔ شرط:

```python
click=["if", ["getAttr", "#el1", "score", "{score > 100}"], [
   ["log", "user win!!"],
   ["setText", "#el2", "User wins!"],
   ["wait", 3000],
   ["redirect", "/userlevel"],
]]
```

🧾 **مثال:** زنجیرهٔ if، elif و else:

```python
click=[
   ["getAttr", "#el1", "score"],
   ["if", ["{score > 100}"], ["log", "User wins!!!"]],
   ["elif", ["{score < 20}"], ["log", "User lost!"]],
   ["else", ["log", "The game continues!"]],
]
```

💡 برای بیش از یک شرط و نیز بیش از یک کامند، از لیست تو در تو استفاده کنید.

---

## For

```python
["for", "var name", "Iterators", ["commands"]]
["for", ["key", "value"], "dict/json", ["commands"]]
```

🧾 `getAttr` از spanهایی که اتریبیوت number دارند، یک لیست (آرایه) برمی‌گرداند؛ برای نمونه `Number = [23, 78, 91, 21, 12]`.

```python
click=["for", "i", ["getAttr", "span", "number"], ["log", "{i}"]]
```

```python
click=["for", "i", ["getAttr", "span", "number"], [
   ["log", "{i}"],
   ["getAttr", "#el1", "result", "{result += i}"],
]]
```

ایندکس آخر می‌تواند یک لیست برای یک کامند یا چند لیست درون یک لیست برای اجرای چند کامند باشد.

```python
click=[
   ["ajax", "/quickevent"],
   ["for", ["k", "v"], "{response.users}", ["appendText", "#el1", "{k}:{v} _ "]],
]
```

**نتیجهٔ نمونه:** `name:alex _ id:78 _ age:43 _ access:admin`

💡 متغیر `{index}` به‌صورت خودکار در هر بار اجرای حلقه در دسترس است.

💡 قواعد دیگر `for` در پیاده‌سازی:
- منبع آرایه دقیقاً یک نام متغیر می‌خواهد.
- منبع آبجکت دقیقاً دو نام می‌خواهد: `["key", "value"]`.
- هر آیتم بدنه می‌تواند یک آرایه‌ی کامند، آرایه‌ای تودرتو از کامندها، یا یک اکسپریشن رشته‌ای باشد. اکسپریشن‌های رشته‌ای در هر تکرار ارزیابی می‌شوند.
- متغیرهای حلقه و `index` بعد از پایان حلقه به مقدار قبلی برمی‌گردند.

---

## Tick

```python
["setTick", "selector", "time", "mode"]
["playTick", "selector"]
["playTick", "selector", "time", "mode"]
["pauseTick", "selector"]
["resetTick", "selector", False]
```

`setTick` فقط تایمر را تنظیم می‌کند و آن را اجرا نمی‌کند. `playTick` بدون آرگومان‌های time و mode از زمان تنظیم‌شده استفاده می‌کند؛ اگر آن‌ها را دریافت کند، با مقادیر ورودی تنظیم و اجرا می‌شود. `pauseTick` تایمر را متوقف می‌کند. `resetTick` زمان را از نو تنظیم می‌کند؛ مقدار False فقط زمان را reset می‌کند و مقدار True علاوه بر reset، تایمر را اجرا می‌کند.

💡 این کامندها فقط کنترلرهای tick هستند. برای استفاده از تیک باید از اتریبیوت `tick` استفاده کنید.

🔘 `mode`: افزایشی یا کاهشی بودن تایمر را تنظیم می‌کند. اگر `++` باشد، از 0 تا زمان تنظیم‌شده می‌پیماید و اگر `--` باشد، از زمان تنظیم‌شده تا 0 می‌پیماید.

🧾 **مثال:** با کلیک روی دکمه، تایمر یک ساعت و 28 دقیقه و 32 ثانیه برای المنت my-div تنظیم و اجرا می‌شود. کامندهای درون اتریبیوت tick هر یک ثانیه یک‌بار اجرا می‌شوند.

```python
x.button("play tick", click=["playTick", "#my-div", "1:28:32", "--"])
x.div(id="my-div", tick=["setText", "this", "{tick}"])
```

💡 برای هر المنت یک tick تنظیم می‌شود و اتریبیوت tick و کامندهای آن باید روی همان المنت نوشته شوند. با این حال، کنترلرها می‌توانند از هر المنت دیگری با سلکت کردن المنت هدف، روی آن تغییر ایجاد کنند.

🧾 **مثال:**

```python
click=["setTick", "#el1", "28", "++"]
click=["setTick", "#el2", "01:00", "++"]
click=["setTick", "#el3", "01:00:00", "--"]
```

💡 نمی‌توانید بیش از مقادیر استاندارد برای زمان تنظیم کنید؛ برای مثال `01:05:63` یا `28:25:99` معتبر نیست.

🧾 مقدار عددی نیز پذیرفته می‌شود. در این مثال 650 ثانیه تنظیم و اجرا می‌شود:

```python
click=["playTick", "#el1", 650, "++"]
```

مقادیر قابل استفاده در ایونت tick:

```python
tick=["setText", "this", "{tick}"]
tick=["setText", "this", "{tick.h}"]
tick=["setText", "this", "{tick.m}"]
tick=["setText", "this", "{tick.s}"]
tick=["setText", "this", "{tick.total}"]
```

`{tick}` زمان کامل فعلی را به رشته برمی‌گرداند (مانند `01:00:00`). `{tick.h}` ساعت، `{tick.m}` دقیقه و `{tick.s}` ثانیه را به‌صورت عدد صحیح برمی‌گرداند. `{tick.total}` کل زمان باقی‌مانده را به ثانیه برمی‌گرداند؛ برای نمونه `34 + (8 * 60) + (60 * 60) = 4114`.

برای استفاده از مقدار تیک نیاز به کامند گت ندارید.

🧾 **مثال:** مقدار متن المنت هر ثانیه به‌روز می‌شود و اگر زمان باقی‌مانده کمتر از 30 ثانیه باشد، رنگ متن قرمز می‌شود:

```python
tick=[
   ["setText", "this", "{tick}"],
   ["if", ["{tick.total < 30}"], ["addStyle", "this", "color:red;"]],
]
```

💡 از لحظهٔ اجرای tick، کامندهای درون اتریبیوت tick هر یک ثانیه اجرا می‌شوند. برای نمونه، append در هر ثانیه یک متن به DOM اضافه می‌کند و Ajax نیز در صورت قرار گرفتن در این ایونت تکرار می‌شود؛ در انتخاب کامندها دقت کنید.

💡 کامندهای `addClass`، `addStyle` و `addProps` مقدار تکراری اضافه نمی‌کنند؛ کوییک ایونت پیش از افزودن بررسی می‌کند. در مثال بالا addStyle فقط یک‌بار اعمال می‌شود.

💡 `addAttr` صرفاً `setAttribute` را صدا می‌زند: اگر کلید وجود داشته باشد مقدارش بازنویسی می‌شود. اگر شمارنده یا مقدار تجمعی می‌خواهید، از اکسپریشن مثل `{counter += 1}` استفاده کنید، نه از انتظار ادغام خودکار.

---

## Func

### اجرای توابع جاوااسکریپت خارجی (`runFunc`) — فعلاً غیرفعال

⚠️ **در نسخه‌ی فعلی در دسترس نیست.** کامند `runFunc` تا پایان بازبینی امنیتی از manifest کامندها حذف شده است. فراخوانی آن خطای «Unknown command» می‌دهد. فایل سورس وجود دارد اما ثبت نشده است.

اگر دوباره فعال شود، شکل برنامه‌ریزی‌شده‌اش این است:

```python
["runFunc", "path", "funcname", "arg1", "arg2"]
```

مسیر `path` را نسبت به صفحه‌ی جاری حل می‌کند، فقط `http:`/`https:` را می‌پذیرد و به‌طور پیش‌فرض فقط ماژول‌های same-origin مجازند. برای ماژول cross-origin باید با `configureSecurity({ allowedModuleOrigins: ["https://cdn.example.com"] })` صریحاً اجازه بدهید.

### ساخت و فراخوانی توابع سفارشی (Macro)

گاهی اوقات یک سری کامند دارید (مثلاً یک روتین برای باز کردن یک منو) که می‌خواهید در جاهای مختلف صفحه بدون تکرار کد از آن استفاده کنید. کوییک ایونت به شما اجازه می‌دهد یک "تابع سفارشی" بسازید و روی یک المنت (مثلاً یک div مخفی) ذخیره کنید و بعداً هر جا خواستید آن را فراخوانی کنید.

#### ۱. ساخت تابع (`createFunc`)
برای ساخت تابع، از کامند `createFunc` استفاده می‌کنیم. این کامند روی یک **نام اتریبیوت دلخواه** (مثلاً `my_func`) تنظیم می‌شود و ساختار آن به این شکل است:

```python
["createFunc", ["تعریف ورودی‌ها"], ["بدنه تابع"]]
```

➕ **ایندکس 0:** نام کامند (`createFunc`)
➕ **ایندکس 1:** لیستی از ورودی‌هایی (آرگومان‌هایی) که این تابع می‌گیرد. (اگر تابع ورودی ندارد، یک لیست خالی `[]` بدهید)
➕ **ایندکس 2:** لیستی از کامندهایی که با فراخوانی این تابع اجرا می‌شوند (بدنه تابع).

**تعریف ورودی‌ها (ایندکس 1) به دو شکل است:**
1. **بدون مقدار پیش‌فرض:** یک لیست از رشته‌ها. مثلاً `["color", "size"]`.
2. **با مقدار پیش‌فرض:** یک لیست از دیکشنری‌ها. مثلاً `[{"color": "red"}, {"size": "16px"}]`.

**🧾 مثال:** یک تابع بدون ورودی برای قرمز کردن متن.

```html
<!-- 1. تعریف تابع روی یک المنت (با نام اتریبیوت set_red) -->
<div id="my-macros" set_red='["createFunc", [], ["addStyle", "this", "color:red"]]'></div>

<!-- 2. فراخوانی تابع با یک دکمه -->
<button click='["callFunc", "set_red", "#my-macros"]'>Red it</button>
```
*(در این مثال، وقتی دکمه کلیک می‌شود، کامند `callFunc` تابع `set_red` را که روی المنت `#my-macros` ذخیره شده پیدا کرده و اجرا می‌کند).*

**🧾 مثال:** یک تابع با ورودی (داینامیک).
اگر بخواهیم رنگ رو موقع فراخوانی مشخص کنیم، باید ورودی بگذاریم. در بدنه تابع، از نام ورودی داخل آکولاد (`{color}`) استفاده می‌کنیم.

```html
<!-- 1. تعریف تابع با یک ورودی به نام color -->
<div id="my-macros" set_color='[
  "createFunc", 
  ["color"], 
  ["addStyle", "this", "color:{color}"]
]'></div>
```

#### ۲. فراخوانی تابع (`callFunc`)
برای اجرای تابعی که ساختید، از کامند `callFunc` استفاده می‌کنیم.

```python
["callFunc", "func_name", "selector", ["مقادیر ورودی"]]
```

➕ **ایندکس 0:** نام کامند (`callFunc`)<br>
➕ **ایندکس 1:** نام اتریبیوتی که تابع روی آن تعریف شده (مثلاً `set_color`)<br>
➕ **ایندکس 2:** سلکتور المنتی که تابع روی آن تعریف شده (مثلاً `#my-macros`)<br>
➕ **ایندکس 3:** (اختیاری) یک آرایه از مقادیر برای ورودی‌های تابع، دقیقاً به همان ترتیبی که تعریف شدند (مثلاً `["blue"]` یا `["blue", "16px"]`). همیشه از آرایه استفاده کنید، حتی برای یک ورودی؛ فرستادن رشته‌ی خام باعث می‌شود کاراکتر به کاراکتر ایندکس شود.
**🧾 مثال:**
```html
<!-- فراخوانی تابعی که ورودی می‌گیرد -->
<button click='["callFunc", "set_color", "#my-macros", ["blue"]]'>Blue it</button>
<button click='["callFunc", "set_color", "#my-macros", ["green"]]'>Green it</button>
```

💡 **نکته:** از این قابلیت برای ماژولار کردن کدهای تکراری استفاده کنید. 

---

## Dialog

کامند showDialog تگ dialog و محتوای درون آن را که به‌صورت پیش‌فرض مخفی است نمایش می‌دهد. از آن برای ساخت popover، منو، دیالوگ، popup، tooltip و منوی همبرگری استفاده می‌شود.

```python
["showDialog", ["dialog"], ["anchor"], "delay", "duration"]
```

➕ **ایندکس 0:** نام کامند<br>
➕ **ایندکس 1:** سلکتور تگ dialog، به‌همراه تنظیمات آن در قالب لیست<br>
➕ **ایندکس 2:** سلکتور المنتی که dialog در موقعیت آن نمایش داده می‌شود، به‌همراه تنظیماتش<br>
➕ **ایندکس 3:** تأخیر در اجرای کامند<br>
➕ **ایندکس 4:** زمان ترانزیشن fade

ساختار لیست dialog:

```python
["#dialog", "position", "offsetX", "offsetY", "auto hide"]
```

➕ **ایندکس 0:** سلکتور dialog<br>
➕ **ایندکس 1:** موقعیتی از dialog که به anchor می‌چسبد؛ مانند `start-top` (`start` برای تعیین x و `top` برای y)<br>
➕ **ایندکس 2:** فاصلهٔ dialog از anchor در محور x<br>
➕ **ایندکس 3:** فاصلهٔ dialog از anchor در محور y<br>
➕ **ایندکس 4:** پرچم auto hide؛ اگر True باشد، با کلیک بیرون dialog و بیرون از المنتی که به آن چسبیده (anchor) مخفی می‌شود. برخلاف `showModal`، فشردن Escape توسط `showDialog` مدیریت نمی‌شود؛ اگر به آن نیاز دارید، یک هندلر `keydown` اضافه کنید. اگر False باشد، برای مخفی‌کردن باید دکمه‌ای ایجاد کنید.

🧾 **مثال:**

```python
["showDialog", ["#dialog-tag", "start-top", 8, 8, True], ["#anchor", "end-bottom"], 0, 500]
```

💡 **پیش‌فرض‌ها:** فقط سلکتور dialog اجباری است. مقادیر جاافتاده به این شکل پر می‌شوند:

```python
["showDialog", ["#dialog-tag", "start-center", 4, 0, True], ["this", "end-center"], 0, 500]
```

پس `["showDialog", ["#dialog-tag"]]` هم کار می‌کند.

💡 **قرینه‌شدن در لبه‌ها:** اگر dialog از viewport بیرون بزند، در همان محور به سمت مقابل قرینه می‌شود (`start ↔ end`، `top ↔ bottom`) و offset آن محور هم قرینه می‌شود. اگر باز هم جا نشد، با حاشیهٔ ۸ پیکسل داخل viewport clamp می‌شود. برای anchorهای `viewport` فقط clamp انجام می‌شود؛ برای `body` چون مختصات سندی دارد، clamp اعمال نمی‌شود. دیالوگ‌های anchor‌شده به المان با مختصات سند و `position: absolute` قرار می‌گیرند، پس اسکرول به‌صورت بومی مرورگر انجام می‌شود و listener اسکرولی وجود ندارد؛ فقط resize موقعیت را دوباره محاسبه می‌کند.

💡 مقادیر offset با `parseFloat` خوانده می‌شوند، پس همیشه پیکسل هستند. مقداری مثل `"1rem"` به‌صورت `1` پیکسل تفسیر می‌شود، نه یک rem.

ساختار لیست anchor:

```python
["#anchor", "position"]
```

➕ **ایندکس 0:** سلکتور anchor (المنتی که dialog به آن می‌چسبد)<br>
➕ **ایندکس 1:** موقعیتی از anchor که dialog به آن می‌چسبد

`position_X = "start, center, end"`  
`position_Y = "top, center, bottom"`

💡 `start` در جهت LTR یعنی چپ و در RTL یعنی راست. موقعیت‌ها را می‌توان ترکیب کرد:

```text
start-top       center-top       end-top
start-center    center-center    end-center
start-bottom    center-bottom    end-bottom
```

```
       start-top              center-top              end-top
           ●----------------------●----------------------●
           |                                             |
           |                                             |
start-     |                                             |     end-
center     ●                center-center                ●    center
           |                      ●                      |
           |                                             |
           |                                             |
           ●----------------------●----------------------●
      start-bottom          center-bottom           end-bottom

```




🧾 **مثال nexelpy:**

```python
x.button("show", mouseenter=["showDialog", ["#dialog-tag", "start-center", 8, 0], ["this", "end-center"], 0, 1000])
with x.dialog(id="dialog-tag"):
   with x.div(Class="bg-light"):
      x.h2("this is dialog", Class="text-dark")
```
💡شو دیالوگ پیش از نمایش، استایل پیش‌فرض تگ دیالوگ را پاک می‌کند و یک کانتینر بدون پس‌زمینه و استایل اضافی در اختیار شما می‌گذارد.

```python
["hideDialog", "#dialog-tag", 0, 500]
```
علاوه بر انتخاب المنت واقعی، می‌توانید از مقدار‌های ویژهٔ viewport و body برای موقعیت‌دهی استفاده کنید.


سلکتور  viewport: موقعیت dialog نسبت به ناحیهٔ قابل‌مشاهدهٔ پنجرهٔ مرورگر محاسبه می‌شود. برای نمونه، center-center آن را در مرکز صفحهٔ قابل‌مشاهده نمایش می‌دهد؛ موقعیت با اسکرول صفحه تغییر نمی‌کند.<br>
سلکتور body: موقعیت dialog نسبت به کل محتوای صفحه محاسبه می‌شود؛ در صفحهٔ اسکرول‌پذیر، جایگاه آن با محتوای صفحه ارتباط دارد.


```python
["viewport", "center-center"]
["body", "center-center"]
click=["showDialog", ["#dialog-tag", "center-center", 0, 0, False], ["viewport", "center-center"], 0, 300]
```

💡سلکتور  viewport مقدار ویژه است و به‌جای سلکتور یک المنت واقعی استفاده می‌شود؛ viewport به ناحیهٔ قابل‌مشاهدهٔ مرورگر اشاره دارد و body به محتوای صفحه.

💡 **نکتهٔ پیاده‌سازی:** `showDialog` از `dialog.show()` بومی (غیر modal) استفاده می‌کند، نه `showModal()`. بنابراین dialog وارد Top Layer مرورگر نمی‌شود و backdrop ایجاد نمی‌کند. برای `body`، QuickEvent موقعیت dialog را به `position: absolute` تغییر می‌دهد تا با سند اسکرول شود؛ برای `viewport` و عناصر واقعی روی `position: fixed` می‌ماند. پس از باز شدن، QuickEvent موقعیت اسکرول قبلی را برمی‌گرداند تا اسکرول خودکار مرورگر به‌خاطر focus، صفحه را جابجا نکند.

🔗 **زنجیره‌سازی (chain):** اگر یک dialog اتریبیوت `chain` داشته باشد، باز کردن آن هر `<dialog>` باز دیگری با همان مقدار `chain` را می‌بندد. برای منوهای کشویی تک‌باز مفید است.
```html
<dialog id="menu-a" chain="main-menu">...</dialog>
<dialog id="menu-b" chain="main-menu">...</dialog>
```

🪝 **زیرمنوی هاور (`submenu`):** روی المنتی که `mouseenter`/`mouseleave` دارد، اتریبیوت `submenu="selector"` بگذارید. وقتی وجود داشته باشد، `showDialog`/`hideDialog` آن دیالوگ را به‌عنوان زیرمنوی هاور می‌شناسند:
- رفتن از تریگر به داخل زیرمنو، آن را باز نگه می‌دارد (بدون فلیکر چرخهٔ رویداد).
- خروج، به‌جای بستن فوری یک مهلت (grace) شروع می‌کند؛ برگشتن روی تریگر یا زیرمنو آن را لغو می‌کند.
- زیرمنویی که از داخل یک دیالوگ دیگر باز شود، دیالوگ‌های والدش را باز نگه می‌دارد؛ پس منوهای تودرتو کار می‌کنند.
- اگر دیالوگ از قبل نمایان باشد، `showDialog` کاری نمی‌کند (بدون ران یا انیمیشن دوباره).

مهلت پیش‌فرض **۲۰۰ms** است؛ با `submenu-delay="ms"` (یا `submenu__delay` در بیلدر پایتون) تغییرش دهید. بدون اتریبیوت `submenu`، کامندها دقیقاً مثل قبل رفتار می‌کنند.
```python
x.button("hover me", submenu="#D1", submenu__delay=200,
  mouseenter=["showDialog", ["#D1", "start-top", "1rem", 8, True], ["this", "end-bottom"], 0, 300],
  mouseleave=["hideDialog", "#D1", 0, 300])

with x.dialog(id="D1"):
    x.h1("Hello World", submenu="#D2",
      mouseenter=["showDialog", ["#D2", "start-top", "1rem", 8, True], ["this", "end-bottom"], 0, 300],
      mouseleave=["hideDialog", "#D2", 0, 300])

with x.dialog(id="D2"):
    ...
```

⚠️ آرگومان دوم `hideDialog` (تأخیر) در حال حاضر نادیده گرفته می‌شود؛ انیمیشن بستن بلافاصله شروع می‌شود و فقط آرگومان duration استفاده می‌شود.

⚠️ کامند dialog جایگزین modal نیست: backdrop و focus ندارد و صفحه را مسدود نمی‌کند.

```python
mouseenter=["showDialog", ["#dialog-tag", "center-center"], ["#anchor", "center-center"]]
mouseleave=["hideDialog", "#dialog-tag"]
```

🛑 در این نمونه با ورود موس روی anchor، محتوای dialog ممکن است به‌صورت پی‌درپی نمایش و مخفی شود. این رفتار ناشی از چرخهٔ رویدادهاست: dialog روی anchor قرار می‌گیرد، باعث اجرای mouseleave می‌شود، مخفی‌شدن آن دوباره mouseenter را فعال می‌کند. برای جلوگیری، باید موقعیت و ناحیهٔ تعاملی dialog را طوری طراحی کنید که این چرخه ایجاد نشود.

---

## Modal Commands

یک modal را در مرکز صفحه نمایش می‌دهد.

```python
["showModal", "selector", {"backdrop style"}, "auto hide", "delay", "duration", "animation"]
["hideModal", "selector", "delay", "duration", "animation"]
```

```python
click=["showModal", "#modal", {}, True, 0, 500]
click=["showModal", "#modal", {}, True, 0, 500, "zoom"]
click=["hideModal", "#modal", 0, 500]
```

### پریست‌های انیمیشن Modal

آرگومان اختیاری آخر، انیمیشن ورود را انتخاب می‌کند. `hideModal` همین نام را برای انیمیشن خروج می‌پذیرد.

| نام | اثر |
|---|---|
| `fade` | فقط شفافیت (پیش‌فرض) |
| `zoom` | مقیاس از 0.8 به 1 |
| `slideDown` | از بالا به پایین سُر می‌خورد |
| `slideUp` | از پایین به بالا سُر می‌خورد |
| `slideLeft` | به‌صورت افقی از راست سُر می‌خورد |
| `slideRight` | به‌صورت افقی از چپ سُر می‌خورد |
| `none` | بدون انیمیشن |

⚠️ نام‌های ناشناخته به `none` برمی‌گردند و یک warning لاگ می‌شود. `slideLeft`/`slideRight` در حال حاضر به‌جای `translateX(0)` به `translateY(0)` انیمیت می‌شوند؛ همچنان نمایش داده می‌شوند، اما اگر حرکت افقی دقیق می‌خواهید، نتیجه را در مرورگر هدف بررسی کنید.

اگر backdrop style خالی (`{}`) باشد، یک backdrop مشکی با opacity برابر 50 و blur پس‌زمینه ایجاد می‌شود. برای backdrop سفارشی، استایل دلخواه را به‌شکل زیر وارد کنید:

```python
{"backgroundColor": "white", "filter": "blur(2px)"}
```

💡کامند showModal پیش از نمایش، استایل پیش‌فرض تگ dialog را پاک می‌کند و یک کانتینر بدون پس‌زمینه و استایل اضافی در اختیار شما می‌گذارد.

🧾 **مثال nexelpy:**

```python
x.button("show modal", click=["showModal", "#modal", {}, True, 0, 500])
with x.dialog(id="modal"):
   with x.div(Class="bg-light w-50 h-50"):
      x.h2("this is modal", Class="text-dark")
      x.input(type="text", placeholder="First Name", autofocus=True)
```

💡 وقتی `auto hide = True` باشد، کلیک روی backdrop یا فشردن Escape، modal را به‌صورت خودکار می‌بندد. وقتی `auto hide = False` باشد، رویداد cancel بومی dialog مسدود می‌شود؛ Escape آن را نمی‌بندد و برای بستن باید صریحاً کامند hideModal را اجرا کنید، مثلاً از طریق دکمهٔ Close.

💡کامند showModal تگ dialog را مستقیماً وارد Top Layer مرورگر می‌کند؛ یعنی بالاتر از تمامی عناصر صفحه، حتی المنتی با z-index: ۹۹۹۹۹۹، رندر می‌شود و با overflow: hidden والدین بریده نمی‌شود.

---

## Collapse

دستور collapse در کوییک ایونت برای ساخت ویجت‌های بازوبسته‌شو (Collapsible) به کار می‌رود؛ الگویی که در وب با نام Disclosure Widget شناخته می‌شود. این کامند روی جفت تگ‌های بومی HTML یعنی details و summary سوار می‌شود.

 کوییک ایونت رفتار پیش‌فرض مرورگر را بلاک می‌کند و باز و بسته شدن را با انیمیشن نرم (بدون پرش و با محاسبه دقیق ارتفاع) انجام می‌دهد.




## کامندهای کنترل کولپس
برای انعطاف‌پذیری بیشتر، سه کامند برای کنترل کولپس وجود دارد:

 ```python
["collapse", delay, duration]      # باز/بسته کردن (Toggle)
["showCollapse", selector, delay, duration] # همیشه باز کند
["hideCollapse", selector, delay, duration] # همیشه ببندد
["toggleCollapse", selector, delay, duration] # از بیرون باز/بسته کند
```
کولپس: روی تگ summary قرار می‌گیرد و با کلیک کاربر، آن را باز یا بسته می‌کند.

showCollapse / hideCollapse / toggleCollapse: <br>
این کامندها یک سلکتور می‌گیرند و می‌توانند کولپس را از بیرون (مثلاً با یک دکمه) کنترل کنند.

```python
with x.details(id="my-details"):
   x.summary("Title")
   x.p("Hidden content")

x.button("Open", click=["showCollapse", "#my-details", 0, 300])
x.button("Close", click=["hideCollapse", "#my-details", 0, 300])
x.button("Toggle", click=["toggleCollapse", "#my-details", 0, 300])
```
💡 نکته : در طول اجرای انیمیشن (به اندازه‌ی دیوریشن)، کولپس قفل می‌شود و کلیک‌های جدید نادیده گرفته می‌شوند تا از بهم ریختگی و پرش جلوگیری شود.

## مارکرهای آماده (Markers CSS)
برای اینکه کاربران بدون نوشتن حتی یک خط CSS، مارکرهای زیبا و حرفه‌ای داشته باشند، یک فایل CSS جداگانه به نام quickevent-markers.css ارائه شده است. این فایل باید در تگ head صفحه لود شود.
```html
<link rel="stylesheet" href="https://nexelinstance.github.io/quickevent/quickevent-markers.css">
```
پس از لود این فایل، می‌توانید با اضافه کردن کلاس‌ها به تگ summary، ظاهر مارکر را تغییر دهید:
اگه از نکسل پای استفاده میکنید نیازی به اضافه کردن فایل استایل ندارید اینکار اتوماتیک انجام میشود

### مارکرهای تک‌رنگ (مینیمال)
این مارکرها با رنگ متن هماهنگ می‌شوند و برای طراحی‌های مدرن مناسب‌اند:

marker-plus: علامت + / -

marker-chevron: فلش › / ˅

marker-caret: مثلث ▾ / ▴

marker-arrow: فلش ← / ↓

marker-circle: دایره ○ / ●

marker-triangle: مثلث ▽ / △

marker-square: مربع □ / ■

marker-diamond: لوزی ◇ / ◆

marker-star: ستاره ☆ / ★

marker-heart: قلب ♡ / ♥

marker-check: علامت + / ×

### مارکرهای ایموجی (با فیلتر Grayscale)
برای استفاده از ایموجی‌های رنگی بدون اینکه ظاهر صفحه را شلوغ کنند، از این مارکرها استفاده کنید. زمانی که کولپس بسته است، ایموجی خاکستری و محو است و زمانی که باز می‌شود، رنگی می‌شود:

marker-lock: قفل 🔒 / قفل باز 🔓

marker-folder: پوشه بسته 📁 / پوشه باز 📂

marker-doc: سند 📄 / ویرایش 📝

marker-theme: ماه ☾ / خورشید ☀

### موقعیت مارکر (Positions)

به طور پیش‌فرض، مارکر در سمت شروع (چپ) قرار می‌گیرد. برای انتقال آن به پایان (راست)، کلاس marker-end را اضافه کنید:

marker-start (پیش‌فرض)

marker-end

## Accordion
برای اتصال چند کولپس به یکدیگر و ایجاد رفتار آکاردئون (با باز شدن یک بخش، بقیه بخش‌های هم‌نام بسته شوند)، از اتریبیوت accordion روی تگ‌های summary استفاده کنید. وقتی مقدار این اتریبیوت در چند کولپس یکسان باشد، QuickEvent آن‌ها را هم‌گروه در نظر می‌گیرد.

```python
with x.details():
   x.summary("question1", accordion="FAQ", click=["collapse", 0, 400], Class="marker-caret")
   x.p("answer1")
with x.details():
   x.summary("question2", accordion="FAQ", click=["collapse", 0, 400], Class="marker-caret")
   x.p("answer2")
with x.details():
   x.summary("question3", accordion="FAQ", click=["collapse", 0, 400], Class="marker-caret")
   x.p("answer3")
```
💡 برای ساخت چند گروه مستقل، برای هر گروه یک مقدار متفاوت (مثلاً accordion="FAQ1" و accordion="FAQ2") در نظر بگیرید.

---
## submit event
ایونت سابمیت روی تگ فورم باید نوشته بشه تا رفتار پیشفرض که ارسال فورم به روش سنتی هست کنسل کنه و ایونت مورد نظر شما رو اجرا کنه .💡
به عنوان مثال بجای ارسال فورم ، شو دیالوگ ران بشه و تایید بگیره .



## 🪟 دسترسی به Window (بدون کامند گت)

در QuickEvent نیازی به استفاده از کامند اضافی برای خواندن اطلاعات مرورگر نیست. با استفاده از سینتکس `{window.property}` می‌توانید مستقیماً به تمام ویژگی‌ها و توابع استاندارد شیء `window` در جاوااسکریپت دسترسی داشته باشید.

> **نکته:** مقادیر ویندو همیشه در لحظه‌ای که کامند اجرا می‌شود خوانده می‌شوند. بنابراین اگر کاربر اسکرول کند یا سایز صفحه را تغییر دهد، مقدار جدید در کلیک بعدی خوانده می‌شود.

### 📍 آدرس و مسیریابی (Location)
یکی از پرکاربردترین بخش‌ها، دسترسی به آدرس صفحه و اجزای آن است.
```python
# آدرس کامل صفحه
"{window.location.href}"

# نام دامنه
"{window.location.hostname}"

# مسیر صفحه (بدون دامنه)
"{window.location.pathname}"

# کوئری استرینگ (بعد از علامت سوال)
"{window.location.search}"

# هش (بعد از علامت #)
"{window.location.hash}"

# پروتکل (http یا https)
"{window.location.protocol}"
```

### 📏 ابعاد و اندازه‌ها (Dimensions)
برای طراحی‌های واکنش‌گرا (Responsive) و محاسبه‌ی سایز صفحه:
```python
# عرض و ارتفاع ناحیه قابل مشاهده (Viewport) - شامل اسکرول‌بار
"{window.innerWidth}"
"{window.innerHeight}"

# عرض و ارتفاع کل پنجره مرورگر
"{window.outerWidth}"
"{window.outerHeight}"

# نسبت پیکسل فیزیکی دستگاه (مثلاً 1.5 برای رتینا)
"{window.devicePixelRatio}"
```

### 🖥️ مشخصات صفحه‌نمایش (Screen)
اطلاعات مربوط به مانیتور کاربر:
```python
# عرض و ارتفاع کل صفحه‌نمایش
"{window.screen.width}"
"{window.screen.height}"

# عرض و ارتفاع قابل استفاده (بدون نوار وظیفه ویندوز)
"{window.screen.availWidth}"
"{window.screen.availHeight}"
```

### 📜 موقعیت اسکرول (Scroll)
برای پیاده‌سازی افکت‌های پارالاکس یا استیکر (Sticky):
```python
# میزان اسکرول از محور افقی
"{window.scrollX}"

# میزان اسکرول از محور عمودی
"{window.scrollY}"

# مترادف‌های قدیمی‌تر
"{window.pageXOffset}"
"{window.pageYOffset}"
```

### 🌐 اطلاعات مرورگر و سیستم‌عامل (Navigator)
تشخیص نوع مرورگر، زبان و وضعیت اتصال:
```python
# رشته شناسایی مرورگر (User Agent)
"{window.navigator.userAgent}"

# زبان پیش‌فرض مرورگر
"{window.navigator.language}"

# سیستم‌عامل
"{window.navigator.platform}"

# آیا کوکی‌ها فعال هستند؟
"{window.navigator.cookieEnabled}"

# آیا کاربر آنلاین است؟
"{window.navigator.onLine}"
```

### 📄 اطلاعات سند (Document)
دسترسی به اطلاعات کلی صفحه:
```python
# عنوان صفحه (تیتر تب مرورگر)
"{window.document.title}"

# آدرس کامل صفحه (مترادف با href)
"{window.document.URL}"

# آدرس صفحه‌ای که کاربر از آن آمده است
"{window.document.referrer}"

# ابعاد واقعی محتوای صفحه (بدون اسکرول‌بار)
"{window.document.documentElement.clientWidth}"
"{window.document.documentElement.clientHeight}"
```

### 📚 تاریخچه (History)
```python
# تعداد صفحاتی که کاربر در این تب باز کرده است
"{window.history.length}"
```

---

### 💡 مثال‌های کاربردی

**۱. نمایش وضعیت اسکرول کاربر:**
```html
<button click='["setText", "#status", "شما {window.scrollY} پیکسل اسکرول کرده‌اید"]'>
  موقعیت من کجاست؟
</button>
```

**۲. تشخیص موبایل یا دسکتاپ (بر اساس عرض):**
```html
<button click='[
  ["if", "{window.innerWidth < 768}", [
    ["setText", "#device", "شما از موبایل استفاده می‌کنید"]
  ], [
    ["setText", "#device", "شما از دسکتاپ استفاده می‌کنید"]
  ]]
]'>
  تشخیص دستگاه
</button>
```



**۴. هشدار قبل از ترک صفحه (ترکیب با `beforeunload`):**
```html
<body loadDom='[
  ["addAttr", "window", "onbeforeunload", "return confirm(\"آیا مطمئن هستید؟\")"]
]'>
```


## 🎯 اسکوپینگ هوشمند (Scoping Selector)

در پروژه‌های بزرگ، نوشتن سلکتورهای طولانی و تکراری (مثل `#sidebar .user-list .item`) خسته‌کننده و مستعد خطاست. QuickEvent با معرفی `{scopingSelector}` این مشکل را کاملاً حل کرده است.

این ویژگی به شما اجازه می‌دهد یک کانتینر (والد) را با اتریبیوت `data-scoping` علامت‌گذاری کنید. سپس با استفاده از `{scopingSelector}` در هر جای داخل آن کانتینر، به صورت خودکار به آن والد اشاره کنید.

### 📝 سینتکس و نحوه استفاده

۱. والد (Container) را تعریف کنید:
```html
<div data-scoping="user-section">
  <p class="name">Ali</p>
  <button click='["setText", "{scopingSelector} .name", "Reza"]'>
    Change Name
  </button>
</div>
```

۲. در دکمه‌ی بالا، وقتی کلیک شود، عبارت `{scopingSelector}` توسط QuickEvent به `[data-scoping="user-section"]` تبدیل می‌شود. 
در نتیجه، سلکتور نهایی برای کامند `setText` به این شکل خواهد بود:
```css
[data-scoping="user-section"] .name
```

### ✨ چرا این ویژگی عالی است؟

۱. **عدم تداخل (No Conflict):** اگر چند باکس با کلاس یکسان (مثلاً `.name`) در صفحه داشته باشید، QuickEvent فقط المان داخل باکس خودش را تغییر می‌دهد و بقیه دست‌نخورده می‌مانند.
۲. **کدهای کوتاه‌تر:** نیازی به نوشتن سلکتورهای تو در توی پیچیده نیست.
۳. **قابلیت استفاده مجدد (Reusable Components):** می‌توانید یک کامپوننت HTML را بنویسید و ۱۰ بار در صفحه تکرار کنید. دکمه‌های داخل هر کامپوننت، فقط روی محتوای خودشان اثر می‌گذارند.

### 🔄 اسکوپینگ تو در تو (Nested Scoping)
اگر داخل یک `data-scoping`، یک `data-scoping` دیگر وجود داشته باشد، `{scopingSelector}` همیشه **نزدیک‌ترین والد** را پیدا می‌کند.

```html
<div data-scoping="outer">
  <button click='["log", "I am in outer"]'>Outer Button</button>
  
  <div data-scoping="inner">
    <button click='["setText", "{scopingSelector} .msg", "Hello from Inner!"]'>
      Inner Button
    </button>
  </div>
</div>
```
در کد بالا، دکمه‌ی Inner به `[data-scoping="inner"]` اشاره می‌کند، نه `outer`.

### 🛠️ استفاده در کامندهای مختلف
این ویژگی یک متغیر ارزیابی‌شده (مثل `{window.innerWidth}`) است، بنابراین در **تمام کامندها** (چه Effect، چه Source و چه Flow) کار می‌کند:

**در `if`:**
```html
<button click='[
  ["if", "{ window.innerWidth > 768 }", [
    ["setText", "{scopingSelector} .layout", "Desktop Mode"]
  ]]
]'>Check Layout</button>
```

**در `getText` (خواندن مقدار):**
```html
<button click='[
  ["getText", "{scopingSelector} .username", "name"],
  ["log", "User: {name}"]
]'>Read Username</button>
```

### ⚠️ اگر اسکوپ پیدا نشود چه می‌شود؟
اگر از `{scopingSelector}` در المانی استفاده کنید که هیچ والدی با اتریبیوت `data-scoping` ندارد، این متغیر مقدار `null` (یا رشته خالی) برمی‌گرداند. 
برای جلوگیری از خطاهای ناخواسته، QuickEvent یک هشدار (Warning) در کنسول مرورگر ثبت می‌کند تا توسعه‌دهنده متوجه شود که اسکوپ را فراموش کرده است.


### 📌 نکته :`{scopingSelector}` در پس‌زمینه از `element. closest ('[data-scoping]') ` استفاده می‌کند. این یعنی حتی اگر دکمه در عمق ۱۰ سطحی داخل باکس باشد، به درستی والد اصلی را پیدا می‌کند.

---


## 🗄️ مدیریت حافظه محلی (LocalStorage)

مرورگرها فضایی به نام `localStorage` در اختیار شما قرار می‌دهند که می‌توانید داده‌ها را به صورت دائمی (حتی بعد از بستن مرورگر) در آن ذخیره کنید. برخلاف کوکی‌ها، حجم این فضا بسیار بیشتر است (حدود 5 مگابایت) و داده‌ها در هر درخواست به سرور ارسال نمی‌شوند. اما این فضا **فقط رشته (String)** را پشتیبانی می‌کند. کوییک ایونت این محدودیت را حل کرده تا بتوانید آرایه‌ها و آبجکت‌ها (JSON) را نیز مستقیماً در آن ذخیره کنید.

### 📝 ذخیره داده (setLocalStorage)

```python
["setLocalStorage", "key", "value"]
```

➕ **ایندکس 1:** نام کلید (key).
➕ **ایندکس 2:** مقداری که می‌خواهید ذخیره شود. می‌تواند یک رشته، عدد، بولین، آرایه یا آبجکت باشد.

🧾 **مثال:**
```python
["setLocalStorage", "theme", "dark"]
["setLocalStorage", "user", {"name": "Alex", "age": 43}]
["setLocalStorage", "tags", ["t1", "t2"]]
```

### 📝 خواندن داده (getLocalStorage)

```python
["getLocalStorage", "key"]
["getLocalStorage", "key", "alias"]
```

➕ **ایندکس 1:** نام کلید (key).
➕ **ایندکس 2:** (اختیاری) نام متغیری که مقدار خوانده‌شده در آن ذخیره می‌شود.

🧾 **مثال:**
```python
["getLocalStorage", "user", "u"],
["setText", "#out", "Name: { u.name }, Age: { u.age }"]
```

💡 **نکته:** اگر داده‌ای که قبلاً در `localStorage` ذخیره شده، یک JSON معتبر نباشد (مثلاً با جاوااسکریپت خام ذخیره شده باشد)، `getLocalStorage` آن را به عنوان یک رشته خام برمی‌گرداند.

### 📝 حذف داده (removeLocalStorage)

```python
["removeLocalStorage", "key"]
["removeLocalStorage"]
```

➕ **ایندکس 1:** (اختیاری) نام کلید. اگر داده نشود، تمام `localStorage` پاک می‌شود.

🧾 **مثال:**
```python
["removeLocalStorage", "theme"]  # حذف یک کلید
["removeLocalStorage"]           # حذف همه
```

⚠️ **نکته امنیتی:** در حالت مرور خصوصی (Incognito) برخی مرورگرها ممکن است اجازه دسترسی به `localStorage` را ندهند. کوییک ایونت این خطا را مدیریت می‌کند، اما در صورت شکست، پیامی در کنسول ثبت می‌شود.


---




## حالت توسعه، لاگ و خطاها

QuickEvent یک حالت توسعه دارد که خطاهای خاموش را به خروجی ساخت‌یافته در کنسول تبدیل می‌کند. در حالت پروداکشن ساکت می‌ماند تا کنسول صفحه شلوغ نشود.

### فعال‌کردن حالت توسعه

QuickEvent هنگام راه‌اندازی یک‌بار از بک‌اند می‌پرسد:

```http
GET /nexelpy/quickevent/debug-mode
```

این اندپوینت می‌تواند `{ "dev_mode": true, "log_level": "debug" }` برگرداند. اگر در دسترس نباشد، QuickEvent به `window.QE_DEV_MODE` و سپس به کوکی `dev_mode=True` برمی‌گردد. سطوح لاگ عبارتند از `debug`، `info`، `warn` و `error` (پیش‌فرض `info`).

### در حالت توسعه چه می‌بینید

هر اجرای ایونت یک `console.group` جمع‌شده با عنوان `[QE] <event> on <element> (<ms>)` باز می‌کند. درون آن:

- یک `console.table` با یک ردیف برای هر کامند: ایندکس، نوع، نام، آرگومان‌ها، مدت‌زمان و خطا.
- پاسخ Ajax در صورت وجود.
- تشخیص‌ها و warningهای خود QuickEvent در صورت ثبت.

```
[QE] click on <button#save> (12.4ms)
  index | type      | name      | duration | error
  0     | command   | addProps  | 0.2      |
  1     | command   | ajax      | 11.8     |
```

### کدهای خطا

خطاها به آبجکت‌های `QEError` با کد، فاز، پیام، راهنما، کامند، المان، اتریبیوت و ایونت نرمال‌سازی می‌شوند:

| کد | فاز | معنی |
|---|---|---|
| `E001` | dispatch | نام کامند ناشناخته (همراه با پیشنهاد اصلاح). |
| `E002` | parse | JSON نامعتبر در اتریبیوت ایونت. |
| `E003`–`E005` | parse | عبارت نامعتبر، توکن غیرمنتظره، پایان غیرمنتظره. |
| `E010` | validate | نوع یا تعداد آرگومان نامناسب برای یک کامند. |
| `E011`–`E012` | resolve | کامند غیرمنبع که به‌عنوان آرگومان تودرتو آمده؛ منبعی که مقداری تولید نکرد. |
| `E020`–`E022` | flow | `elif`/`else` بدون `if`، یا `if` تودرتو. |
| `E030`–`E031` | security | عبارت ناامن؛ قابلیت (capability) موجود نیست. |
| `E040` | network | شکست درخواست. |
| `E050` | execute | کامند هنگام اجرا خطا داد. |

### Reporter و Sinkها

`QE.init({ sinks, dedupWindow })` امکان افزودن sinkهای سفارشی را می‌دهد. دو sink به‌صورت داخلی وجود دارد: `consoleSink` (خروجی کنسول در حالت توسعه) و `memorySink` (افزودن به `window.__QE_ERRORS__`). خطاهای تکراری در بازهٔ dedup حذف می‌شوند.

```javascript
import QE, { memorySink } from "./quickevent.min.js";
QE.init({ sinks: [memorySink], dedupWindow: 1000 });
```

## امنیت و قابلیت‌ها (Capabilities)

- کامندها قابلیت‌هایی مانند `dom.write`، `dom.read`، `network.fetch`، `clipboard.read`، `clipboard.write`، `storage.read`، `storage.write`، `browser.cookie`، `nav.redirect`، `nav.reload`، `dom.focus`، `dom.scroll`، `dom.animate`، `dom.dialog` و `dom.modal` را اعلام می‌کنند.
- زبان Expression در محیط ایزوله (sandbox) اجرا می‌شود: فقط شناسه‌ها، عملگرها و توابع داخلی موجود در لیست سفید مجازند. `window` و `event` شناسه‌های ویژهٔ فقط‌خواندنی هستند؛ `scopingSelector` نزدیک‌ترین والد `[data-scoping]` را پیدا می‌کند یا warning می‌دهد و `null` برمی‌گرداند.
- نام متغیرها در برابر الگوی `[A-Za-z_][A-Za-z0-9_]*` و یک لیست ممنوعه (`__proto__`، `constructor`، `prototype`) اعتبارسنجی می‌شوند. نام‌های رزرو‌شده (`response`، `status_code`، `status_message`، `content_type`، `index`، `tick`) در ماژول امنیت تعریف شده‌اند ولی فقط هلپر داخلی `setVar` آن‌ها را اعمال می‌کند؛ کامندهای `var`/`list`/`dict` فعلاً آن‌ها را می‌پذیرند، پس از shadow کردنشان پرهیز کنید.
- `configureSecurity({ maxCallDepth, allowedModuleOrigins })` محدودیت بازگشتی `callFunc` (پیش‌فرض 32) و originهای ماژول مجاز برای `runFunc` (در صورت فعال‌شدن مجدد) را تنظیم می‌کند.
- نوشتن اتریبیوت محافظت‌شده است: نام‌های `on*` و `srcdoc` مسدود می‌شوند و طرح‌های URL ناامن برای `href`، `src`، `action` و مشابه آن رد می‌شوند.
- `setHtml`/`appendHtml`/`prependHtml` از لیست سفید DOMPurify که در بخش HTML توضیح داده شد عبور می‌کنند. نسخه‌های `...Trust` آن را دور می‌زنند و باید فقط محتوای رندر‌شده در سرور را دریافت کنند.

##  🆕 قابلیت‌های جدید و تغییرات مهم (نسخه‌های اخیر)

این بخش شامل قابلیت‌هایی است که در نسخه‌های اخیر به QuickEvent اضافه شده‌اند و در بخش‌های قبلی مستندات ذکر نشده‌اند.

### ۱. دسترسی مستقیم به Window (`{window.property}`)
بدون نیاز به کامند Get، به تمام ویژگی‌های استاندارد شیء `window` دسترسی دارید.
```python
"{window.innerWidth}"
"{window.scrollY}"
"{window.location.href}"
"{window.navigator.userAgent}"
```

### ۲. اسکوپینگ هوشمند (`{scopingSelector}`)
با علامت‌گذاری والدین با `data-scoping`، از سلکتورهای تکراری و طولانی جلوگیری کنید.
```html
<div data-scoping="box-1">
  <p class="name">Ali</p>
  <button click='["setText", "{scopingSelector} .name", "Reza"]'>Change</button>
</div>
```

### ۳. دسترسی مستقیم به عناصر (`getElement`)
یک یا چند المان DOM را در یک متغیر ذخیره کنید و به پراپرتی‌های استاندارد آن (مثل `id`، `className`، `dataset` و...) دسترسی داشته باشید.
```python
["getElement", "#user-profile", "USER"],
["setText", "#out", "User: { USER.innerText }"]
```

### ۴. کامند `setAttr` (جایگزینی کامل اتریبیوت)
`setAttr` یک اتریبیوت را اضافه یا جایگزین می‌کند. در پیاده‌سازی فعلی دقیقاً مانند `addAttr` است و هر دو `setAttribute` را صدا می‌زنند.
```python
["setAttr", "this", "href", "{ new_url }"]
```

### ۵. کامند `setProps` (جایگزینی کامل پراپ‌ها)
پراپ‌هایی که فهرست می‌کنید را حذف و دوباره اضافه می‌کند. اتریبیوت‌های بولی نامرتبط را حذف نمی‌کند، پس برای نام‌های فهرست‌شده فعلاً مانند `addProps` عمل می‌کند.
```python
["setProps", "#my-btn", "disabled"]
```

### ۶. کامند `blur` (برداشتن فوکوس)
فوکوس را از یک المان (مثل اینپوت) برمی‌دارد. برای جلوگیری از حلقه‌ی `focusin` و `showModal` بسیار کاربردی است.
```python
["blur", "this"]
```

### ۷. کامند `debounce`
اجرای کامندهای بعدی را تا زمان توقف کاربر (مثلاً توقف تایپ) به تعویق می‌اندازد.
```python
keyup=[
  ["debounce", 1000],
  ["ajax", "/search", "GET", {"q": "{query}"}]
]
```

### ۸. کامندهای JSON (`setJson` و `getJson`)
داده‌های ساختاریافته (آبجکت) را بدون دردسرِ کوتیشن و آکولاد، روی المان‌ها ذخیره و بازیابی کنید.
```python
["setJson", "#node-1", "info", {"id": 1, "title": "Node"}]
["getJson", "#node-1", "info", "data"],
["setText", "#out", "{ data.title }"]
```

### ۹. قابلیت جدید `for` (پشتیبانی از Expression)
بدنه‌ی حلقه می‌تواند علاوه بر کامند، شامل رشته‌های Expression هم باشد.
```python
["for", "link", "{ ALL_LINKS }", [
  "{ link.href += '/fa' }",
  ["setText", "#status", "Changed { link.tagName }"]
]]
```

### ۱۰. پارامتر جدید `scrollTo` (اسکرول درون کانتینر)
می‌توانید به جای اسکرول کل صفحه، درون یک `div` با `overflow` اسکرول کنید.
```python
["scrollTo", "#target-item", "#my-scrollable-div"]
```

### ۱۱. پارامتر اختیاری `copyClipboard`
اگر مقدار دوم را پاس ندهید، متن از خود المان خوانده می‌شود. اگر پاس بدهید، همان مقدار کپی می‌شود.
```python
["copyClipboard", "#my-code"]          # کپی از المان
["copyClipboard", "this", "Hello!"]    # کپی متن ثابت
```

### ۱۲. بهبودهای `showDialog` و `showModal`
`showModal` با `showModal()` در بالاترین لایه مرورگر (Top Layer) رندر می‌شود و از `transform`/`overflow` والدین تأثیر نمی‌گیرد. `showDialog` همچنان یک popover غیر modal روی `show()` است: وارد Top Layer نمی‌شود و backdrop ندارد. اما از anchorهای `body` و anchorهای المانی که با صفحه اسکرول می‌شوند، anchorهای `viewport` که ثابت می‌مانند، مخفی‌شدن خودکار با کلیک بیرون، و گروه‌های `chain` پشتیبانی می‌کند. برای جزئیات به بخش Dialog مراجعه کنید.
```python
["showDialog", ["#my-popover", "start-top", 0, 5, true], ["this", "center-bottom"], 0, 300]
```
```

---

