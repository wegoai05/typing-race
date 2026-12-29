// 比賽文章。要新增文章，照格式加一行即可：lv 是哪一盃（1 到 4），n 是賽道名稱，k 是主要練習的按鍵，t 是英文標題。
// 編號會自動排成 1-1、1-2。只能用英文鍵盤打得出來的字元。每篇約 240 個字元，每分鐘 48 個英文字的人大約 1 分鐘打完。
// 起步盃和標準盃照 typing.com 的學習順序編排：1-1 到 1-4 只出現已經學過的按鍵，2-1 之後陸續加入 W X ; Q Y P Z。
// 1-1 到 1-3 還沒學到句號，所以文章裡沒有標點。
globalThis.TEXTS = [
  {lv:1, n:"炒飯晚餐路", k:"J F 空白 U R K D E I C G N", t:"Fried Rice Dinner", x:"Run Nick run Ride Jen ride Nick did find fried rice Jen did find iced juice Eric did find green ginger I did find nice iced drink Rude duck kicked Eric Eric cried Kind Jen fed rude duck Nice duck grinned Run kid run Nice dinner Nice friend"},
  {lv:1, n:"老虎馬戲團", k:"前一關的字母，加上 T S L", t:"Ten Little Tigers", x:"Ten little tigers run in circles Ten little ducks sing silent tunes Red tigers like fried rice Green tigers lick iced juice Ducks tickle tired tigers Tigers giggle until sunset Kind tigers feed little ducks until sunrise"},
  {lv:1, n:"黑貓追螃蟹", k:"前兩關的字母，加上 O B A", t:"The Cat and the Crab", x:"A black cat sat on an old boat to eat bread A big red crab stole its bread and ran Go cat go A cat ran after a crab around and around Ducks and seagulls sang a loud song At last our cat got its bread back Good job cat"},
  {lv:1, n:"遲到大作戰", k:"前三關的字母，加上 V H M 逗號 句號", t:"Never Be Late", x:"I got out of bed late, and the school bus had left. I ran and ran in the hot sun. At the gate, the guard smiled and shouted, go, go, go. I ran across the field and over the bridge. I sat in the lab, and then the bell rang. I made it on time."},
  {lv:2, n:"冬雪木箱賽", k:"W X 分號", t:"The Winter Box Race", x:"Max woke at six; it was snowing. He wore two sweaters and waxed his wooden box. Six of us will race down the white hill; we will see who wins. Max flew down next to a wild fox. Wow, now we know how he won; he used extra wax on his box."},
  {lv:2, n:"女王派對路", k:"Q Y P", t:"The Quiet Party", x:"Every year the happy queen has a quiet party. Pretty puppies play piano; pink pigs play the pipes. You may enjoy plenty of yummy apple pie, but you must keep quiet. Quick, copy the party steps, or the queen may politely ask you to quit."},
  {lv:2, n:"披薩動物園", k:"Z", t:"The Pizza Zoo", x:"Zoe and Zack ride a crazy zebra to the pizza zoo. A lazy lizard dozes in the breeze; a dizzy bee buzzes in a maze. Zack finds twelve frozen pizzas, and Zoe wins a prize for a hard puzzle. What an amazing zoo; even the lizard was amazed."},
  {lv:2, n:"益智特快車", k:"全部字母", t:"The Quiz Express", x:"Our quiz team woke up early on Wednesday; the next quiz was at six. We packed two extra pizzas and took an express train. Question after question, we kept up a good pace. With a lucky guess, we won the prize; everybody jumped for joy."},
  {lv:3, n:"小狗大衝刺", k:"全部字母", t:"My Dog Lucky", x:"I have a small brown dog. His name is Lucky. Every morning he waits for me by the door. After school we run in the park and play with a red ball. He is not very fast, but he never gives up. At night he sleeps next to my bed. He is my best friend."},
  {lv:3, n:"雨天校門口", k:"全部字母", t:"A Rainy Day", x:"It is raining hard today. I forgot my umbrella, so I wait at the school gate. My friend Amy comes and smiles at me. She has a big yellow umbrella. We walk home together and talk about our favorite songs. My shoes are wet, but I feel happy."},
  {lv:3, n:"夜市大街", k:"全部字母", t:"The Night Market", x:"On Friday night my family goes to the night market. There are many lights and many people. My brother wants to play games, and my mom looks for cheap socks. I buy a big piece of chicken. We walk for two hours. My legs are tired, but I am full."},
  {lv:3, n:"末班列車", k:"全部字母", t:"The Lost Phone", x:"Kevin left his phone on the train and did not notice until he got home. His sister told him to stay calm and call the number. After a few rings, an old man answered. He waited at the last station until Kevin came and thanked him many times."},
  {lv:4, n:"機器人大賽", k:"全部字母、數字和標點", t:"The Robot Contest", x:"Our team spent three months building a robot. On the morning of the contest, one of its wheels suddenly stopped working. \"Don't panic,\" said Mia. \"We still have 20 minutes.\" We discovered that a tiny screw was missing and fixed it in time."},
  {lv:4, n:"海洋保衛戰", k:"全部字母、數字和標點", t:"Plastic in the Sea", x:"Every year, millions of tons of plastic end up in the ocean. A bag dropped on the street can be carried by rain into a river, and then to the sea. Turtles often mistake it for food. What can we do? Small habits are powerful when people share them."},
  {lv:4, n:"給未來的信", k:"全部字母、數字和標點", t:"A Letter to Myself", x:"Dear future me, do you still play the guitar? Do you still laugh too loudly in movie theaters? Right now, I'm nervous about my new school, because I won't know anyone there. I hope you have learned to be brave. Please call Grandma more often!"},
  {lv:4, n:"馬拉松之牆", k:"全部字母、數字和標點", t:"The First Marathon", x:"A marathon is 42.195 kilometers long. Runners often talk about \"the wall,\" a moment when every step feels impossible. The secret is not to think about the finish line. Instead, choose something close, like the next tree, and keep going."}
];
globalThis.LEVELS = {1:"起步盃", 2:"標準盃", 3:"故事盃", 4:"挑戰盃"};
{ const c = {}; TEXTS.forEach(t => t.no = t.lv + "-" + (c[t.lv] = (c[t.lv] || 0) + 1)); }

// 自己練習時，電腦同學的名字。每場隨機抽 41 位，想加角色就直接加在後面，用空格隔開
// 一個班實際測到的英打速度（每分鐘字數，沒有姓名），自己練習時電腦同學照這個分布跑。換班級就換這串數字
globalThis.CLASS_WPM = [9, 11, 13, 13, 13, 13, 13, 14, 14, 15, 15, 15, 16, 16, 17, 18, 18, 19, 19, 19, 20, 20, 20, 20, 22, 23, 24, 24, 26, 27, 27, 27, 27, 29, 29, 30, 30, 31, 34];
globalThis.STARS = `
魯夫 索隆 娜美 騙人布 香吉士 喬巴 羅賓 佛朗基 布魯克 吉貝爾 艾斯 薩波 漢考克
鳴人 佐助 小櫻 卡卡西 鹿丸 我愛羅 雛田 鼬 自來也 綱手 小李 寧次
派蒙 溫迪 鍾離 胡桃 甘雨 刻晴 可莉 七七 魈 雷電將軍 納西妲 芙寧娜
海綿寶寶 派大星 章魚哥 蟹老闆 珊迪 小蝸 皮老闆 泡芙老師
小新 小白 小葵 風間 妮妮 正男 阿呆 美冴 廣志 動感超人 小雞毛
皮卡丘 妙蛙種子 小火龍 傑尼龜 噴火龍 伊布 卡比獸 胖丁 喵喵 耿鬼 可達鴨 鯉魚王 超夢 夢幻
日向翔陽 影山飛雄 月島螢 西谷夕 田中龍之介 及川徹 孤爪研磨 黑尾鐵朗 木兔光太郎 赤葦京治 牛島若利
潔世一 蜂樂迴 千切豹馬 國神鍊介 凪誠士郎 御影玲王 糸師凜 馬狼照英
瑪利歐 路易吉 碧姬公主 庫巴 奇諾比奧 耀西 黛西公主 瓦利歐 森喜剛
哆啦A夢 大雄 靜香 胖虎 小夫 哆啦美
`.trim().split(/\s+/);
