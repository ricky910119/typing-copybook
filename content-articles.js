/* 文章打字。paras = [[英文段落, 中文翻譯], ...]，vocab = [[單字, 中文], ...] */
window.CONTENT = window.CONTENT || {};
CONTENT.articles = [
{ id: "a01", title: "How to Practice Typing", zh: "如何練習打字", kind: "生活", level: "初級", paras: [
  ["Learning to type well is like learning to play the piano. At first your fingers feel slow and clumsy, and you want to look down at the keys. Do not worry. Everyone starts this way.",
   "學會打字就像學彈鋼琴。一開始手指又慢又笨拙，你會很想低頭看鍵盤。別擔心，每個人都是這樣開始的。"],
  ["Keep your fingers on the home row and let each finger press only its own keys. Focus on accuracy first. When you make a mistake, slow down. Speed will come naturally once your hands remember where the letters are.",
   "把手指放在基準鍵上，讓每根手指只按它負責的鍵。先專注在準確度上。打錯的時候就放慢速度。等雙手記住字母的位置，速度自然會提升。"],
  ["Short, regular practice works better than one long session. Fifteen minutes a day is enough to see real progress in a few weeks. Be patient, keep going, and enjoy watching your numbers improve.",
   "短時間、規律的練習比一次練很久有效。每天十五分鐘，幾週後就能看到明顯的進步。保持耐心、持續練習，享受數字一點一點進步的樂趣。"]],
  vocab: [["clumsy", "笨拙的"], ["home row", "基準鍵（鍵盤中排）"], ["accuracy", "準確度"], ["session", "一段練習時間"], ["patient", "有耐心的"]] },
{ id: "a02", title: "A Morning Routine That Works", zh: "有效的早晨習慣", kind: "生活", level: "初級", paras: [
  ["For years I woke up late and rushed out the door. I skipped breakfast, checked my phone on the bus, and arrived at work already tired. Something had to change, so I decided to build a simple morning routine.",
   "多年來我總是晚起，匆匆忙忙出門。我不吃早餐，在公車上滑手機，到公司時已經很累了。我必須做出改變，所以決定建立一套簡單的早晨習慣。"],
  ["Now I get up thirty minutes earlier. I drink a glass of water, stretch for five minutes, and write down the three most important tasks of the day. I do not touch my phone until I finish breakfast.",
   "現在我提早三十分鐘起床。我喝一杯水、伸展五分鐘，然後寫下當天最重要的三件事。吃完早餐前我不碰手機。"],
  ["The change was small, but the results surprised me. I feel calmer, I forget fewer things, and I even have time to enjoy my coffee. A good day really does start the night before, when I go to bed on time.",
   "改變雖小，結果卻讓我驚訝。我感覺更平靜，比較不會忘東忘西，甚至有時間好好享受咖啡。美好的一天其實從前一晚準時上床就開始了。"]],
  vocab: [["routine", "例行習慣"], ["rush", "匆忙"], ["stretch", "伸展"], ["task", "任務"], ["calm", "平靜的"]] },
{ id: "a03", title: "Night Markets in Taiwan", zh: "台灣的夜市", kind: "生活", level: "初級", paras: [
  ["If you visit Taiwan, you should not miss the night markets. As the sun goes down, the streets fill with bright lights, loud voices, and the smell of fried chicken, grilled corn, and stinky tofu.",
   "如果你來台灣，千萬別錯過夜市。太陽下山後，街道上滿是明亮的燈光、熱鬧的人聲，還有炸雞、烤玉米和臭豆腐的味道。"],
  ["Most stalls sell only one or two dishes, and many families have run the same stall for decades. Prices are low, so people like to share several snacks instead of ordering one big meal. Bubble tea is the perfect drink to go with them.",
   "大多數攤位只賣一兩樣小吃，很多家庭經營同一個攤位已經數十年。價格便宜，所以大家喜歡分著吃好幾樣小吃，而不是點一份大餐。珍珠奶茶則是最搭的飲料。"],
  ["A night market is more than a place to eat. There are games, clothes, phone cases, and sometimes live music. For many people in Taiwan, it is where friends meet after work and where children spend their pocket money.",
   "夜市不只是吃東西的地方。那裡有遊戲、衣服、手機殼，有時還有現場音樂。對許多台灣人來說，夜市是下班後和朋友碰面的地方，也是孩子們花零用錢的地方。"]],
  vocab: [["stall", "攤位"], ["decade", "十年"], ["snack", "小吃；點心"], ["grilled", "燒烤的"], ["pocket money", "零用錢"]] },
{ id: "a04", title: "Rescheduling the Quarterly Meeting", zh: "季度會議改期通知（商業書信）", kind: "多益", level: "中級", paras: [
  ["Dear team, I am writing to let you know that the quarterly sales meeting has been moved from Tuesday to Thursday at 2:00 p.m. The change was necessary because several managers will be visiting a client on Tuesday.",
   "各位同仁好：來信通知各位，季度業務會議已從星期二改到星期四下午兩點。由於幾位主管星期二要拜訪客戶，因此必須調整時間。"],
  ["The meeting will take place in Conference Room B on the fifth floor. Please bring a printed copy of your monthly report and be prepared to give a five-minute summary of your results.",
   "會議將在五樓的 B 會議室舉行。請攜帶一份列印好的月報，並準備用五分鐘摘要報告你的成果。"],
  ["If you are unable to attend, please reply to this email by Wednesday noon so that we can arrange a video call. I apologize for the short notice and appreciate your understanding. Best regards, Karen Wu",
   "如果無法出席，請在星期三中午前回覆此信，以便我們安排視訊通話。臨時通知深感抱歉，也感謝各位的體諒。敬祝順心，Karen Wu"]],
  vocab: [["quarterly", "每季的"], ["client", "客戶"], ["conference room", "會議室"], ["summary", "摘要"], ["short notice", "臨時通知"], ["appreciate", "感謝"]] },
{ id: "a05", title: "Notice of Office Renovation", zh: "辦公室整修公告", kind: "多益", level: "中級", paras: [
  ["Please be advised that the third floor will be closed for renovation from March 4 to March 15. During this period, all staff on that floor will work in temporary offices on the second floor.",
   "謹此通知，三樓將於三月四日至三月十五日因整修而關閉。在此期間，該樓層的所有同仁將在二樓的臨時辦公室工作。"],
  ["Boxes and labels will be delivered to each department this Friday. Please pack your personal belongings and label every box with your name and extension number. The moving company will collect the boxes on Monday morning.",
   "箱子和標籤將於本週五送到各部門。請將個人物品裝箱，並在每個箱子上標明姓名和分機號碼。搬家公司將於星期一早上來收箱子。"],
  ["The printers and the kitchen on the third floor will not be available. We are sorry for the inconvenience. If you have any questions, please contact the facilities team at extension 204.",
   "三樓的印表機和茶水間將無法使用。造成不便，敬請見諒。如有任何問題，請撥分機 204 聯絡總務團隊。"]],
  vocab: [["renovation", "整修"], ["temporary", "臨時的"], ["belongings", "個人物品"], ["extension", "分機"], ["facilities", "設施；總務"], ["inconvenience", "不便"]] },
{ id: "a06", title: "What Is an API?", zh: "什麼是 API？", kind: "科技", level: "中級", paras: [
  ["An API, or application programming interface, is a set of rules that lets one program talk to another. You can think of it as a waiter in a restaurant. You do not walk into the kitchen yourself; you give your order to the waiter, and the waiter brings back your food.",
   "API（應用程式介面）是一套讓程式彼此溝通的規則。你可以把它想成餐廳裡的服務生。你不會自己走進廚房，而是把點的菜告訴服務生，再由服務生把餐點送回來。"],
  ["When a weather app shows the forecast, it sends a request to a server through an API. The server checks the request, finds the data, and returns a response, usually in a format called JSON. The app then displays the result on your screen.",
   "天氣應用程式顯示預報時，會透過 API 向伺服器送出請求。伺服器檢查請求、找到資料，然後傳回回應，通常採用一種叫做 JSON 的格式。接著應用程式把結果顯示在你的螢幕上。"],
  ["APIs matter because they let developers build on the work of others. Instead of writing a map service or a payment system from scratch, a team can connect to an existing one and focus on its own product.",
   "API 之所以重要，是因為它讓開發者能在別人的成果上繼續建造。團隊不必從頭寫出地圖服務或付款系統，只要串接現成的服務，就能專注在自己的產品上。"]],
  vocab: [["interface", "介面"], ["request", "請求"], ["server", "伺服器"], ["response", "回應"], ["from scratch", "從頭開始"]] },
{ id: "a07", title: "Why Version Control Matters", zh: "為什麼需要版本控制", kind: "科技", level: "中級", paras: [
  ["Imagine writing a long report and saving every draft as a new file: final, final2, really_final. Soon nobody knows which copy is correct. Version control systems such as Git were created to solve exactly this problem.",
   "想像你在寫一份很長的報告，每一版草稿都另存成新檔：final、final2、really_final。很快就沒有人知道哪一份才是正確的。Git 這類版本控制系統正是為了解決這個問題而誕生。"],
  ["With Git, every change is recorded as a commit with a short message that explains what was done and why. You can compare any two versions, find out when a bug was introduced, and return to an earlier state in seconds.",
   "使用 Git 時，每一次變更都會記錄成一筆提交（commit），並附上簡短訊息說明做了什麼、為什麼這麼做。你可以比較任意兩個版本、找出錯誤是何時出現的，並在幾秒內回到較早的狀態。"],
  ["Version control also makes teamwork possible. Each developer works on a separate branch, and the changes are merged only after they have been reviewed. Mistakes still happen, but they are much easier to find and fix.",
   "版本控制也讓團隊合作成為可能。每位開發者在各自的分支上工作，變更經過審查後才合併。錯誤還是會發生，但要找出來並修正就容易多了。"]],
  vocab: [["draft", "草稿"], ["commit", "提交"], ["bug", "程式錯誤"], ["branch", "分支"], ["merge", "合併"], ["review", "審查"]] },
{ id: "a08", title: "Sleep and Memory", zh: "睡眠與記憶", kind: "托福", level: "中高級", paras: [
  ["Many students stay up late before an exam, hoping that a few extra hours of study will improve their scores. Research suggests that this strategy often has the opposite effect.",
   "許多學生在考試前熬夜，希望多讀幾個小時能提高分數。研究顯示，這種策略往往適得其反。"],
  ["During sleep, the brain does not simply rest. It reviews the events of the day and moves important information from short-term memory into long-term storage. This process, known as consolidation, is most active during deep sleep.",
   "睡眠期間，大腦並不只是休息。它會回顧當天發生的事，並把重要資訊從短期記憶移到長期儲存區。這個過程稱為「記憶鞏固」，在深層睡眠時最為活躍。"],
  ["In one experiment, two groups learned the same list of words. The group that slept for eight hours remembered significantly more than the group that stayed awake. The lesson is clear: if you want to remember what you study, sleep is part of the work.",
   "在一項實驗中，兩組人學習同一份單字表。睡了八小時的那一組記得的單字明顯多於保持清醒的那一組。道理很清楚：如果想記住讀過的東西，睡眠也是功課的一部分。"]],
  vocab: [["strategy", "策略"], ["opposite", "相反的"], ["consolidation", "鞏固"], ["long-term", "長期的"], ["significantly", "顯著地"]] },
{ id: "a09", title: "Why Do Birds Migrate?", zh: "鳥類為什麼遷徙？", kind: "托福", level: "高級", paras: [
  ["Every year, billions of birds travel between their breeding grounds and their winter homes. Some journeys are short, but others cross entire oceans. The Arctic tern, for example, flies from the Arctic to the Antarctic and back again each year.",
   "每年有數十億隻鳥在繁殖地和度冬地之間往返。有些旅程很短，有些則橫越整片海洋。例如北極燕鷗每年從北極飛到南極，再飛回來。"],
  ["The main reason for migration is food. In spring, northern regions offer long days and a rich supply of insects, which makes them ideal places to raise young. When winter arrives and food becomes scarce, the birds move south to warmer areas.",
   "遷徙的主要原因是食物。春天時，北方地區白晝長、昆蟲豐富，是養育幼鳥的理想地點。冬天來臨、食物變得稀少時，鳥類就往南移動到較溫暖的地區。"],
  ["How birds find their way is still not fully understood. Scientists believe they use the position of the sun and stars, landmarks such as rivers and coastlines, and even the magnetic field of the Earth. Young birds of some species make the trip alone, guided only by instinct.",
   "鳥類如何找到方向至今仍未完全釐清。科學家認為牠們利用太陽和星星的位置、河流與海岸線等地標，甚至地球的磁場。有些物種的幼鳥獨自完成旅程，只憑本能引導。"]],
  vocab: [["breeding ground", "繁殖地"], ["scarce", "稀少的"], ["landmark", "地標"], ["magnetic field", "磁場"], ["instinct", "本能"]] },
{ id: "a10", title: "The Printing Press", zh: "印刷機", kind: "托福", level: "高級", paras: [
  ["Before the fifteenth century, books in Europe were copied by hand. A single volume could take months to complete, so books were rare and expensive. Only churches, universities, and wealthy families could afford to own them.",
   "十五世紀以前，歐洲的書籍是用手抄寫的。一本書可能要花好幾個月才能完成，所以書既稀少又昂貴。只有教會、大學和富裕的家庭才買得起。"],
  ["Around 1450, Johannes Gutenberg developed a press that used movable metal type. Each letter was a small separate block that could be arranged, printed, and used again. For the first time, hundreds of identical copies could be produced in a matter of weeks.",
   "大約在 1450 年，約翰尼斯．古騰堡研發出使用金屬活字的印刷機。每個字母都是獨立的小塊，可以排列、印刷，然後重複使用。有史以來第一次，數百本一模一樣的書能在幾週內生產出來。"],
  ["The effects were enormous. As books became cheaper, more people learned to read, and new ideas in science, religion, and politics spread faster than ever before. Many historians consider the printing press one of the most important inventions in human history.",
   "影響非常巨大。隨著書籍變得便宜，越來越多人學會閱讀，科學、宗教和政治方面的新思想以前所未有的速度傳播。許多歷史學家認為印刷機是人類史上最重要的發明之一。"]],
  vocab: [["volume", "冊；卷"], ["movable type", "活字"], ["identical", "完全相同的"], ["enormous", "巨大的"], ["historian", "歷史學家"]] }
];

/* 指法暖身 */
CONTENT.warmup = [
{ id: "w01", title: "基準鍵", en: "Home row", tip: "左手放在 A S D F，右手放在 J K L ;，兩根食指會摸到 F 和 J 上的小凸點。每打完一個鍵，手指都回到這裡。", lines: [
  "asdf jkl; asdf jkl; fdsa ;lkj",
  "fj fj dk dk sl sl a; a; fjdk sla;",
  "a sad lad; a fall; ask dad; all fall",
  "flask salad lads falls adds asks"]},
{ id: "w02", title: "G 與 H", en: "G and H", tip: "G 用左手食指往右伸，H 用右手食指往左伸，打完立刻回到 F 和 J。", lines: [
  "fg fg jh jh gf hj fgh jhg",
  "had glad half hash flash gash",
  "a glad lad had half a salad",
  "shall dash; had a gag; flag hall"]},
{ id: "w03", title: "上排", en: "Top row", tip: "手指從基準鍵往上伸，手腕盡量不動。Q 用左手小指，P 用右手小指。", lines: [
  "qwer uiop qwer uiop rewq poiu",
  "we were; you your; our quiet power",
  "write quote reply typewriter output",
  "it is your turn to try the top row"]},
{ id: "w04", title: "下排", en: "Bottom row", tip: "手指往下彎曲去按，不要整隻手往下移。逗號用右手中指，句號用右手無名指。", lines: [
  "zxcv nm,. zxcv nm,. vcxz .,mn",
  "can van man ban zinc mix box",
  "a zebra, an ox, a cat. calm, nice.",
  "many machines can mix black and brown zinc"]},
{ id: "w05", title: "大寫與 Shift", en: "Capitals", tip: "用另一隻手的小指按 Shift：打左手的字母用右 Shift，打右手的字母用左 Shift。", lines: [
  "Amy Ben Cat Dan Eve Fay Gus Hal",
  "Taipei Tainan Kaohsiung Hualien Keelung",
  "Monday Tuesday Wednesday Thursday Friday",
  "I am. You are. He is. She was. We were."]},
{ id: "w06", title: "數字列", en: "Numbers", tip: "數字離基準鍵最遠，先求準確。1 用左手小指，5 和 6 分別是左右手食指，0 用右手小指。", lines: [
  "1 2 3 4 5 6 7 8 9 0 10 20 30",
  "1990 2024 365 24 7 100 3.14 0.5",
  "room 501, floor 12, gate 7, seat 23",
  "call 0912 345 678 at 9:30 or 14:45"]},
{ id: "w07", title: "標點符號", en: "Punctuation", tip: "撇號和引號在 L 右邊第二個鍵，問號是 Shift 加斜線，都由右手小指負責。", lines: [
  "yes, no; stop. go! why? how: so",
  "it's can't don't I'm we're they've",
  "\"quote\" (note) [list] item-one item_two",
  "50% off! $20 + $5 = $25. #1 @home"]},
{ id: "w08", title: "常見字母組合", en: "Common letter pairs", tip: "英文裡最常出現的字母組合。練熟之後，許多單字會變成一個連貫的動作。", lines: [
  "th he in er an re on at en nd",
  "the and ing ion ent for tha nth",
  "there other their another either",
  "station nation action mention question"]},
{ id: "w09", title: "最常用的字", en: "Most common words", tip: "這些字佔了日常英文的一半以上，值得練到不必思考。", lines: [
  "the be to of and a in that have I it for not on with he as you do at",
  "this but his by from they we say her she or an will my one all would",
  "there their what so up out if about who get which go me when make can",
  "like time no just him know take people into year your good some could"]}
];
