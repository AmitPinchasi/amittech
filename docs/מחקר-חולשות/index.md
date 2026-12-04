---
course: true
book: amittech-vulnerability-research.pdf
---

# קורס מחקר חולשות

איך תוכנה שנכתבה ב-C נשברת בפועל, ואיך באג קטן הופך להרצת קוד? הקורס הזה מלמד מציאת וניצול חולשות בינאריות (binary exploitation) שלב אחרי שלב: מבאגים לוגיים פשוטים, דרך stack buffer overflows, כתיבת shellcode, עקיפת הגנות, ROP וניצול ה-heap, ועד קרנל לינוקס, fuzzing וסקירת קוד למציאת חולשות אמיתיות.

כל החומר מלווה בתרגול מעשי על אתגרים חיים ב-[pwnable.kr](https://pwnable.kr/), [pwn.college](https://pwn.college/), [ROP Emporium](https://ropemporium.com/) ו-[pwnable.tw](https://pwnable.tw/).

הקורס ממשיך ישירות את [ליבת המחשב](../ליבת-המחשב/). יוצאים כאן מנקודת הנחה שאתם כבר שולטים באסמבלי, שפת C, מבנה המחסנית, זיכרון של תהליך, פורמט ELF ועבודה עם GDB. אם החלקים האלה עדיין לא יושבים טוב, שווה לעבור על קורס הליבה קודם.

## עבודה חוקית בלבד

כל הטכניקות בקורס מיועדות למטרות לימוד, מחקר והגנה, ומריצים אותן אך ורק על מערכות שבבעלותכם או בזירות תרגול מאושרות כמו pwnable.kr. תקיפה של מערכת בלי אישור מפורש היא עבירה פלילית. בפרק הראשון נדבר גם על הצד החוקי ועל גילוי אחראי (responsible disclosure).

## תוכן הקורס

### פרק 0 - הקדמה ותשתית
מה זה מחקר חולשות ואיך נראית עבודה בתחום, הקמת סביבת עבודה (`pwntools`, `pwndbg`, `checksec`, Ghidra), רענון זיכרון ומחסנית, מבוא מעשי ל-`pwntools` והיכרות עם pwnable.kr.

### פרק 1 - חולשות פשוטות ובאגים לוגיים
אתגרים שנפתרים עוד לפני שנוגעים בזיכרון: file descriptors וארגומנטים, טעויות בהשוואות, אקראיות צפויה, התנגשויות hash, אוטומציה של אתגרים והזרקת פקודות. תרגול על `fd`, `input2`, `mistake`, `lotto`, `blackjack`, `random`, `collision`, `coin1`, `cmd1`, `cmd2` ו-`cmd3` ב-pwnable.kr.

### פרק 2 - גלישת חוצץ על המחסנית
אנטומיה של stack buffer overflow, השתלטות על `RIP`, מציאת ה-offset עם `cyclic` ו-core dumps, והפניית הריצה לפונקציית יעד (`ret2win`). פותרים את `bof` ומסיימים בפרויקט ניצול שרת פגיע.

### פרק 3 - Shellcode
כתיבת shellcode ידנית ל-32 ו-64 ביט, הזרקה והרצה כשה-NX כבוי, עבודה תחת מגבלות תווים (alphanumeric ו-ASCII בלבד), וטכניקות כמו staging ו-egghunter. מתרגלים על `asm` ו-`ascii_easy`.

### פרק 4 - עקיפת NX ו-ROP בסיסי
כשאי אפשר להריץ קוד על המחסנית: עבודה עם GOT ו-PLT, טכניקת `ret2libc`, בניית שרשראות ROP, הדלפת כתובת `libc` לעקיפת ASLR ושימוש ב-`one_gadget`. הפרויקט בסוף הפרק הוא exploit מלא מול בינארי עם ASLR ו-NX.

### פרק 5 - חולשות מחרוזת פורמט
מה קורה כשהמשתמש שולט במחרוזת הפורמט של `printf`: קריאה שרירותית מהזיכרון, כתיבה עם `%n` ודריסת רשומות ב-GOT. מתרגלים על `passcode`, `leakme` ו-`echo2` לצד מעבדות pwn.college ו-Exploit Education.

### פרק 6 - ROP מתקדם
כשהמקום על המחסנית לא מספיק או שחסרים גאדג'טים: stack pivoting, `ret2csu`, SROP ו-`ret2dlresolve`, כולל פרויקט בניית שרשרת ROP מול בינארי מוקשח.

### פרק 7 - ניצול ה-Heap
פנימיות ה-allocator של `glibc` (chunks, bins, tcache, fastbins), באגים של Use-After-Free, שחרור כפול ו-tcache poisoning, תקיפת `unlink`, משפחת טכניקות House of והתאמות לגרסאות `glibc` חדשות. פותרים את `uaf` ו-`unlink`.

### פרק 8 - הנדסה הפוכה לניצול
בינארים שצריך לפענח לפני שאפשר בכלל לחפש בהם באג: קבצים ארוזים ב-UPX, ארכיטקטורות ARM ו-MIPS, בינארי זעיר, יישור זיכרון ו-SSE, מפרשים ו-VMs מותאמים, אתגרי לוגיקה וקריפטו, ושירותים עם באגי heap. מתרגלים על `leg`, `mipstake`, `tiny_easy`, `memcpy`, `brain fuck`, `simple login`, `otp`, `md5 calculator`, `chatbot`, `crashgen`, `crypto1`, `rsa calculator`, `echo2`, `loveletter`, `dragon` ו-`horcruxes` לצד Crackmes.one ו-pwn.college.

### פרק 9 - ניצול קרנל ואתגרים מתקדמים
כניסה לקרנל לינוקס: ניצול syscall פגיע ו-`ret2usr`, הגנות הקרנל (KASLR, SMEP, SMAP) ואיך עוקפים אותן, ומעבר לאתגרים המתקדמים ב-pwnable.kr (קטגוריות Grotesque ו-Hacker's Secret).

### פרק 10 - מציאת חולשות אמיתיות
מעבר מאתגרים מוכנים למחקר אמיתי: סקירת קוד מקור, fuzzing עם AFL++ ו-libFuzzer בשילוב sanitizers, ניתוח CVE ו-n-day דרך patch diffing, כתיבת exploit לחולשה אמיתית, וגילוי אחראי מול bug bounty. בפרויקט הסיום מוצאים באג מאפס ומנצלים אותו עד shell.
