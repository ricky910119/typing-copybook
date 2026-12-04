/* 程式碼練習。code 是一行一個字串；行首縮排在練習時會自動帶入，不必自己打。 */
window.CONTENT = window.CONTENT || {};
CONTENT.code = [
{ id: "c01", title: "符號暖身", en: "Symbols", items: [
  { lang: "符號", name: "括號", desc: "寫程式最常用的四種括號：小括號 ( )、中括號 [ ]、大括號 { }、角括號 < >。注意 Shift 的搭配。", code: [
    "() [] {} <> () [] {} <>",
    "(a) [b] {c} <d> (a, b) [0] {x: 1}",
    "fn(x) arr[i] list[0][1] call(a, b, c)",
    "if (ok) { run(); } else { stop(); }"]},
  { lang: "符號", name: "運算子", desc: "算術、指定、比較與邏輯運算子。", code: [
    "a = b + c - d * e / f % g",
    "x += 1; y -= 2; z *= 3; w /= 4;",
    "a == b; a != b; a <= b; a >= b;",
    "a && b || !c ? x : y",
    "i++ j-- => -> :: ** // << >>"]},
  { lang: "符號", name: "引號與標點", desc: "單引號、雙引號、冒號、分號，以及各種語言的註解寫法。", code: [
    "'a' \"b\" 'text' \"more text\" `template`",
    "key: value, name = 'Amy'; path/to/file.txt",
    "# comment // comment /* note */",
    "user@example.com 100% $9.99 #tag a|b a&b ~x ^y"]},
  { lang: "符號", name: "命名風格", desc: "snake_case、camelCase、PascalCase 與全大寫常數：底線與大小寫切換的練習。", code: [
    "user_name total_count max_value is_valid",
    "userName totalCount maxValue isValid",
    "UserName HttpClient DataFrame MAX_SIZE API_KEY",
    "get_user_by_id getUserById GetUserById"]}
]},
{ id: "c02", title: "Python", en: "Python", items: [
  { lang: "Python", name: "函式與迴圈", desc: "定義一個判斷偶數的函式，再用 for 迴圈印出 1 到 10 之間的偶數。", code: [
    "def is_even(n):",
    "    return n % 2 == 0",
    "",
    "for i in range(1, 11):",
    "    if is_even(i):",
    "        print(i, \"is even\")"]},
  { lang: "Python", name: "字典與串列生成式", desc: "從成績字典中找出及格的人，並計算平均分數。", code: [
    "scores = {\"amy\": 92, \"ben\": 78, \"cat\": 85}",
    "passed = [name for name, s in scores.items() if s >= 80]",
    "average = sum(scores.values()) / len(scores)",
    "print(f\"passed: {passed}, average: {average:.1f}\")"]},
  { lang: "Python", name: "類別", desc: "一個簡單的計數器類別：__init__ 設定初始值，add 方法累加。", code: [
    "class Counter:",
    "    def __init__(self, start=0):",
    "        self.value = start",
    "",
    "    def add(self, step=1):",
    "        self.value += step",
    "        return self.value"]},
  { lang: "Python", name: "讀檔與例外處理", desc: "用 with 開啟檔案；找不到檔案時改用空串列，程式不會中斷。", code: [
    "try:",
    "    with open(\"notes.txt\", encoding=\"utf-8\") as f:",
    "        lines = [line.strip() for line in f]",
    "except FileNotFoundError:",
    "    lines = []",
    "print(len(lines), \"lines loaded\")"]},
  { lang: "Python", name: "排序與 lambda", desc: "先依長度、再依字母排序字串，並找出最長的一個。", code: [
    "words = [\"banana\", \"kiwi\", \"apple\", \"fig\"]",
    "words.sort(key=lambda w: (len(w), w))",
    "longest = max(words, key=len)",
    "print(words[0], longest.upper())"]}
]},
{ id: "c03", title: "JavaScript", en: "JavaScript", items: [
  { lang: "JavaScript", name: "陣列方法", desc: "用 filter、map、reduce 串接：篩選出 50 元以上的價格，加上 5% 稅後加總。", code: [
    "const prices = [120, 80, 45, 300];",
    "const total = prices",
    "  .filter((p) => p >= 50)",
    "  .map((p) => p * 1.05)",
    "  .reduce((sum, p) => sum + p, 0);",
    "console.log(`Total: ${total.toFixed(2)}`);"]},
  { lang: "JavaScript", name: "解構與展開", desc: "從物件取出需要的欄位，並用展開運算子複製出新物件。", code: [
    "const user = { id: 7, name: \"Amy\", tags: [\"admin\"] };",
    "const { name, tags: [role] } = user;",
    "const copy = { ...user, active: true };",
    "console.log(name, role, copy.active);"]},
  { lang: "JavaScript", name: "async / await", desc: "非同步取得使用者資料；請求失敗時記錄錯誤並回傳 null。", code: [
    "async function loadUser(id) {",
    "  try {",
    "    const res = await fetch(`/api/users/${id}`);",
    "    if (!res.ok) throw new Error(res.status);",
    "    return await res.json();",
    "  } catch (err) {",
    "    console.error(\"Request failed:\", err);",
    "    return null;",
    "  }",
    "}"]},
  { lang: "JavaScript", name: "事件監聽", desc: "按下儲存按鈕後停用按鈕並更換文字，避免重複送出。", code: [
    "const button = document.querySelector(\"#save\");",
    "button.addEventListener(\"click\", (event) => {",
    "  event.preventDefault();",
    "  button.disabled = true;",
    "  button.textContent = \"Saving...\";",
    "});"]},
  { lang: "JavaScript", name: "類別與私有欄位", desc: "計時器類別：# 開頭的是私有欄位，get 定義唯讀屬性。", code: [
    "class Timer {",
    "  #start = Date.now();",
    "  get seconds() {",
    "    return Math.round((Date.now() - this.#start) / 1000);",
    "  }",
    "  reset() {",
    "    this.#start = Date.now();",
    "  }",
    "}"]}
]},
{ id: "c04", title: "TypeScript", en: "TypeScript", items: [
  { lang: "TypeScript", name: "介面與函式型別", desc: "用 interface 描述資料形狀；問號代表可有可無的欄位。", code: [
    "interface Task {",
    "  id: number;",
    "  title: string;",
    "  done?: boolean;",
    "}",
    "",
    "function pending(tasks: Task[]): Task[] {",
    "  return tasks.filter((t) => !t.done);",
    "}"]},
  { lang: "TypeScript", name: "泛型與聯合型別", desc: "Result 型別表示「成功帶值」或「失敗帶錯誤訊息」；unwrap 在失敗時回傳預設值。", code: [
    "type Result<T> = { ok: true; value: T } | { ok: false; error: string };",
    "",
    "function unwrap<T>(r: Result<T>, fallback: T): T {",
    "  return r.ok ? r.value : fallback;",
    "}"]},
  { lang: "TypeScript", name: "字面值型別與 Record", desc: "把等級限定為三個字串之一，並用 Record 建立對照表。", code: [
    "type Level = \"low\" | \"medium\" | \"high\";",
    "const colors: Record<Level, string> = {",
    "  low: \"#2e7d32\",",
    "  medium: \"#f9a825\",",
    "  high: \"#c62828\",",
    "};"]}
]},
{ id: "c05", title: "SQL", en: "SQL", items: [
  { lang: "SQL", name: "查詢與篩選", desc: "查出住在台北且已成年的顧客，依姓名排序，取前 20 筆。", code: [
    "SELECT name, email",
    "FROM customers",
    "WHERE city = 'Taipei' AND age >= 18",
    "ORDER BY name ASC",
    "LIMIT 20;"]},
  { lang: "SQL", name: "JOIN 與 GROUP BY", desc: "統計每位顧客的訂單數與消費總額，只留下總額超過 1000 的顧客。", code: [
    "SELECT c.name, COUNT(o.id) AS orders, SUM(o.total) AS revenue",
    "FROM customers AS c",
    "LEFT JOIN orders AS o ON o.customer_id = c.id",
    "GROUP BY c.name",
    "HAVING SUM(o.total) > 1000;"]},
  { lang: "SQL", name: "建立資料表", desc: "建立產品資料表，設定主鍵、不可為空與預設值。", code: [
    "CREATE TABLE products (",
    "  id INTEGER PRIMARY KEY,",
    "  name VARCHAR(80) NOT NULL,",
    "  price DECIMAL(10, 2) DEFAULT 0,",
    "  created_at TIMESTAMP",
    ");"]},
  { lang: "SQL", name: "新增、更新、刪除", desc: "三種修改資料的指令：INSERT 新增、UPDATE 更新、DELETE 刪除。", code: [
    "INSERT INTO products (name, price) VALUES ('Notebook', 45.00);",
    "UPDATE products SET price = price * 0.9 WHERE price > 100;",
    "DELETE FROM products WHERE created_at < '2024-01-01';"]}
]},
{ id: "c06", title: "HTML 與 CSS", en: "HTML and CSS", items: [
  { lang: "HTML", name: "表單", desc: "登入表單：label 的 for 要對應 input 的 id。", code: [
    "<form id=\"login\" method=\"post\">",
    "  <label for=\"email\">Email</label>",
    "  <input type=\"email\" id=\"email\" name=\"email\" required>",
    "  <button type=\"submit\">Sign in</button>",
    "</form>"]},
  { lang: "CSS", name: "卡片樣式", desc: "用 flex 排版的卡片，滑鼠移上去時微微上浮。", code: [
    ".card {",
    "  display: flex;",
    "  gap: 16px;",
    "  padding: 12px 20px;",
    "  border-radius: 8px;",
    "  background: #f5f7fa;",
    "}",
    ".card:hover { transform: translateY(-2px); }"]},
  { lang: "HTML", name: "網頁骨架", desc: "一份最基本的 HTML 文件結構。", code: [
    "<!DOCTYPE html>",
    "<html lang=\"en\">",
    "<head>",
    "  <meta charset=\"utf-8\">",
    "  <title>My Page</title>",
    "</head>",
    "<body>",
    "  <h1 class=\"title\">Hello, world!</h1>",
    "</body>",
    "</html>"]}
]},
{ id: "c07", title: "指令列與 Git", en: "Command line and Git", items: [
  { lang: "Git", name: "日常提交流程", desc: "查看狀態、加入變更、提交、推送，最後拉取遠端更新。", code: [
    "git status",
    "git add .",
    "git commit -m \"Fix typo in README\"",
    "git push origin main",
    "git pull --rebase"]},
  { lang: "Git", name: "分支與歷史", desc: "建立新分支、看最近五筆紀錄、比較差異、合併與暫存變更。", code: [
    "git checkout -b feature/login",
    "git log --oneline -5",
    "git diff HEAD~1",
    "git merge main",
    "git stash && git stash pop"]},
  { lang: "Shell", name: "終端機常用指令", desc: "切換目錄、建立資料夾、安裝套件、搜尋文字與輸出重新導向。", code: [
    "cd ~/projects/demo && ls -la",
    "mkdir -p src/utils",
    "pip install requests",
    "npm install --save-dev typescript",
    "grep -rn \"TODO\" src/ | head -20",
    "python3 main.py --verbose > output.log 2>&1"]}
]},
{ id: "c08", title: "C、Java、Go", en: "C, Java and Go", items: [
  { lang: "C", name: "迴圈加總", desc: "用 for 迴圈計算 1 加到 10，並用 printf 印出結果。", code: [
    "#include <stdio.h>",
    "",
    "int main(void) {",
    "    int sum = 0;",
    "    for (int i = 1; i <= 10; i++) {",
    "        sum += i;",
    "    }",
    "    printf(\"sum = %d\\n\", sum);",
    "    return 0;",
    "}"]},
  { lang: "Java", name: "陣列與 for-each", desc: "走訪字串陣列，逐一印出問候語。", code: [
    "public class Main {",
    "    public static void main(String[] args) {",
    "        String[] names = {\"Amy\", \"Ben\", \"Cat\"};",
    "        for (String name : names) {",
    "            System.out.println(\"Hello, \" + name + \"!\");",
    "        }",
    "    }",
    "}"]},
  { lang: "Go", name: "切片與 range", desc: "用 range 走訪切片並加總；:= 是宣告並指定的簡寫。", code: [
    "package main",
    "",
    "import \"fmt\"",
    "",
    "func main() {",
    "    nums := []int{3, 1, 4, 1, 5}",
    "    total := 0",
    "    for _, n := range nums {",
    "        total += n",
    "    }",
    "    fmt.Println(\"total:\", total)",
    "}"]}
]}
];
