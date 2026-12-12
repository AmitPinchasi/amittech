window.ZONE_0 = {
  id: 0,
  name: "אתחול ראשון",
  subtitle: "whoami, uname, echo, man",
  color: "#00ff41",
  boss: "מערכת הרפאים",
  encounters: [
    {
      id: 0,
      name: "מי אני?",
      isBoss: false,
      lectureUrl: "/לינוקס-בסיסי/1 - טרמינל/1.1 - באש בסיסי/1.1 - באש בסיסי - הרצאה/",
      challenges: [
        {
          type: "terminal_oracle",
          prompt: "agent47@unknown:~$",
          command: "whoami",
          context: null,
          options: ["agent47", "root", "daemon", "nobody"],
          correct: 0,
          narrative: "מסוף חשוך מהבהב מולך. זו הפקודה הראשונה שכל סיסאדמין מריץ.",
          explanation: "whoami מדפיסה את שם המשתמש שמריץ את ה-shell כרגע. שם המשתמש מופיע גם בפרומפט, לפני ה-@. זה הצעד הראשון בכל מערכת לא מוכרת.",
          hint: "שם הפקודה הוא שאלה: מי אני? הסתכל על הפרומפט."
        },
        {
          type: "command_forge",
          prompt: "agent47@unknown:~$",
          commandTemplate: "___ -a",
          answers: ["uname"],
          narrative: "גלה את כל פרטי הקרנל והמערכת בפקודה אחת.",
          explanation: "uname -a מדפיסה את כל פרטי המערכת: שם הקרנל, שם המחשב, גרסת הקרנל, ארכיטקטורת המעבד ועוד. הדגל -a הוא קיצור של all.",
          hint: "שם הפקודה מגיע מ-unix name."
        },
        {
          type: "terminal_oracle",
          prompt: "agent47@unknown:~$",
          command: 'echo "System compromised"',
          context: null,
          options: ["System compromised", '"System compromised"', "echo System compromised", "bash: echo: Permission denied"],
          correct: 0,
          narrative: "הדפס הודעה לטרמינל. זו הפקודה הפשוטה ביותר שיש.",
          explanation: "echo מדפיסה את הטקסט שקיבלה. המרכאות הן חלק מהתחביר של ה-shell: הן מקבצות את המילים לארגומנט אחד, ו-bash מסיר אותן לפני ש-echo רצה.",
          hint: "המרכאות לא מגיעות לפלט."
        },
        {
          type: "flag_map",
          pairs: [
            { term: "whoami", definition: "מדפיס את שם המשתמש המחובר" },
            { term: "hostname", definition: "מדפיס את שם המחשב ברשת" },
            { term: "uname -r", definition: "מדפיס את גרסת הקרנל" },
            { term: "uptime", definition: "מציג כמה זמן המערכת פועלת ואת העומס עליה" }
          ],
          narrative: "ארבע הפקודות הראשונות שמריצים על כל שרת לא מוכר.",
          explanation: "whoami נותנת זהות, hostname נותנת שם, uname -r נותנת גרסת קרנל, ו-uptime נותנת זמן פעולה ועומס. ביחד הן נותנות תמונת מצב ראשונית של המערכת.",
          hint: "כל פקודה עונה על שאלה אחת: מי, איפה, איזו גרסה, כמה זמן."
        }
      ]
    },
    {
      id: 1,
      name: "מדריך ההישרדות",
      isBoss: false,
      lectureUrl: "/לינוקס-בסיסי/1 - טרמינל/1.1 - באש בסיסי/1.1 - באש בסיסי - הרצאה/",
      challenges: [
        {
          type: "terminal_oracle",
          prompt: "agent47@unknown:~$",
          command: "man ls",
          context: null,
          options: ["פותחת את דף המדריך של ls", "מריצה את ls במצב מיוחד בשם man", "מתקינה את ls", "מציגה רשימת קבצים"],
          correct: 0,
          narrative: "הפקודה החשובה ביותר בלינוקס היא זו שמלמדת אותך את כל השאר.",
          explanation: "man פותחת את דף המדריך של פקודה: תיאור מלא, כל הדגלים ולפעמים גם דוגמאות. מחפשים בתוך הדף עם / ויוצאים עם q.",
          hint: "man הוא קיצור של manual. יוצאים מהדף עם q."
        },
        {
          type: "command_forge",
          prompt: "agent47@unknown:~$",
          commandTemplate: "man ___ network",
          answers: ["-k"],
          acceptedAlternatives: [["--apropos"]],
          narrative: "חפש מילת מפתח בתיאורים של כל דפי המדריך.",
          explanation: "man -k מחפשת מילת מפתח בתיאורים הקצרים של כל דפי המדריך. כך עונים על השאלה: אילו פקודות קשורות ל-network? הפקודה apropos עושה בדיוק את אותו הדבר.",
          hint: "הדגל מגיע מ-keyword. הוא זהה לפקודה apropos."
        },
        {
          type: "pipe_builder",
          goal: "הצג רק את 5 השורות הראשונות של דף המדריך של ls",
          options: [
            "man ls | head -n 5",
            "head -n 5 | man ls",
            "man ls | tail -n 5",
            "man ls > head"
          ],
          correct: 0,
          narrative: "חבר שתי פקודות כדי לראות רק את תחילת דף המדריך.",
          explanation: "ה-pipe (|) מעביר את הפלט של הפקודה משמאל לקלט של הפקודה מימין. man ls מפיקה טקסט, ו-head -n 5 משאירה רק את 5 השורות הראשונות. סדר הפקודות בצינור קובע: מי שמייצר את הטקסט בא קודם. הפניה עם > רק הייתה כותבת את הדף לקובץ בשם head.",
          hint: "הפלט זורם משמאל לימין. head לוקחת את ההתחלה."
        },
        {
          type: "terminal_oracle",
          prompt: "agent47@unknown:~$",
          command: "ls --help",
          context: null,
          options: ["מדפיסה סיכום קצר של ls וכל הדגלים שלה", "פותחת את דף ה-man של ls", "מדפיסה שגיאה", "פותחת מצב אינטראקטיבי"],
          correct: 0,
          narrative: "כמעט כל פקודת GNU תומכת בדגל שמסכם אותה.",
          explanation: "--help מדפיסה סיכום קצר ישירות לטרמינל וחוזרת לפרומפט. זה מהיר יותר מ-man כשצריך רק לבדוק דגל. man היא המדריך המלא, --help היא השליפה המהירה.",
          hint: "הדגל --help מדפיס ומסיים מיד, בלי לפתוח דף man."
        }
      ]
    },
    {
      id: 2,
      name: "בוס: מערכת הרפאים",
      isBoss: true,
      lectureUrl: "/לינוקס-בסיסי/1 - טרמינל/1.1 - באש בסיסי/1.1 - באש בסיסי - הרצאה/",
      challenges: [
        {
          type: "terminal_oracle",
          prompt: "agent47@unknown:~$",
          command: "ps -x",
          context: null,
          options: ["רשימת התהליכים של המשתמש, כולל כאלה שלא מחוברים לטרמינל", "רשימת קבצים", "גרסת הקרנל", "שגיאה: אין הרשאה"],
          correct: 0,
          narrative: "מערכת הרפאים מסתירה את התהליכים שלה. ps חושפת אותם.",
          explanation: "ps מציגה תהליכים רצים. בלי דגלים היא מציגה רק תהליכים של הטרמינל הנוכחי, ו-x מוסיף גם תהליכים שלך שלא מחוברים לטרמינל. בפלט: PID הוא מספר התהליך, STAT הוא המצב ו-COMMAND היא הפקודה.",
          hint: "ps הוא קיצור של process status."
        },
        {
          type: "script_debug",
          filename: "diagnose.sh",
          script: "#!/bin/bahs\necho 'System Info:'\nuname -a\necho 'Uptime:'\nuptime",
          options: [
            "שגיאת כתיב ב-shebang: /bin/bahs במקום /bin/bash",
            "echo חייבת מרכאות כפולות ולא בודדות",
            "uname -a היא לא פקודה תקינה",
            "אסור לקרוא ל-uptime מתוך סקריפט"
          ],
          correct: 0,
          narrative: "סקריפט האבחון מסרב לרוץ. מצא את הבאג.",
          explanation: "ה-shebang (השורה שמתחילה ב-#!) אומר לקרנל איזה מפרש יריץ את הסקריפט. /bin/bahs לא קיים, ולכן ./diagnose.sh נכשל עם bad interpreter: No such file or directory. את הנתיב הנכון בודקים עם which bash.",
          hint: "קרא את השורה הראשונה אות אחרי אות."
        },
        {
          type: "command_forge",
          prompt: "agent47@unknown:~$",
          commandTemplate: "___",
          answers: ["clear"],
          narrative: "נקה את המסך לפני שהבוס מגיע.",
          explanation: "clear מנקה את מסך הטרמינל ומעלה את הפרומפט לראש המסך. קיצור המקלדת Ctrl+L עושה את אותו הדבר.",
          hint: "פקודה של 5 אותיות. קיצור המקלדת שלה הוא Ctrl+L."
        },
        {
          type: "pipe_builder",
          goal: "הצג רק את שם הקרנל (המילה הראשונה בפלט של uname -a)",
          options: [
            "uname -a | cut -d' ' -f1",
            "uname -a | head -1",
            "cut -d' ' -f1 | uname -a",
            "uname | grep -n 1"
          ],
          correct: 0,
          narrative: "הוכח שאתה יודע לשרשר פקודות.",
          explanation: "cut -d' ' חותכת לפי רווח, ו-f1 לוקח רק את השדה הראשון. הפלט של uname -a מתחיל ב-Linux hostname 5.15..., ולכן השדה הראשון הוא Linux. head -1 לא עוזרת כאן, כי כל הפלט הוא שורה אחת.",
          hint: "cut חותכת עמודות: -d מגדיר את המפריד ו-f בוחר את העמודה."
        }
      ]
    }
  ]
};
