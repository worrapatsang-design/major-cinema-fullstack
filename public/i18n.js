/* ==========================================================================
   i18n.js — โหมดภาษาอังกฤษ (โหลดเป็นไฟล์สุดท้าย)
   - ปุ่มสลับ TH / EN บนแถบด้านบน (จำค่าที่เลือกไว้)
   - แปลข้อความทั้งหน้าอัตโนมัติด้วยพจนานุกรม รวมถึงเนื้อหาที่เปลี่ยนแบบเรียลไทม์
   ========================================================================== */

const I18N_DICT = {
  // ---------- Movie synopses ----------
  'ภาคต่อของ Godzilla Minus One จากผู้กำกับทาคาชิ ยามาซากิ เมื่อราชันย์สัตว์ประหลาดหวนกลับมาอีกครั้ง ผู้รอดชีวิตต้องเผชิญหน้ากับมันในสมรภูมิที่สิ้นหวังกว่าเดิม': 'The sequel to Godzilla Minus One from director Takashi Yamazaki. When the King of the Monsters returns, the survivors must face it again in an even more desperate battle.',
  'บทสรุปมหากาพย์จากนวนิยาย Dune Messiah ของแฟรงก์ เฮอร์เบิร์ต ติดตามพอล อะเทรดีสหลังขึ้นครองอำนาจ และผลลัพธ์ของสงครามศักดิ์สิทธิ์ที่เขาเป็นผู้จุดชนวน': "The epic conclusion based on Frank Herbert's Dune Messiah, following Paul Atreides after his rise to power and the consequences of the holy war he unleashed.",
  'การตีความใหม่ของวรรณกรรมคลาสสิก A Christmas Carol โดยผู้กำกับทิ เวสต์ เศรษฐีขี้เหนียวถูกวิญญาณสามดวงพาย้อนดูอดีต ปัจจุบัน และอนาคตของตัวเอง': "Director Ti West's new take on A Christmas Carol: a miserly old man is shown his past, present and future by three spirits.",
  'แอ็กชันปล้นธนาคารจากผู้กำกับ Bullet Train เมื่อแผนการที่ดูสมบูรณ์แบบเริ่มพังทีละชิ้น ทีมโจรต้องเอาตัวรอดทั้งจากตำรวจและจากคนในทีมกันเอง': 'A heist action film from the director of Bullet Train. When a perfect plan falls apart piece by piece, the crew must survive both the police and each other.',
  'แอนิเมชันเรื่องใหม่จากวอลต์ ดิสนีย์ แอนิเมชัน สตูดิโอส์ การผจญภัยในโลกแห่งเวทมนตร์ที่เต็มไปด้วยเสียงหัวเราะ เหมาะสำหรับทุกคนในครอบครัว': 'The new animated film from Walt Disney Animation Studios — a magical adventure full of laughs for the whole family.',
  'เมื่อไวรัสปริศนาทำให้ผู้ชายทั่วโลกหันมารักกันเอง จนเกิดวิกฤตขาดแคลนชายแท้ ทศพลต้องหนีการตามล่า โดยมีแก๊งสามสาวกะเทยไทบ้านคอยช่วยเหลือ': 'A mysterious virus makes men everywhere fall for each other, causing a shortage of straight men. Totsapol must flee those hunting him, helped by a gang of three village kathoey friends.',
  'มหากาพย์รามายณะฉบับภาพยนตร์ฟอร์มยักษ์จากอินเดีย เรื่องราวของพระรามผู้ต้องออกเดินทางเพื่อช่วยนางสีดาจากทศกัณฐ์ ในศึกแห่งธรรมะและอธรรม': "India's blockbuster take on the Ramayana epic: Prince Rama sets out to rescue Sita from Ravana in the battle between good and evil.",
  'ครอบครัวโฟกเกอร์กลับมาอีกครั้ง เมื่อเกร็ก โฟกเกอร์ต้องรับบทพ่อตาและรับมือกับว่าที่ลูกเขยของตัวเอง ความวุ่นวายข้ามรุ่นจึงเริ่มต้นขึ้น': 'The Fockers are back. Now Greg Focker is the father-in-law who has to deal with his future son-in-law, and the cross-generational chaos begins.',
  'แอนิเมชันจากหนังสือภาพของ Dr. Seuss เจ้าแมวสวมหมวกทรงสูงจอมป่วนมาเยือนบ้านของสองพี่น้องในวันฝนตก พร้อมความวุ่นวายที่ไม่มีใครคาดคิด': "An animated film based on Dr. Seuss's picture book: the mischievous cat in the tall hat visits two siblings on a rainy day, bringing chaos nobody expected.",
  'ปี 2511 ทหารหน่วยเสือดำได้รับภารกิจตามหาทหารข่าวกรองที่หายไปในป่าเขาขวาง จังหวัดกาญจนบุรี ดินแดนแห่งตำนาน “ไอ้โหง” เสือสมิงกินคน': 'In 1968, Black Panther unit soldiers are sent to find intelligence officers missing in the Khao Khwang jungle of Kanchanaburi — home of the legend of "Ai Hong", the man-eating werebeast.',
  'ย้อนสู่เกมล่าชีวิตครั้งที่ 50 เมื่อเฮย์มิตช์ อาเบอร์นาธี วัยหนุ่มถูกเลือกเข้าร่วมการแข่งขันที่โหดร้ายที่สุดในประวัติศาสตร์พาเนม': 'Return to the 50th Hunger Games, when a young Haymitch Abernathy is reaped for the most brutal Games in the history of Panem.',
  'สองพี่น้องที่หวังรวยทางลัดถูกดึงเข้าไปพัวพันกับแก๊งมาเฟีย จนความฝันแบบอเมริกันค่อย ๆ กลายเป็นฝันร้าย ผลงานล่าสุดของเจมส์ เกรย์': "Two brothers chasing a get-rich-quick scheme get tangled up with the mob, and the American dream slowly turns into a nightmare. James Gray's latest film.",
  'ครูพี่เลี้ยงสาวผู้ดูไร้พิษภัยเดินทางมาทำงานในคฤหาสน์ห่างไกลยุควิกตอเรีย แต่เบื้องหลังรอยยิ้มของเธอซ่อนความลับที่น่าสะพรึงกลัว': 'A seemingly harmless young governess arrives at a remote Victorian manor, but behind her smile lies a terrifying secret.',
  'สตันต์แมนคลิฟฟ์ บูธ จาก Once Upon a Time in Hollywood กลับมาอีกครั้ง จากบทภาพยนตร์ของเควนติน ทารันติโน กำกับโดยเดวิด ฟินเชอร์': 'Stuntman Cliff Booth from Once Upon a Time in Hollywood returns, written by Quentin Tarantino and directed by David Fincher.',
  'ภาพยนตร์แฟนตาซีระทึกขวัญจากฮ่องกงโดยพี่น้องตระกูลแปง เรื่องราวของผู้ที่มีหน้าที่ “เก็บ” วิญญาณที่หลงเหลืออยู่ในโลกมนุษย์': 'A Hong Kong fantasy thriller from the Pang Brothers about someone whose job is to "collect" spirits left behind in the human world.',
  'เหล่าฮีโร่ต้องรวมตัวกันอีกครั้งเพื่อเผชิญหน้ากับด็อกเตอร์ ดูม ในศึกที่จะเปลี่ยนจักรวาลมาร์เวลไปตลอดกาล': 'The heroes must assemble once more to face Doctor Doom in a battle that will change the Marvel universe forever.',
  'ซานตาคลอสสายบู๊กลับมาอีกครั้ง พร้อมภารกิจกู้คริสต์มาสที่ดุเดือดและฮากว่าเดิม': 'Action-hero Santa is back with an even wilder and funnier mission to save Christmas.',

  // ---------- News & promotions ----------
  'Dune: Part Three และ Avengers: Doomsday เข้าฉายวันเดียวกัน 17 ธ.ค.': 'Dune: Part Three and Avengers: Doomsday open on the same day, 17 Dec',
  'สองภาพยนตร์ฟอร์มยักษ์แห่งปีมีกำหนดฉายวันเดียวกัน แฟน ๆ เรียกศึกนี้ว่า “Dunesday” เปิดจองรอบล่วงหน้าเร็ว ๆ นี้': 'The two biggest films of the year open on the same day — fans are calling it "Dunesday". Advance booking opens soon.',
  'กะเทยไทบ้าน ไวรัสล้างโลก เข้าฉายแล้ววันนี้': 'Tootsie Doomsday is now showing',
  'คอมเมดี้แอ็กชันสุดฮาจากผู้กำกับลิขิต เรืองนอง เมื่อไวรัสปริศนาทำให้โลกขาดแคลนชายแท้ แก๊งสามสาวกะเทยไทบ้านจึงต้องออกโรง': 'A hilarious action comedy from director Likit Ruangnong: when a virus causes a shortage of straight men, three village kathoey friends step up.',
  'รามายณะ มหากาพย์จากอินเดีย เข้าฉายแล้วในระบบ IMAX': "Ramayana, India's epic, is now showing in IMAX",
  'ภาพยนตร์ภาคแรกของโปรเจกต์รามายณะ นำแสดงโดย Ranbir Kapoor, Sai Pallavi และ Yash ความยาวกว่า 3 ชั่วโมง': 'Part one of the Ramayana project, starring Ranbir Kapoor, Sai Pallavi and Yash, runs over 3 hours.',
  'รอบพิเศษ Fan Screening ก็อดซิลล่า ลบศูนย์ ในระบบ IMAX': 'Godzilla Minus Zero IMAX fan screening',
  'ชมพร้อมกันในรอบพิเศษ รับโปสเตอร์ลิมิเต็ดสำหรับผู้ชม 200 ท่านแรกของแต่ละสาขา': 'Join the special screening — the first 200 guests at each cinema get a limited-edition poster.',
  'ธี่หยด: สมิงเขาขวาง พาตะลุยป่าเขาขวาง ตามล่า “ไอ้โหง”': 'Death Whisperer: Saming the Werebeast heads into the Khao Khwang jungle to hunt "Ai Hong"',
  'ภาคใหม่ของแฟรนไชส์ธี่หยด นำแสดงโดยณเดชน์ คูกิมิยะ และเมลดา สุศรี พร้อมให้ชมในระบบ IMAX และ 4DX': 'The new Death Whisperer film, starring Nadech Kugimiya and Maylada Susri, now in IMAX and 4DX.',
  'เปิดตัวโรง Luxury Recliner ใหม่ พร้อมบริการอาหารถึงที่นั่ง': 'New Luxury Recliner screens with in-seat dining',
  'เก้าอี้ปรับนอนไฟฟ้า ผ้าห่ม และเมนูพิเศษ ยกระดับประสบการณ์ดูหนังให้เหนือกว่าเดิม': 'Power recliners, blankets and a special menu take your movie experience to the next level.',
  'ดูหนังวันพุธ ราคาพิเศษ 120 บาท': 'Wednesday movies for just 120 THB',
  'ทุกวันพุธ ที่นั่ง Normal ในโรงระบบปกติ ราคาเดียว 120 บาท ทุกเรื่อง ทุกรอบ': 'Every Wednesday, Normal seats in standard screens are 120 THB for every movie and showtime.',
  'ป๊อปคอร์นคอมโบ ลด 20%': 'Popcorn combos 20% off',
  'สั่งชุดป๊อปคอร์นพร้อมจองตั๋วออนไลน์ รับส่วนลดทันที 20%': 'Order a popcorn set with your online booking and get 20% off instantly.',
  'Student Day ลดเพิ่ม 50 บาท': 'Student Day: extra 50 THB off',
  'แสดงบัตรนักเรียน/นักศึกษาที่หน้าโรง รับส่วนลด 50 บาทต่อที่นั่ง จันทร์–ศุกร์': 'Show your student ID at the cinema for 50 THB off per seat, Monday to Friday.',
  'สมาชิกใหม่ รับตั๋วฟรี 1 ที่นั่ง': 'New members get 1 free ticket',
  'สมัครบัญชีใหม่วันนี้ รับคูปองตั๋วหนังฟรี 1 ที่นั่ง (Normal/Honeymoon) เข้าบัญชีทันที ใช้ได้ภายใน 30 วัน': 'Create an account today and get a free-seat coupon (Normal/Honeymoon) straight away, valid for 30 days.',
  'ข่าวภาพยนตร์': 'Movie news', 'หนังไทย': 'Thai film', 'กิจกรรม': 'Event', 'ประกาศ': 'Announcement',
  'ส่วนลดตั๋ว': 'Ticket deals', 'อาหาร & เครื่องดื่ม': 'Food & drinks', 'นักเรียน นักศึกษา': 'Students', 'บัตรสมาชิก': 'Membership',

  // ---------- Concessions ----------
  'ป๊อปคอร์นถังใหญ่พิเศษ 130 ออนซ์ (เลือกรสหวาน/เค็ม/ชีส) + น้ำอัดลม 44 ออนซ์ 2 แก้ว': 'Extra-large 130 oz popcorn bucket (sweet / salted / cheese) + two 44 oz soft drinks',
  'ถังป๊อปคอร์นลิมิเต็ดอิดิชั่นรูปหนอนทราย พร้อมป๊อปคอร์น 85 ออนซ์ + น้ำอัดลม 32 ออนซ์ 1 แก้ว': 'Limited-edition sandworm bucket with 85 oz popcorn + one 32 oz soft drink',
  'ป๊อปคอร์น 64 ออนซ์ 1 กล่อง + น้ำอัดลม 32 ออนซ์ 2 แก้ว เหมาะสำหรับคู่รัก': 'One 64 oz popcorn + two 32 oz soft drinks — perfect for couples',
  'ป๊อปคอร์น 46 ออนซ์ 1 กล่อง + น้ำอัดลม 22 ออนซ์ 1 แก้ว สำหรับดูคนเดียวชิลล์ๆ': 'One 46 oz popcorn + one 22 oz soft drink for a solo movie night',
  'เครื่องดื่มน้ำอัดลมเย็นซ่าสดชื่น ขนาดใหญ่พิเศษ 44 ออนซ์ (เลือกเป๊ปซี่ / เซเว่นอัพ / มิรินด้า หน้าโรง)': 'Ice-cold extra-large 44 oz soft drink (choose Pepsi / 7UP / Mirinda at the counter)',
  'น้ำแร่ธรรมชาติบริสุทธิ์แช่เย็น ขนาด 500 มล. สดชื่นได้ทุกเวลา': 'Chilled natural mineral water, 500 ml',
  'น้ำอัดลมขนาดใหญ่พิเศษ (Soft Drink 44 oz.)': 'Extra-large Soft Drink (44 oz.)',
  'น้ำแร่ธรรมชาติ (Mineral Water 500 ml.)': 'Mineral Water (500 ml.)',
  'ขายดีอันดับ 1': 'Best seller', 'คุ้มค่า': 'Great value', 'เครื่องดื่ม': 'Drinks',

  // ---------- Branches ----------
  'พารากอน ซีนีเพล็กซ์': 'Paragon Cineplex', 'เมเจอร์ ซีนีเพล็กซ์ รัชโยธิน': 'Major Cineplex Ratchayothin',
  'ควอเทียร์ ซีเนอาร์ต': 'Quartier CineArt', 'ไอคอน ซีเนคอนิค': 'ICON CINECONIC',
  'เมเจอร์ ซีนีเพล็กซ์ เซ็นทรัลเฟสติวัล เชียงใหม่': 'Major Cineplex Central Festival Chiang Mai',
  'สยาม / ใจกลางเมือง': 'Siam / City centre', 'กรุงเทพฯ ตอนเหนือ': 'North Bangkok', 'สุขุมวิท / พร้อมพงษ์': 'Sukhumvit / Phrom Phong',
  'เจริญนคร / ฝั่งธนบุรี': 'Charoen Nakhon / Thonburi', 'ต่างจังหวัด (ภาคเหนือ)': 'Upcountry (North)',

  // ---------- Header / nav / footer ----------
  'Modern Major Cineplex - จองตั๋วภาพยนตร์ออนไลน์': 'Modern Major Cineplex - Book movie tickets online',
  'จองตั๋วภาพยนตร์ออนไลน์': 'Book movie tickets online',
  'ดูหนังใหม่ก่อนใคร จองที่นั่งที่ดีที่สุดได้ในไม่กี่คลิก พร้อมระบบ IMAX, 4DX, Screen X และโรง Luxury Recliner': 'Catch new movies first and grab the best seats in a few clicks — with IMAX, 4DX, Screen X and Luxury Recliner screens.',
  'ดาวน์โหลดแอปพลิเคชัน': 'Download the app', 'บริการ': 'Services', 'ช่วยเหลือ': 'Help', 'ช่องทางติดต่อ': 'Contact us',
  'ทุกวัน 09:00 – 22:00 น.': 'Daily 09:00 – 22:00', 'สำนักงานใหญ่ กรุงเทพมหานคร': 'Head office, Bangkok',
  'เว็บไซต์สาธิตเพื่อการศึกษา ไม่ใช่เว็บไซต์ทางการ และไม่มีส่วนเกี่ยวข้องกับ Major Cineplex Group · ข้อมูลรอบฉาย ราคา และการชำระเงินเป็นข้อมูลจำลอง': 'Educational demo site — not an official website and not affiliated with Major Cineplex Group · Showtimes, prices and payments are simulated',
  'ข่าวสาร & กิจกรรม': 'News & events', 'ดูโฆษณารับคูปองอาหาร': 'Watch ads for food coupons', 'จุดตรวจตั๋ว (พนักงาน)': 'Ticket gate (staff)',
  'จัดการสต็อก (พนักงาน)': 'Stock management (staff)', 'คำถามที่พบบ่อย': 'FAQ', 'เงื่อนไขการใช้บริการ': 'Terms of service',
  'นโยบายความเป็นส่วนตัว': 'Privacy policy', 'ตั้งค่าคุกกี้': 'Cookie settings', 'ส่งความคิดเห็นถึงเรา': 'Send us feedback',
  'หน้าแรก': 'Home', 'ภาพยนตร์': 'Movies', 'รอบฉาย': 'Showtimes', 'โปรโมชั่น': 'Promotions', 'ข่าวสาร': 'News',
  'ค้นหา': 'Search', 'ถูกใจ': 'Favourites', 'ตั๋วของฉัน': 'My tickets', 'รายการที่ถูกใจ': 'Favourites',
  'ค้นหาภาพยนตร์': 'Search movies', 'เข้าสู่ระบบ': 'Sign in', 'สมัครสมาชิก': 'Sign up', 'ออกจากระบบ': 'Sign out',
  'บัญชีของฉัน': 'My account', 'คูปองอาหาร': 'Food coupons', 'ดูทั้งหมด': 'See all',

  // ---------- Home ----------
  'กำลังฉาย': 'Now showing', 'โปรแกรมหน้า': 'Coming soon', 'ทุกหมวดหมู่': 'All genres', 'ทุกระบบฉาย': 'All formats',
  'Smart Quick-Book จองด่วนใน 3 คลิก': 'Smart Quick-Book — book in 3 clicks', 'เลือกจากหนังก่อน': 'Movie first',
  'เลือกจากสาขาใกล้ฉัน': 'Nearest cinema first', '1. เลือกภาพยนตร์': '1. Choose a movie', '2. เลือกสาขาโรงภาพยนตร์': '2. Choose a cinema',
  '1. เลือกสาขาใกล้ฉัน': '1. Choose a nearby cinema', '2. เลือกภาพยนตร์': '2. Choose a movie', '3. วันที่รับชม': '3. Date',
  'เช็กรอบฉาย': 'Check showtimes', '(จองล่วงหน้า)': '(presale)', 'จองตั๋วด่วน': 'Quick book', 'ดูตัวอย่าง': 'Trailer',
  'ไม่พบภาพยนตร์ที่ตรงกับตัวกรองที่เลือก': 'No movies match the selected filters', 'ล้างตัวกรองทั้งหมด': 'Clear all filters',
  'IMAX Laser & Screen X': 'IMAX Laser & Screen X', 'ภาพคมชัดเต็มตา จอใหญ่รอบทิศ': 'Crystal-clear picture on giant screens',
  'เก้าอี้ปรับนอนไฟฟ้า บริการถึงที่นั่ง': 'Power recliners with in-seat service', 'E-Ticket ไร้กระดาษ': 'Paperless E-Ticket',
  'สแกน QR เข้าโรงได้ทันที': 'Scan the QR to walk right in', 'จองปลอดภัย': 'Secure booking', 'ยืนยันที่นั่งแบบเรียลไทม์': 'Real-time seat confirmation',
  'อันดับความนิยมสด': 'Live popularity ranking', 'เปิดพรีเซลแล้ว': 'Presale open', 'จองล่วงหน้าได้': 'Book up to', 'เปิดจองในอีก': 'Booking opens in',
  'ฮิตถล่มทลาย': 'Mega hit', 'กำลังฮิต': 'Trending', 'มาแรง': 'Rising', 'ปกติ': 'Normal', 'ทั่วไป': 'General',
  'จองล่วงหน้า': 'Presale', 'ดูรายละเอียด': 'Details', 'เช็กรอบฉาย / จองตั๋ว': 'Showtimes / Book', 'ตัวอย่างหนัง': 'Trailer',
  'ข้อมูลจาก TMDB': 'Data from TMDB',

  // ---------- Movie detail ----------
  'ย้อนกลับ': 'Back', 'ผู้กำกับ:': 'Director:', 'นักแสดง:': 'Cast:', 'ดูตัวอย่างภาพยนตร์ (Trailer)': 'Watch trailer',
  'เพิ่มในรายการโปรด': 'Add to favourites', 'ถูกใจแล้ว': 'Liked', 'นับถอยหลังสู่วันเข้าฉาย': 'Countdown to release',
  'เรื่องนี้เปิดจองล่วงหน้า': 'This movie opens for booking', 'วันก่อนฉาย (ความนิยม': 'days before release (popularity',
  'ระบบจะเปิดให้จองอัตโนมัติ': 'Booking will open automatically', 'ความนิยม': 'Popularity', 'รอบพรีเซล ·': 'Presale ·',
  'เปิดจองล่วงหน้า': 'Advance booking', 'วันตามความนิยม': 'days based on popularity', 'ที่นั่งอัปเดตสด': 'Live seat updates',
  'เพิ่งถูกจอง': 'just booked', 'ค้นหาชื่อสาขา (เช่น พารากอน, รัชโยธิน, เชียงใหม่)...': 'Search cinema (e.g. Paragon, Ratchayothin, Chiang Mai)...',
  'ทั้งหมด': 'All', 'เสียงไทย': 'Thai audio', 'คำอธิบายรอบฉาย:': 'Legend:', 'รอบปกติ (กดจองได้)': 'Available',
  'กำลังจะฉายใน 30 นาที': 'Starting within 30 min', 'รอบที่ผ่านไปแล้ว': 'Already started', 'สาขาที่เลือก': 'Selected',
  'ไม่พบสาขาหรือรอบฉายที่ตรงกับเงื่อนไข': 'No cinemas or showtimes match', 'เสียง:': 'Audio:', '• ห่าง': '• ',
  'เต็ม': 'Full', 'ว่าง': 'Free', 'ภาพยนตร์ที่คุณอาจชอบ': 'You may also like', 'เร็ว ๆ นี้': 'Coming soon',
  'ตัวอย่างภาพยนตร์': 'Trailer', 'กดเพื่อเล่นตัวอย่างในหน้านี้': 'Click to play the trailer here', 'ผู้กำกับและนักแสดง': 'Director & cast',
  'ผู้กำกับ': 'Director', 'นักแสดง': 'Actor', '(พากย์เสียง)': '(voice)', 'พากย์เสียง': 'voice',

  // ---------- Reviews / feedback ----------
  'ความรู้สึกของผู้ชม': 'Audience feelings', 'ล่าสุด': 'Latest', 'มีประโยชน์สุด': 'Most helpful', 'จาก': 'from',
  'ความคิดเห็น': 'reviews', 'ดูแล้วรู้สึกอย่างไร?': 'How did it make you feel?', 'คุณคาดหวังกับเรื่องนี้แค่ไหน?': 'How excited are you for this one?',
  'แก้ไขความรู้สึกของคุณ': 'Edit your feelings', 'แตะเพื่อให้คะแนน': 'Tap to rate', 'เล่าความรู้สึกของคุณ (ห้ามสปอยล์!)': 'Tell us how you felt (no spoilers!)',
  'รีวิวโดย': 'Review by', 'ส่งความรู้สึก': 'Post', 'บันทึกการแก้ไข': 'Save changes', 'ยกเลิก': 'Cancel',
  'เข้าสู่ระบบเพื่อแสดงความรู้สึกต่อภาพยนตร์เรื่องนี้': 'Sign in to share how you feel about this movie',
  '✓ ซื้อตั๋วแล้ว': '✓ Ticket holder', 'รีวิวของคุณ': 'Your review', 'แก้ไขแล้ว': 'edited', 'รู้สึก': 'Feeling ',
  'มีประโยชน์': 'Helpful', 'แก้ไข': 'Edit', 'ลบ': 'Delete', 'ยังไม่มีใครแชร์ความรู้สึก': 'Nobody has shared their feelings yet',
  'เป็นคนแรกที่บอกว่าเรื่องนี้เป็นอย่างไร': 'Be the first to say what you think', 'ประทับใจ': 'Loved it', 'สนุก': 'Fun',
  'ลุ้นระทึก': 'Thrilling', 'ซึ้ง': 'Moving', 'เฉย ๆ': 'Meh', 'ผิดหวัง': 'Disappointed',
  'เลือกอีโมจิที่ตรงกับความรู้สึกของคุณ': 'Pick the emoji that matches how you feel', 'ให้คะแนนดาวก่อนส่งรีวิว': 'Please give a star rating first',
  'เขียนความรู้สึกอย่างน้อย 5 ตัวอักษร': 'Write at least 5 characters', 'แก้ไขรีวิวแล้ว': 'Review updated', 'ขอบคุณที่แบ่งปันความรู้สึก!': 'Thanks for sharing!',
  'ลบรีวิวของคุณใช่หรือไม่?': 'Delete your review?', 'ลบรีวิวแล้ว': 'Review deleted', 'เข้าสู่ระบบเพื่อกดว่ารีวิวนี้มีประโยชน์': 'Sign in to mark reviews as helpful',
  'ไม่สามารถกดถูกใจรีวิวของตัวเองได้': "You can't like your own review", 'เข้าสู่ระบบเพื่อแสดงความรู้สึกต่อภาพยนตร์': 'Sign in to share your feelings',
  'บอกความรู้สึกต่อบริการของเรา': 'How do you feel about our service?', 'แย่มาก': 'Terrible', 'ไม่ค่อยดี': 'Poor', 'พอใช้': 'OK', 'ดี': 'Good', 'ดีมาก': 'Great',
  'การจองตั๋ว': 'Booking', 'เว็บไซต์': 'Website', 'โรงภาพยนตร์ / ที่นั่ง': 'Cinema / seats', 'อาหารและเครื่องดื่ม': 'Food and drinks',
  'พนักงาน': 'Staff', 'อื่น ๆ': 'Other', 'เล่าให้เราฟังเพิ่มเติม (ไม่บังคับ)': 'Tell us more (optional)', 'ส่งความคิดเห็น': 'Send feedback',
  'ขอบคุณสำหรับความคิดเห็น': 'Thank you for your feedback', 'เราจะนำไปปรับปรุงบริการให้ดียิ่งขึ้น': 'We will use it to improve our service',
  'ปิด': 'Close', 'เลือกอีโมจิที่ตรงกับความรู้สึกของคุณก่อน': 'Please pick an emoji first', 'การจองครั้งนี้เป็นอย่างไรบ้าง?': 'How was your booking?',

  // ---------- Seats / concessions / checkout ----------
  'เปลี่ยนรอบฉาย': 'Change showtime', 'ผังที่นั่งอัปเดตแบบเรียลไทม์': 'Seat map updates in real time', 'มีการจองจากอีกหน้าต่าง': 'booked from another window',
  'ภาพยนตร์เริ่มใน': 'Movie starts in', 'ที่นั่งที่คุณเลือก': 'Your seats', 'จองแล้ว': 'Taken', 'Opera VIP (คู่)': 'Opera VIP (pair)',
  '* แตะที่นั่งเพื่อเลือก (รองรับการเลื่อนและซูมบนมือถือ)': '* Tap a seat to select it (scroll and zoom supported on mobile)',
  'ล้างที่นั่ง': 'Clear seats', 'SCREEN • จอภาพยนตร์': 'SCREEN', 'ที่นั่งที่เลือก': 'Selected seats', 'ราคารวมตั๋ว': 'Ticket total',
  'ดำเนินการต่อ': 'Continue', 'สามารถเลือกที่นั่งได้สูงสุด 8 ที่นั่งต่อ 1 รายการ': 'You can select up to 8 seats per booking',
  'เพิ่งถูกจองไปแล้ว กรุณาเลือกที่นั่งใหม่': 'was just booked by someone else, please choose another seat',
  'กลับไปแก้ไขที่นั่ง': 'Back to seats', 'ป๊อปคอร์นและเครื่องดื่ม': 'Popcorn & drinks', 'สั่งล่วงหน้ารับสิทธิ์ Fast Track ไม่ต้องต่อคิวยาวหน้าโรง': 'Pre-order for Fast Track pickup — skip the queue',
  'เลือกแล้ว': 'Selected', 'ข้ามขั้นตอนนี้ →': 'Skip this step →', 'สามารถสั่งป๊อปคอร์นและเครื่องดื่มรวมกันได้สูงสุด': 'You can order at most',
  'ชิ้นต่อ 1 รายการ': 'items per booking', 'หมดแล้ว': 'Sold out', 'ใกล้หมด · เหลือ': 'Almost gone · left', 'มีสินค้า · เหลือ': 'In stock · left',
  'สินค้านี้หมดแล้วสำหรับวันนี้': 'This item is sold out for today', 'สินค้านี้เหลือเพียง': 'Only', 'สต็อกเพิ่งลดลง: ปรับจำนวน': 'Stock just dropped: adjusted',
  'ให้เท่ากับที่เหลือ': 'to what is left', 'ป๊อปคอร์น/เครื่องดื่ม (': 'Popcorn/drinks (', 'ยอดรวมสุทธิ:': 'Total:', 'ไปหน้าชำระเงิน': 'Go to payment',
  'ระบบพักที่นั่ง': 'We are holding seats', 'ไว้ให้คุณ กรุณาชำระเงินภายในเวลาที่กำหนด': 'for you — please pay before the timer runs out',
  'หมดเวลาพักที่นั่ง ที่นั่งถูกปล่อยคืนแล้ว กรุณาเลือกที่นั่งใหม่': 'Seat hold expired and the seats were released. Please choose again.',
  'ตรวจสอบรายการและชำระเงิน': 'Review & pay', 'ที่นั่งที่เลือก': 'Selected seats', 'โค้ดส่วนลด (ลองกรอก': 'Promo code (try',
  'หรือ': 'or', 'กรอกรหัสส่วนลด...': 'Enter promo code...', 'ใช้โค้ด': 'Apply', 'ส่วนลดโปรโมชั่น': 'Promo discount',
  'ยอดชำระสุทธิ': 'Total to pay', 'เลือกช่องทางการชำระเงิน': 'Payment method', 'สแกนจ่ายผ่านแอปธนาคารได้ทุกธนาคาร': 'Scan with any Thai banking app',
  'บัตรเครดิต / เดบิต': 'Credit / debit card', 'ชำระสะดวก รวดเร็ว ไม่ต้องกรอกเลขบัตร': 'Fast and easy, no card number needed',
  'QR Code พร้อมเพย์จำลองสำหรับชำระเงิน': 'Simulated PromptPay QR code', 'ยอดโอน': 'Amount', 'ยืนยันการชำระเงิน (': 'Confirm payment (',
  'กำลังยืนยันการชำระเงิน...': 'Confirming payment...', 'โหมดสาธิต — ใช้บัตรทดสอบอัตโนมัติ ไม่ต้องและห้ามกรอกข้อมูลบัตรจริง ไม่มีการตัดเงิน': 'Demo mode — a test card is used automatically. Never enter a real card. No money is charged.',
  'ซื้อตั๋วให้เพื่อน': 'Buy for a friend', 'Gmail ของเพื่อน เช่น friend@gmail.com': "Friend's Gmail, e.g. friend@gmail.com",
  'เพื่อนต้องเข้าสู่ระบบด้วย Gmail นี้จึงจะเห็นตั๋วและ QR (คุณจะไม่เห็น QR เพื่อกันการใช้ตั๋วซ้ำ)': "Your friend must sign in with this Gmail to see the ticket and QR (you won't see the QR, so the ticket can't be used twice)",
  'ข้อความถึงเพื่อน (ไม่บังคับ)': 'Message to your friend (optional)', 'ต้องเป็นอีเมล @gmail.com เท่านั้น': 'Must be an @gmail.com address',
  'นี่คืออีเมลของคุณเอง กรุณาใส่ Gmail ของเพื่อน': "That's your own email — enter your friend's Gmail", '✓ ตั๋วและ QR จะไปอยู่ในบัญชี': '✓ Ticket and QR will go to',
  'กรุณากรอก Gmail ของเพื่อนให้ถูกต้อง (@gmail.com)': "Please enter your friend's Gmail (@gmail.com)", 'ไม่สามารถซื้อตั๋วให้เพื่อนด้วยอีเมลของตัวเองได้': "You can't gift a ticket to your own email",
  'สินค้าบางรายการหมดหรือเหลือไม่พอ กรุณาแก้ไขรายการอาหาร': 'Some items are sold out or low — please update your food order',
  'คูปองอาหารของคุณ': 'Your food coupons', '(ต้องสั่งอาหารหรือเครื่องดื่มก่อน)': '(order food or drinks first)', 'ยังไม่มีคูปองอาหาร': 'No food coupons yet',
  'ดูโฆษณารับคูปอง →': 'Watch an ad for a coupon →', 'คูปองนี้ใช้ไม่ได้แล้ว': 'This coupon is no longer valid',
  'คูปองอาหารใช้ได้เมื่อสั่งป๊อปคอร์นหรือเครื่องดื่ม': 'Food coupons need popcorn or drinks in your order', 'ใช้คูปอง': 'Coupon', 'ลดค่าอาหาร': 'off food',
  'ใช้โค้ดส่วนลด MAJOR100 สำเร็จ! ลดทันที 100 บาท': 'MAJOR100 applied! 100 THB off', 'ใช้โค้ดส่วนลด VIP50 สำเร็จ! ลดทันที 50 บาท': 'VIP50 applied! 50 THB off',
  'ใช้โค้ด POP20 สำเร็จ! ลดค่าอาหาร': 'POP20 applied! Food discount', 'โค้ด POP20 ใช้ได้เมื่อสั่งอาหารและเครื่องดื่ม': 'POP20 requires food or drinks in your order',
  'ใช้โค้ด STUDENT50 สำเร็จ! ลด': 'STUDENT50 applied!', 'โค้ดส่วนลดไม่ถูกต้อง (ลองใช้โค้ด MAJOR100)': 'Invalid code (try MAJOR100)',
  'กรุณาเข้าสู่ระบบก่อนชำระเงิน': 'Please sign in before paying', 'กรุณาเข้าสู่ระบบก่อนดำเนินการจองตั๋ว ตั๋วและ QR จะถูกผูกกับบัญชีของคุณ': 'Please sign in to book. Your ticket and QR will be linked to your account.',

  // ---------- Ticket success / my tickets ----------
  'จองตั๋วภาพยนตร์สำเร็จ!': 'Booking confirmed!', 'แสดง QR Code ด้านล่างที่จุดตรวจตั๋วเพื่อเข้าชมภาพยนตร์ได้ทันที': 'Show the QR code below at the ticket gate to enter.',
  'โรงภาพยนตร์': 'Screen', 'เลขที่นั่ง': 'Seats', 'จำนวนตั๋ว': 'Tickets', 'ใบ': 'tickets', 'คูปองป๊อปคอร์นและเครื่องดื่ม (แลกรับที่จุดจำหน่าย):': 'Popcorn & drink voucher (collect at the counter):',
  'บันทึกตั๋วเป็นรูปภาพ': 'Save ticket as image', 'ดูตั๋วของฉัน (My Tickets)': 'View my tickets', 'ตั๋วของฉัน (My Tickets)': 'My Tickets',
  'ประวัติการจองและ E-Ticket สำหรับสแกนเข้าโรงภาพยนตร์': 'Your bookings and E-Tickets for entry', '+ จองตั๋วเพิ่ม': '+ Book more',
  'ยังไม่มีประวัติการจองตั๋ว': 'No bookings yet', 'เมื่อคุณทำการจองตั๋วภาพยนตร์ ตั๋ว E-Ticket และ QR Code จะถูกบันทึกไว้ที่หน้านี้โดยอัตโนมัติ': 'When you book, your E-Ticket and QR code will appear here automatically.',
  'เลือกชมภาพยนตร์เลย': 'Find a movie', 'กำลังจะถึง': 'Upcoming', 'ดูแล้ว': 'Watched', 'ชำระเงินแล้ว': 'Paid', '● กำลังฉาย': '● Now playing',
  'เปิด QR Code': 'Show QR', 'บันทึกตั๋ว': 'Saved ticket', 'เป็นรูปภาพแล้ว': 'as an image', '✓ ใช้แล้ว': '✓ Used', '🎁 ส่งให้': '🎁 Sent to', '🎁 ของขวัญจาก': '🎁 Gift from',
  'ส่งตั๋วให้': 'Ticket sent to', 'ตั๋วและ QR อยู่ในบัญชีของเพื่อน เพื่อนต้องเข้าสู่ระบบด้วย Gmail นี้จึงจะใช้เข้าโรงได้': "The ticket and QR are in your friend's account — they must sign in with this Gmail to enter.",
  '(คุณจะเห็นเฉพาะรายละเอียดการซื้อ)': '(you only see the purchase details)', 'แจ้งเพื่อนทางอีเมล': 'Tell your friend by email',
  'QR ปลอดภัย · เปลี่ยนใหม่ใน': 'Secure QR · refreshes in', 'วิ': 's', 'เวลาปัจจุบัน': 'Current time', '· ภาพแคปหน้าจอใช้ไม่ได้': '· screenshots will not work',
  'ใช้งานแล้ว': 'Used', 'สแกนเข้าโรงเมื่อ': 'Scanned in at', 'เข้าสู่ระบบเพื่อแสดง QR': 'Sign in to show the QR', 'QR แสดงได้เฉพาะเจ้าของตั๋ว': 'Only the ticket owner can see the QR',
  'ป้องกันการนำตั๋วไปใช้แทน': 'Prevents others from using your ticket', 'ตั๋วนี้เป็นของ': 'This ticket belongs to', 'เจ้าของต้องเข้าสู่ระบบด้วยบัญชีนี้จึงจะเห็น QR': 'The owner must sign in with that account to see the QR',
  'เข้าสู่ระบบเพื่อดู E-Ticket และ QR สำหรับเข้าโรงภาพยนตร์': 'Sign in to see your E-Tickets and entry QR codes',
  'QR เข้าโรงแสดงเฉพาะในบัญชีเจ้าของตั๋ว': 'Entry QR is shown only in the owner account', 'เพื่อความปลอดภัย QR จะเปลี่ยนทุก 30 วินาที': 'For security the QR changes every 30 seconds',
  'กรุณาเปิดเมนู “ตั๋วของฉัน” ที่หน้าโรงภาพยนตร์': 'Please open "My tickets" at the cinema', 'ภาพนี้ใช้เป็นหลักฐานการจองเท่านั้น ไม่สามารถใช้สแกนเข้าโรง': 'This image is proof of booking only and cannot be scanned for entry',
  'รวบรวมภาพยนตร์เรื่องโปรดที่คุณบันทึกไว้ (': 'Movies you saved (', 'เรื่อง)': 'titles)', 'หนังที่เรากดถูกใจ (My Favorites)': 'My Favourites',
  '+ เลือกดูหนังเพิ่มเติม': '+ Browse more movies', 'ออกจากรายการที่ถูกใจแล้ว': 'from favourites', 'ลงในรายการที่ถูกใจแล้ว': 'to favourites',
  'นำ': 'Removed', 'เพิ่ม': 'Added', 'จองตั๋วเรื่องนี้เลย': 'Book this movie',

  // ---------- Search / info / cookie ----------
  'ค้นหาภาพยนตร์ ข่าวสาร หรือโปรโมชั่น...': 'Search movies, news or promotions...', 'ไม่พบผลลัพธ์สำหรับ “': 'No results for “',
  'ลองค้นหาด้วยชื่อเรื่อง นักแสดง ประเภทหนัง หรือโค้ดส่วนลด': 'Try a title, actor, genre or promo code', 'เลือกภาพยนตร์': 'Choose a movie',
  'คัดลอกโค้ด': 'Copy code', 'แล้ว ใช้ได้ในขั้นตอนชำระเงิน': 'copied — use it at checkout', 'จองล่วงหน้าได้สูงสุด 7 วัน': 'Advance booking depends on popularity',
  'จองตั๋วล่วงหน้าได้กี่วัน?': 'How far ahead can I book?', 'ยกเลิกหรือเปลี่ยนรอบได้หรือไม่?': 'Can I cancel or change showtime?',
  'ตั๋วที่ชำระเงินแล้วไม่สามารถยกเลิกหรือเปลี่ยนรอบได้': 'Paid tickets cannot be cancelled or changed', 'ใช้โค้ดส่วนลดอย่างไร?': 'How do I use a promo code?',
  'กรอกโค้ดในขั้นตอนชำระเงิน เช่น POP20 หรือ STUDENT50': 'Enter it at checkout, e.g. POP20 or STUDENT50', 'ต้องพิมพ์ตั๋วหรือไม่?': 'Do I need to print my ticket?',
  'ไม่ต้อง แสดง QR Code จากหน้า “ตั๋วของฉัน” ที่หน้าโรงได้เลย': 'No — just show the QR code from "My tickets" at the cinema', 'การจอง': 'Booking',
  'ที่นั่งจะถูกยืนยันเมื่อชำระเงินสำเร็จเท่านั้น': 'Seats are confirmed only after payment', 'การเข้าชม': 'Entry',
  'กรุณามาถึงก่อนเวลาฉายอย่างน้อย 15 นาที ผู้ชมต้องมีอายุตามเรตของภาพยนตร์': 'Please arrive at least 15 minutes early. Viewers must meet the age rating.',
  'เว็บไซต์สาธิต': 'Demo website', 'เว็บไซต์นี้จัดทำเพื่อการศึกษา ไม่มีการจองหรือตัดเงินจริง': 'This site is for education — no real bookings or charges',
  'ข้อมูลที่จัดเก็บ': 'Data stored', 'ตั๋ว รายการที่ถูกใจ และการตั้งค่าคุกกี้ถูกเก็บไว้ในเบราว์เซอร์ของคุณเท่านั้น': 'Tickets, favourites and cookie settings stay in your browser only',
  'การส่งข้อมูล': 'Data sharing', 'เว็บไซต์นี้ไม่ส่งข้อมูลส่วนตัวหรือข้อมูลบัตรไปยังเซิร์ฟเวอร์ใด ๆ': 'This site never sends personal or card data to any server',
  'การลบข้อมูล': 'Deleting data', 'ล้างข้อมูลเว็บไซต์ (Site data) ในการตั้งค่าเบราว์เซอร์เพื่อลบข้อมูลทั้งหมด': 'Clear site data in your browser settings to remove everything',
  'เว็บไซต์นี้ใช้คุกกี้': 'This website uses cookies', 'เราใช้คุกกี้เพื่อให้เว็บไซต์ทำงานได้อย่างถูกต้อง จดจำการตั้งค่าของคุณ วิเคราะห์การใช้งาน และนำเสนอโปรโมชั่นที่เหมาะกับคุณ': 'We use cookies to make the site work, remember your settings, analyse usage and show relevant promotions.',
  'คุณสามารถเลือกยอมรับทั้งหมด หรือปรับการตั้งค่าได้ตามต้องการ': 'You can accept all or choose what to allow.', 'อ่านนโยบายคุกกี้': 'Read cookie policy',
  'ปฏิเสธทั้งหมด': 'Reject all', 'ยอมรับทั้งหมด': 'Accept all', 'ตั้งค่าความเป็นส่วนตัว': 'Privacy settings', 'บันทึกการตั้งค่า': 'Save settings',
  'เลือกประเภทคุกกี้ที่คุณอนุญาต คุกกี้ที่จำเป็นต้องเปิดไว้เสมอเพื่อให้เว็บไซต์ทำงานได้ คุณเปลี่ยนการตั้งค่าได้ทุกเมื่อผ่านปุ่ม 🍪 มุมซ้ายล่าง': 'Choose which cookies to allow. Necessary cookies are always on. Change this any time with the 🍪 button at the bottom left.',
  'คุกกี้ที่จำเป็น': 'Necessary cookies', 'จำเป็นต่อการทำงานของเว็บไซต์ เช่น ระบบจองตั๋วและความปลอดภัย': 'Needed for booking and security', 'เปิดตลอดเวลา': 'Always on',
  'คุกกี้เพื่อการทำงานของเว็บไซต์': 'Functional cookies', 'จดจำสาขา ภาษา และรายการที่คุณถูกใจ': 'Remember your cinema, language and favourites',
  'คุกกี้เพื่อการวิเคราะห์': 'Analytics cookies', 'เก็บสถิติการใช้งานแบบไม่ระบุตัวตนเพื่อปรับปรุงเว็บไซต์': 'Anonymous usage statistics to improve the site',
  'คุกกี้เพื่อการตลาด': 'Marketing cookies', 'แสดงโปรโมชั่นและข้อเสนอที่ตรงกับความสนใจของคุณ': 'Show promotions that match your interests',
  'นโยบายคุกกี้': 'Cookie policy', 'คุกกี้คืออะไร': 'What are cookies?', 'คุกกี้คือไฟล์ข้อความขนาดเล็กที่ถูกจัดเก็บในเบราว์เซอร์ของคุณเมื่อเข้าชมเว็บไซต์ ช่วยให้เว็บไซต์จดจำการใช้งานและการตั้งค่าของคุณ': 'Cookies are small text files stored in your browser that help a website remember your settings.',
  'ประเภทคุกกี้ที่เราใช้': 'Cookies we use', '— ใช้สำหรับระบบจองตั๋ว ตะกร้าสินค้า และความปลอดภัย ไม่สามารถปิดได้': '— used for booking, cart and security; cannot be turned off',
  '— จดจำสาขาที่เลือก ภาษา และรายการที่ถูกใจ': '— remember your cinema, language and favourites', '— ช่วยให้เราเข้าใจการใช้งานและปรับปรุงเว็บไซต์': '— help us understand usage and improve the site',
  '— ใช้แสดงโปรโมชั่นและโฆษณาที่ตรงกับความสนใจของคุณ': '— show promotions and ads that match your interests', 'ระยะเวลาการจัดเก็บ': 'Retention',
  'การตั้งค่าความยินยอมจะถูกจดจำไว้ 365 วัน หลังจากนั้นระบบจะขอความยินยอมอีกครั้ง': 'Your consent is remembered for 365 days, then we ask again.', 'การจัดการคุกกี้': 'Managing cookies',
  'คุณสามารถเปลี่ยนการตั้งค่าได้ตลอดเวลา หรือลบคุกกี้ได้จากการตั้งค่าเบราว์เซอร์ การปิดคุกกี้บางประเภทอาจทำให้บางฟังก์ชันทำงานได้ไม่เต็มที่': 'You can change settings any time or delete cookies in your browser. Turning some off may limit features.',
  'ไปที่การตั้งค่าคุกกี้': 'Go to cookie settings', 'ยอมรับคุกกี้ทั้งหมดแล้ว': 'All cookies accepted', 'ใช้เฉพาะคุกกี้ที่จำเป็น': 'Necessary cookies only', 'บันทึกการตั้งค่าคุกกี้แล้ว': 'Cookie settings saved',
  'แอปพลิเคชันกำลังจะเปิดให้บริการเร็ว ๆ นี้': 'The app is coming soon',

  // ---------- Auth ----------
  'สร้างบัญชีเพื่อจองตั๋ว รับคูปอง และรีวิวภาพยนตร์': 'Create an account to book, collect coupons and review movies',
  'ยินดีต้อนรับกลับ! เข้าสู่ระบบเพื่อจองตั๋วและดู E-Ticket': 'Welcome back! Sign in to book and see your E-Tickets', 'ชื่อที่แสดง': 'Display name',
  'เช่น สมชาย ใจดี': 'e.g. Alex Smith', 'อีเมล': 'Email', 'รหัสผ่าน': 'Password', 'อย่างน้อย 8 ตัว มีตัวอักษรและตัวเลข': 'At least 8 characters with letters and numbers',
  'รหัสผ่านของคุณ': 'Your password', 'ยืนยันรหัสผ่าน': 'Confirm password', 'พิมพ์รหัสผ่านอีกครั้ง': 'Type your password again', 'สร้างบัญชี': 'Create account',
  'แสดง/ซ่อนรหัสผ่าน': 'Show/hide password', 'เว็บไซต์สาธิต — บัญชีถูกเก็บในเบราว์เซอร์นี้เท่านั้น รหัสผ่านถูกเข้ารหัสแบบ hash ก่อนบันทึก': 'Demo site — accounts are stored in this browser only. Passwords are hashed before saving.',
  'รูปแบบอีเมลไม่ถูกต้อง': 'Invalid email address', 'กรุณากรอกชื่ออย่างน้อย 2 ตัวอักษร': 'Name must be at least 2 characters',
  'รหัสผ่านต้องยาวอย่างน้อย 8 ตัว และมีทั้งตัวอักษรและตัวเลข': 'Password must be 8+ characters with letters and numbers', 'รหัสผ่านทั้งสองช่องไม่ตรงกัน': 'Passwords do not match',
  'อีเมลนี้มีบัญชีอยู่แล้ว กรุณาเข้าสู่ระบบ': 'This email already has an account — please sign in', 'กำลังสร้างบัญชี...': 'Creating account...', 'กำลังตรวจสอบ...': 'Checking...',
  'อีเมลหรือรหัสผ่านไม่ถูกต้อง': 'Incorrect email or password', 'ลองผิดหลายครั้งเกินไป กรุณารอ': 'Too many attempts, please wait', 'วินาที': 'seconds',
  'สมัครสมาชิกสำเร็จ ยินดีต้อนรับคุณ': 'Account created — welcome', 'ยินดีต้อนรับกลับ คุณ': 'Welcome back,', 'ออกจากระบบแล้ว': 'Signed out',

  // ---------- Profile / rewards / ads ----------
  'สมาชิกตั้งแต่': 'Member since', 'ตั๋ว': 'Tickets', 'คูปองที่ใช้ได้': 'Active coupons', 'รีวิว': 'Reviews', 'คูปองของฉัน': 'My coupons',
  'รับคูปองเพิ่ม →': 'Get more coupons →', 'ยังไม่มีคูปอง': 'No coupons yet', 'ความรู้สึกที่ฉันแชร์': 'Feelings I shared',
  'ยังไม่มีรีวิว — เปิดหน้าภาพยนตร์เพื่อแชร์ความรู้สึก': 'No reviews yet — open a movie page to share your thoughts',
  'เข้าสู่ระบบเพื่อดูข้อมูลบัญชี คูปอง และรีวิวของคุณ': 'Sign in to see your account, coupons and reviews',
  'ดูโฆษณา': 'Watch a', 'วินาที รับคูปองอาหารฟรี': '-second ad for a free food coupon', 'รับคูปองอาหารฟรี': 'free food coupon',
  'ดูโฆษณาให้จบตามรอบเวลาที่กำหนด วันละสูงสุด': 'Watch ads to the end during the scheduled rounds, up to', 'ครั้ง คูปองใช้ลดค่าป๊อปคอร์นและเครื่องดื่มเมื่อจองตั๋วออนไลน์ อายุ': 'times a day. Coupons give money off popcorn and drinks with online bookings, valid for',
  'รอบโฆษณาวันนี้': "Today's ad rounds", 'รอบเช้า': 'Morning round', 'รอบบ่าย': 'Afternoon round', 'รอบค่ำ': 'Evening round',
  'ส่วนลดเครื่องดื่ม 20 บาท': '20 THB off drinks', 'ส่วนลดป๊อปคอร์น 30 บาท': '30 THB off popcorn', 'ส่วนลดชุดคอมโบ 50 บาท': '50 THB off combos',
  'เปิดอยู่ · ปิด': 'Open · closes', '✓ รับคูปองแล้ววันนี้': '✓ Collected today', 'เริ่ม': 'Starts', 'หมดเวลาแล้ววันนี้': 'Closed for today',
  '▶ ดูโฆษณารับคูปอง': '▶ Watch ad for coupon', 'รับแล้ว': 'Collected', 'ยังไม่เปิด': 'Not open', 'ใช้ได้': 'Active',
  'เข้าสู่ระบบเพื่อเก็บคูปองไว้ในบัญชีของคุณ': 'Sign in to keep coupons in your account', 'ยังไม่มีคูปอง ดูโฆษณาในรอบที่เปิดอยู่เพื่อรับคูปองแรก': 'No coupons yet — watch an ad in an open round to get your first one',
  '1. ดูให้จบ': '1. Watch to the end', 'ถ้าสลับแท็บหรือแอป โฆษณาจะหยุดและเวลาไม่นับ': 'If you switch tabs or apps, the ad pauses and time stops counting',
  '2. รอบละ 1 คูปองต่อวัน': '2. One coupon per round per day', 'แต่ละรอบให้ส่วนลดต่างกัน เปิดตามเวลาที่กำหนดเท่านั้น': 'Each round has a different reward and opens only at set times',
  '3. ใช้ตอนชำระเงิน': '3. Use at checkout', 'ลดเฉพาะค่าอาหารและเครื่องดื่ม ต้องสั่งอาหารพร้อมตั๋ว': 'Discounts food and drinks only — order food with your tickets',
  'โฆษณา': 'Ad', 'โฆษณาหยุดชั่วคราว': 'Ad paused', 'ต้องเปิดหน้านี้ค้างไว้จนจบจึงจะได้รับคูปอง': 'Keep this page open until the end to get the coupon',
  'รับคูปองใน': 'Coupon in', 'ดูจบแล้ว!': 'Done!', 'ได้รับคูปองแล้ว!': 'Coupon received!', 'ใช้ได้ถึง': 'Valid until',
  'เลือกใช้คูปองได้ในหน้าชำระเงิน (ลดเฉพาะค่าอาหารและเครื่องดื่ม)': 'Pick the coupon at checkout (food and drinks only)', 'เยี่ยมเลย': 'Great!',
  'ป๊อปคอร์นคาราเมลเกลือทะเล รสใหม่!': 'New sea-salt caramel popcorn!', 'น้ำอัดลมรีฟิลฟรีทุกขนาด เฉพาะวันนี้': 'Free soft-drink refills today only',
  'ป๊อปคอร์น + น้ำ 2 แก้ว ราคาพิเศษ': 'Popcorn + 2 drinks at a special price', 'คุณรับคูปองรอบนี้ไปแล้ววันนี้': 'You already collected this round today',
  'เปิดให้ดูเวลา': 'Opens', 'เข้าสู่ระบบเพื่อดูโฆษณาและเก็บคูปองเข้าบัญชีของคุณ': 'Sign in to watch ads and keep coupons in your account',
  'ถ้าปิดตอนนี้จะไม่ได้รับคูปอง ต้องการปิดโฆษณาหรือไม่?': "If you close now you won't get the coupon. Close the ad?",
  'วันละ 3 รอบ: เช้า 10:00 · บ่าย 14:00 · ค่ำ 18:00': '3 rounds a day: 10:00 · 14:00 · 18:00', 'เปิดอยู่ถึง': 'open until', 'รับคูปอง →': 'Get coupon →',
  'ส่วนลด': 'off', 'ใช้แล้ว ·': 'Used ·', 'หมดอายุแล้ว': 'Expired',

  // ---------- Scanner / stock ----------
  'จุดตรวจตั๋ว': 'Ticket gate', 'สำหรับพนักงานหน้าโรง — สแกน E-Ticket เพื่อตรวจสอบและบันทึกการเข้าชม': 'For cinema staff — scan E-Tickets to check and record entry',
  'โหมดสาธิต': 'Demo mode', 'QR เปลี่ยนทุก 30 วิ': 'QR changes every 30 s', 'ภาพแคปหน้าจอหมดอายุเอง': 'Screenshots expire', 'ลายเซ็นดิจิทัล': 'Digital signature',
  'แก้ไขหรือปลอม QR ไม่ได้': 'QR cannot be edited or forged', 'ผูกกับเจ้าของ': 'Tied to the owner', 'แสดง QR ได้เฉพาะบัญชีเจ้าของ': 'Only the owner account can show the QR',
  'สแกนได้ครั้งเดียว': 'Single use', 'สแกนซ้ำจะถูกปฏิเสธ': 'A second scan is rejected', 'สแกนด้วยกล้อง': 'Scan with camera',
  'กด “เปิดกล้อง” แล้วหันกล้องไปที่ QR': 'Press "Open camera" and point it at the QR', 'เปิดกล้อง': 'Open camera', 'ปิดกล้อง': 'Close camera',
  'หรืออัปโหลดรูป QR': 'Or upload a QR image', 'ผลการตรวจจะแสดงที่นี่': 'The result will appear here', 'ทดสอบระบบบนเครื่องเดียว': 'Test on one device',
  'เลือกตั๋วจากเครื่องนี้เพื่อจำลองการสแกน QR สด หรือ QR เก่า (เหมือนลูกค้าส่งภาพแคปหน้าจอมาให้เพื่อน)': 'Pick a ticket on this device to simulate scanning a live QR, or an old one (like a screenshot sent to a friend)',
  'ยังไม่มีตั๋วที่ยังไม่ได้ใช้': 'No unused tickets', 'สแกน QR สด': 'Scan live QR', 'สแกนภาพแคป (5 นาทีก่อน)': 'Scan screenshot (5 min old)',
  'หรือวางรหัส QR (MCT1....)': 'Or paste the QR code (MCT1....)', 'ตรวจ': 'Check', 'ประวัติการสแกนล่าสุด': 'Recent scans', 'ยังไม่มีการสแกน': 'No scans yet',
  'ผ่าน': 'OK', 'ไม่ผ่าน': 'Rejected', 'เข้าชมแล้ว': 'entered', 'อนุญาตให้เข้าชม': 'Entry allowed', 'ไม่อนุญาตให้เข้า': 'Entry denied',
  'ตั๋วถูกต้อง บันทึกการใช้งานแล้ว': 'Valid ticket — entry recorded', 'ที่นั่ง': 'Seats', '· เจ้าของ': '· Owner',
  'QR นี้ไม่ใช่ E-Ticket ของระบบ': 'This QR is not one of our E-Tickets', 'ลายเซ็นดิจิทัลไม่ถูกต้อง — QR ถูกแก้ไขหรือปลอมแปลง': 'Invalid digital signature — the QR was edited or forged',
  'เวลาใน QR ไม่ถูกต้อง': 'Invalid time in QR', 'QR หมดอายุแล้ว (สร้างเมื่อประมาณ': 'QR expired (created about', 'นาทีก่อน) — น่าจะเป็นภาพแคปหน้าจอหรือภาพที่ส่งต่อมา ให้ลูกค้าเปิด QR สดจากบัญชีของตัวเอง': 'min ago) — probably a screenshot or forwarded image. Ask the customer to open the live QR in their own account.',
  'ไม่พบตั๋วรหัส': 'Ticket not found:', 'ในระบบ': '', 'QR ไม่ตรงกับเจ้าของตั๋ว — อาจมีการโอนตั๋วโดยไม่ได้รับอนุญาต': 'QR does not match the ticket owner — possible unauthorised transfer',
  'ตั๋วนี้ถูกสแกนใช้แล้วเมื่อ': 'This ticket was already scanned at', '— ห้ามเข้าซ้ำ': '— no re-entry', 'รอบฉายของตั๋วนี้จบไปแล้ว': 'This showtime has already ended',
  'หมายเหตุ: ยังไม่ถึงเวลาเข้าโรงตามปกติ (ฉาย': 'Note: earlier than normal entry time (show at', 'เบราว์เซอร์นี้ไม่รองรับกล้อง (ต้องเปิดผ่าน https หรือ localhost)': 'This browser has no camera support (needs https or localhost)',
  'โหลดตัวอ่าน QR ไม่สำเร็จ กรุณาเชื่อมต่ออินเทอร์เน็ต': 'Could not load the QR reader — check your internet connection', 'กำลังค้นหา QR...': 'Looking for a QR...',
  'ไม่สามารถเปิดกล้องได้ กรุณาอนุญาตการใช้กล้อง': 'Could not open the camera — please allow camera access', 'กล้องปิดอยู่': 'Camera off', 'โหลดตัวอ่าน QR ไม่สำเร็จ': 'Could not load the QR reader',
  'ไม่พบ QR Code ในรูปนี้': 'No QR code found in this image', 'สต็อกป๊อปคอร์นและเครื่องดื่ม': 'Popcorn & drinks stock',
  'สำหรับพนักงาน · อัปเดตแบบเรียลไทม์ · เติมสินค้าอัตโนมัติทุกวันเวลา 00:00 น.': 'For staff · real-time updates · restocked automatically every day at 00:00',
  'ขายแล้ววันนี้': 'Sold today', 'สินค้าใกล้หมด': 'Low stock', 'สาขา': 'Cinema', 'คงเหลือ': 'Left', 'เติมเต็ม': 'Refill', 'อัปเดตสต็อกแล้ว': 'Stock updated',

  // ---------- Hold / misc ----------
  'รอบ': 'Show', 'เริ่มฉายแล้ว กรุณาเลือกรอบใหม่': 'has started, please choose another showtime', 'รอบที่เลือกไว้ฉายไปแล้ว': 'The selected showtime has passed',
  'เปิดจองแล้ว! กรุณารีเฟรชหน้า': 'Booking is open! Please refresh', 'ข้อมูลจำลอง': 'simulated data',
  'อเวนเจอร์ส: ดูมส์เดย์': 'Avengers: Doomsday',

  'เริ่มต้น': 'From', 'ล้างรายการอาหารแล้ว เพราะเปลี่ยนรอบฉาย': 'Food order cleared because you changed showtime',
  // ---------- Extra words ----------
  'จองตั๋ว': 'Book', 'ชิ้น': 'items', 'รายการ': 'items', 'เวลา': 'at', 'ซีนีเพล็กซ์': 'Cineplex', 'ซีเนอาร์ต': 'CineArt',
  'ซีเนคอนิค': 'CINECONIC', 'เชียงใหม่': 'Chiang Mai', 'รัชโยธิน': 'Ratchayothin', 'เดือน': 'month',

  // ---------- Dates ----------
  'วันนี้': 'Today', 'พรุ่งนี้': 'Tomorrow', 'อา.': 'Sun', 'จ.': 'Mon', 'อ.': 'Tue', 'พ.': 'Wed', 'พฤ.': 'Thu', 'ศ.': 'Fri', 'ส.': 'Sat',
  'อาทิตย์': 'Sunday', 'จันทร์': 'Monday', 'อังคาร': 'Tuesday', 'พุธ': 'Wednesday', 'พฤหัสบดี': 'Thursday', 'ศุกร์': 'Friday', 'เสาร์': 'Saturday',
  'วันอาทิตย์': 'Sunday', 'วันจันทร์': 'Monday', 'วันอังคาร': 'Tuesday', 'วันพุธ': 'Wednesday', 'วันพฤหัสบดี': 'Thursday', 'วันศุกร์': 'Friday', 'วันเสาร์': 'Saturday',
  'ม.ค.': 'Jan', 'ก.พ.': 'Feb', 'มี.ค.': 'Mar', 'เม.ย.': 'Apr', 'พ.ค.': 'May', 'มิ.ย.': 'Jun', 'ก.ค.': 'Jul', 'ส.ค.': 'Aug', 'ก.ย.': 'Sep', 'ต.ค.': 'Oct', 'พ.ย.': 'Nov', 'ธ.ค.': 'Dec',
  'มกราคม': 'January', 'กุมภาพันธ์': 'February', 'มีนาคม': 'March', 'เมษายน': 'April', 'พฤษภาคม': 'May', 'มิถุนายน': 'June',
  'กรกฎาคม': 'July', 'สิงหาคม': 'August', 'กันยายน': 'September', 'ตุลาคม': 'October', 'พฤศจิกายน': 'November', 'ธันวาคม': 'December',
  'เข้าฉายแล้ว': 'Released', 'เข้าฉาย': 'Opens', 'ท ทั่วไป': 'G', 'น 13+': '13+', 'น 15+': '15+', 'น 18+': '18+',
  '| รอบเวลา': '| Show time', '• เวลา': '• Time', 'วันที่ / เวลา': 'Date / time', 'ยอดชำระ': 'Paid', 'ค่าตั๋ว:': 'Tickets:', 'ที่นั่ง:': 'Seats:', '| ที่นั่ง:': '| Seats:',
  'ช่องทางการชำระเงิน': 'Payment', 'สำหรับ': 'for', 'ถึง': 'until', '· ถึง': '· until', 'กำลังจะฉาย': 'Starting'
};

// หน่วยที่ตามหลังตัวเลข เช่น "7 วัน", "20 บาท"
const I18N_UNITS = [
  ['วินาที', 'sec'], ['นาที', 'min'], ['ชม.', 'h'], ['วัน', 'days'], ['บาท', 'THB'], ['ที่นั่ง', 'seats'], ['ที่', 'seats'],
  ['ชิ้น', 'items'], ['ใบ', 'tickets'], ['ครั้ง', 'times'], ['กม.', 'km'], ['เรื่อง', 'movies'], ['รายการ', 'items'], ['น.', '']
];

const i18nPhrases = Object.entries(I18N_DICT)
  .filter(([th]) => th.length >= 5 || /[.]/.test(th))
  .sort((a, b) => b[0].length - a[0].length);
const i18nCache = new Map();
const HAS_THAI = /[\u0E01-\u0E3A\u0E40-\u0E5B]/; // ไม่นับเครื่องหมาย ฿

function translateText(s) {
  if (!s || !HAS_THAI.test(s)) return s;
  if (i18nCache.has(s)) return i18nCache.get(s);
  const lead = s.match(/^\s*/)[0];
  const trail = s.match(/\s*$/)[0];
  const core = s.trim();
  let out = I18N_DICT[core];
  if (out == null) {
    out = core;
    for (const [th, en] of i18nPhrases) {
      if (out.includes(th)) out = out.split(th).join(` ${en} `);
      if (!HAS_THAI.test(out)) break;
    }
    // ตัวเลข + หน่วย
    out = out.replace(/อีก\s*(\d)/g, 'in $1');
    I18N_UNITS.forEach(([th, en]) => {
      out = out.replace(new RegExp(`(\\d[\\d,.]*)\\s*${th.replace('.', '\\.')}`, 'g'), en ? `$1 ${en}` : '$1');
    });
    // คำสั้นที่เหลือ (ตรงตัวทั้งคำ)
    out = out.split(/(\s+)/).map(w => I18N_DICT[w] != null ? I18N_DICT[w] : w).join('');
    out = out.replace(/\b(25[5-9]\d)\b/g, (y) => String(Number(y) - 543));
    out = out.replace(/\s{2,}/g, ' ').replace(/\s+([),.:!?·%])/g, '$1').replace(/([(“])\s+/g, '$1').trim();
  }
  const result = lead + out + trail;
  i18nCache.set(s, result);
  i18nCache.set(result, result);
  return result;
}

const I18N_ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
function translateNode(root) {
  if (!root) return;
  if (root.nodeType === 3) {
    if (root.parentElement && root.parentElement.closest('[data-no-i18n]')) return;
    const v = root.nodeValue;
    if (HAS_THAI.test(v)) { const t = translateText(v); if (t !== v) root.nodeValue = t; }
    return;
  }
  if (root.nodeType === 1 && root.closest && root.closest('[data-no-i18n]')) return;
  if (root.nodeType !== 1 || root.tagName === 'SCRIPT' || root.tagName === 'STYLE' || root.tagName === 'TEXTAREA') return;
  I18N_ATTRS.forEach(a => {
    const v = root.getAttribute && root.getAttribute(a);
    if (v && HAS_THAI.test(v)) { const t = translateText(v); if (t !== v) root.setAttribute(a, t); }
  });
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
    acceptNode: n => (n.nodeType === 1 && (n.hasAttribute('data-no-i18n') || n.tagName === 'SCRIPT' || n.tagName === 'STYLE' || n.tagName === 'TEXTAREA')) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
  });
  let n;
  while ((n = walker.nextNode())) {
    if (n.nodeType === 3) {
      if (HAS_THAI.test(n.nodeValue)) { const t = translateText(n.nodeValue); if (t !== n.nodeValue) n.nodeValue = t; }
    } else {
      I18N_ATTRS.forEach(a => { const v = n.getAttribute(a); if (v && HAS_THAI.test(v)) { const t = translateText(v); if (t !== v) n.setAttribute(a, t); } });
    }
  }
}

function setLanguage(lang) {
  try { localStorage.setItem('mc_lang', lang); } catch (e) { /* ignore */ }
  location.reload();
}

function injectLangToggle() {
  const nav = document.querySelector('header nav');
  if (!nav || document.getElementById('lang-toggle')) return;
  const btn = document.createElement('button');
  btn.id = 'lang-toggle';
  btn.type = 'button';
  btn.className = 'flex items-center gap-1 px-2.5 py-2 rounded-full text-xs font-bold border bg-white/5 text-neutral-200 border-white/15 hover:border-[#D4AF37]/60';
  btn.setAttribute('aria-label', LANG === 'en' ? 'เปลี่ยนเป็นภาษาไทย' : 'Switch to English');
  btn.innerHTML = `<i data-lucide="globe" class="w-4 h-4"></i><span>${LANG === 'en' ? 'TH' : 'EN'}</span>`;
  btn.onclick = () => setLanguage(LANG === 'en' ? 'th' : 'en');
  nav.insertBefore(btn, document.getElementById('auth-slot'));
  if (window.lucide) lucide.createIcons();
}

if (LANG === 'en') {
  document.documentElement.lang = 'en';
  // ป้ายวันที่ในข้อมูลหนัง
  const titleCase = (t) => t.toLowerCase().replace(/(^|[\s:(\-])([a-z])/g, (_, a, b) => a + b.toUpperCase());
  MOVIES_DATA.forEach(m => { m.releaseDate = translateText(m.releaseDate); m.titleTh = titleCase(m.title); });
  DATES_DATA.forEach(d => { d.dayName = translateText(d.dayName); d.month = translateText(d.month); d.fullDate = translateText(d.fullDate).replace(/\b(25[5-9]\d)\b/, (y) => String(Number(y) - 543)); });
  // แปลข้อความที่เพิ่มเข้ามาใหม่แบบเรียลไทม์
  let pending = new Set();
  let scheduled = false;
  let burst = 0;
  const flush = () => {
    scheduled = false;
    const batch = pending; pending = new Set();
    if (++burst > 50) { setTimeout(() => { burst = 0; }, 100); return; } // กันวนซ้ำไม่รู้จบ
    batch.forEach(n => n.isConnected && translateNode(n));
    setTimeout(() => { burst = 0; }, 0);
  };
  const mo = new MutationObserver(muts => {
    muts.forEach(m => {
      if (m.type === 'characterData') pending.add(m.target);
      else if (m.type === 'attributes') pending.add(m.target);
      else m.addedNodes.forEach(n => pending.add(n));
    });
    if (!scheduled) { scheduled = true; Promise.resolve().then(flush); }
  });
  mo.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: I18N_ATTRS });
  const _confirm = window.confirm.bind(window);
  window.confirm = (msg) => _confirm(translateText(String(msg)));
  window.addEventListener('DOMContentLoaded', () => { translateNode(document.body); document.title = translateText(document.title); });
}
injectLangToggle();
