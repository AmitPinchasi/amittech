---
course: true
book: amittech-gpu-programming.pdf
---

# קורס תכנות GPU ו-CUDA

מעבד רגיל בנוי לסיים thread בודד הכי מהר שאפשר; כרטיס מסך בנוי להריץ עשרות אלפי threads במקביל בתפוקה מקסימלית. הקורס הזה מלמד איך חומרת ה-GPU עובדת באמת, איך כותבים קוד CUDA C++ יעיל, ואיך מנתחים ומייעלים kernels מול החומרה - מהסיליקון וה-SM, דרך PTX ו-SASS ומחסנית הדרייבר, ועד מודל ה-Roofline, פרופיילינג ואופטימיזציה של כפל מטריצות.

כל מושג בחומרה מתורגם כאן לקוד שרץ ונמדד בפועל, כך שבסוף תוכלו לקחת kernel נאיבי, לאתר את צוואר הבקבוק האמיתי שלו ולשפר את הביצועים שלו בצורה מדידה.

## דרישות קדם וסביבת תרגול

הקורס מתבסס על החומר של [ליבת המחשב](../ליבת-המחשב/): שפת C, מצביעים, ניהול זיכרון ידני, בסיס באסמבלי ואיך מעבד וזיכרון עובדים יחד. ידע בסיסי בפייתון (כמו ב-[תכנות בסיסי](../תכנות-בסיסי/)) יעזור בכלי האוטומציה והמדידה.

כדי להריץ את הקוד צריך גישה ל-GPU של NVIDIA, ובפרק 0 נראה איך להגדיר כל אחת מהאפשרויות:
- כרטיס NVIDIA מקומי (דור Maxwell ומעלה יעבוד, ו-Turing/Ampere ומעלה עדיפים בשביל Tensor Cores).
- שירות Google Colab, שנותן גישה חינמית לכרטיס T4 עם CUDA מותקן מראש.
- השכרת GPU בענן לפי שעה דרך Modal, Lambda או מכונות GPU ב-AWS ו-GCP.

## מבנה הקורס

### פרק 0 - הקדמה לעולם ה-GPU
למה צריך GPU, ההבדל בין latency ל-throughput, מודל ה-SIMT, הקמת סביבת עבודה, כתיבת ה-kernel הראשון (חיבור וקטורים) ומפת שרשרת התוכנה מהקוד עד לחומרה.

### פרק 1 - ארכיטקטורת חומרת ה-GPU
היררכיית החומרה (GPC, TPC ו-SM), מבנה ה-Streaming Multiprocessor, יחידות הביצוע (CUDA cores, SFU, LSU), תזמון warps ב-Warp Scheduler, עבודה עם Tensor Cores והיררכיית הזיכרון מ-register file ועד HBM.

### פרק 2 - מודל התכנות של CUDA
תרגום החומרה לקוד: threads ו-warps במודל ה-SIMT, היררכיית blocks ו-grids, אינדוקס ו-launch configuration, סנכרון ו-cooperative groups, ומשמעות ה-compute capability בין דורות ארכיטקטורה.

### פרק 3 - היררכיית הזיכרון וניהולו
סוגי הזיכרון ב-GPU (registers, shared, global, local, constant, texture), ניהול זיכרון מה-CPU (`cudaMalloc`, pinned memory, unified memory ו-streams), ושימוש ב-shared memory לטכניקת tiling.

### פרק 4 - PTX, SASS והקומפיילר
מה קורה לקוד אחרי שלוחצים compile: שפת הביניים PTX והידור JIT, אסמבלי החומרה SASS ואיך קוראים אותו, `nvcc` ופורמט `fatbin`, הידור בזמן ריצה עם `nvrtc`, וכלים לפירוק בינאריים.

### פרק 5 - מחסנית התוכנה במארח
הצד שרץ על ה-CPU: ההבדל בין Driver API ל-Runtime API, מושג ה-context, הדרייבר (`nvidia.ko` ו-`libcuda`), ה-runtime (`libcudart`), ניטור עם NVML ו-`nvidia-smi`, ושימוש ב-CUDA Graphs להורדת overhead בהרצת הרבה kernels קטנים.

### פרק 6 - ספריות ביצועים
מתי לא כותבים מאפס ואיך הספריות המרכזיות בנויות: `cuBLAS` לאלגברה לינארית ו-GEMM, `cuDNN` לרשתות עמוקות, `CUTLASS` בתבניות C++, ו-CuTe וה-CuTe DSL לעבודה עם layouts ו-tiles.

### פרק 7 - תיאוריית הביצועים
איך יודעים כמה מהר kernel בכלל יכול לרוץ: מודל ה-Roofline, ההבדל בין compute-bound ל-memory-bound, arithmetic intensity, רוחבי פס, overhead, latency hiding וחוק Little.

### פרק 8 - מדדי ביצועים ואופטימיזציה
שיפור קוד עם מדידות לפני ואחרי: occupancy ומצבי warp, ניצול יחידות הביצוע (SM utilization, pipe utilization, issue efficiency), בעיות warp divergence ו-scoreboard stalls, טכניקת memory coalescing, הימנעות מ-bank conflicts וניהול register pressure.

### פרק 9 - פרופיילינג ופרויקטים
עבודה עם CUPTI, Nsight Systems ו-Nsight Compute, מתודולוגיה מסודרת לאופטימיזציה, ושני פרויקטים גדולים: ייעול כפל מטריצות (GEMM) מ-kernel נאיבי ועד Tensor Cores, ומימוש מהיר של reduction, scan ו-softmax.
