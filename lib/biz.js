// Shelves for businesses: restaurants, coaching centres, decorators and so on.
// place: the picture itself is the subject (a hall, a classroom), so the visitor may add a photo of the place instead of a product.
// s: scenes [key, Bangla name, English name, where the product stands, scene]. more: scenes borrowed from other shelves.
// w: words [small, headline, line, the same in English, price, old price, sample cut-out].
// fit: which words suit each scene. g: words with a cut-out for the graphic designs of a place.
const W=t=>t.trim().split('\n').map(x=>x.split('|'));
export const BIZ={
rest:{bn:'রেস্টুরেন্ট',en:'Restaurants',more:['kacchi','burger','cooker','hariborton','borof','badam'],s:[['dhaba','ইটের দেয়ালের রেস্টুরেন্ট','Brick wall diner','r','a cosy restaurant table of dark wood in front of a warm red brick wall with hanging bulbs, softly blurred'],['tandur','তন্দুরের আঁচ','Tandoor glow','l','a dark stone counter beside a glowing clay tandoor oven with flying sparks, deep shadows'],['chhadr','ছাদের রেস্টুরেন্ট','Rooftop dining','b','a rooftop restaurant table at night with fairy lights and a blurred city skyline'],['shada','সাদা টেবিল','White table','r','a bright white marble restaurant table with fresh herbs, lemon and a linen napkin at the edge, daylight']],
w:W(`আজকের স্পেশাল|চিকেন বিরিয়ানি হাফ প্লেট|সালাদ আর বোরহানি সাথে|Special today|Chicken biryani, half plate|With salad and borhani|220|260|r1
চাইনিজ সেট মেনু|দুজনের পেট ভরা খাবার|ফ্রাইড রাইস, চিকেন, সবজি আর স্যুপ|Chinese set menu|A full meal for two|Fried rice, chicken, vegetables and soup|690|850|r2
কাঠকয়লায় সেঁকা|গরম গরম কাবাব প্ল্যাটার|সাথে নান আর পুদিনার চাটনি|From the charcoal|Hot kebab platter|With naan and mint chutney|550|650|r3
চিজে ভরা|12 ইঞ্চি পিৎজা|একটি কিনলে ড্রিংক ফ্রি|Full of cheese|12 inch pizza|Buy one, the drink is free|590|750|r4
দুপুরের খাবার|ভাত, ভর্তা আর ইলিশ|অফিসে অফিসে ডেলিভারি|Lunch box|Rice, bhorta and hilsa|Delivered to your office|280||r5
সন্ধ্যার আড্ডা|মচমচে ফ্রাইড চিকেন বাকেট|8 পিস, সাথে সস|Evening hangout|Crispy fried chicken bucket|8 pieces with dip|640|760|r6`)},
cake:{bn:'কেক ও বেকারি',en:'Cakes and bakery',more:['cake','khabar','marbel','baranda'],s:[['chocho','চকলেটের ধারা','Chocolate drip','l','a rich dark chocolate brown studio with a smooth ribbon of melted chocolate and cocoa powder on a wooden board'],['beker','ভোরের বেকারি','Morning bakery','r','a rustic bakery counter with flour dust, wheat ears and a warm oven glow blurred behind'],['jonmo','জন্মদিনের আলো','Birthday lights','b','a party table with golden bokeh lights, colourful balloons and confetti, blurred'],['strob','স্ট্রবেরি গোলাপি','Strawberry pink','r','a clean soft pink studio with fresh strawberries and white cream swirls at the edge']],
w:W(`হোমমেড কেক|চকলেটে ডোবা জন্মদিন|2 পাউন্ড, নাম লিখে দিই|Homemade cake|A birthday dipped in chocolate|2 pounds, with the name on top|1,100|1,300|k1
বিয়ের কেক|তিন তলা স্বপ্নের কেক|হল পর্যন্ত পৌঁছে সাজিয়ে দিই|Wedding cake|Three tiers of a dream|Delivered and set up at the hall|8,500|9,500|k2
কাপকেক বক্স|এক বক্সে ছয় স্বাদ|উপহারের ফিতাসহ|Cupcake box|Six flavours in one box|With a gift ribbon|480|560|k3
বাচ্চার জন্মদিন|পছন্দের থিমে কেক|ছবি পাঠান, সেভাবেই বানাই|Kids birthday|A cake in their theme|Send a picture, we make it|1,600||k4
টাটকা বেক করা|সকালের নরম পাউরুটি|প্রিজারভেটিভ ছাড়া|Freshly baked|Soft bread every morning|No preservatives|90||k5
বিকেলের নাস্তা|ক্রিমি পেস্ট্রি|চারটি কিনলে একটি ফ্রি|Afternoon treat|Creamy pastries|Buy four, get one free|120|150|k6`)},
furn:{bn:'ফার্নিচার',en:'Furniture',more:['sofa','porda','jharu','diary','balti'],s:[['boshar','রোদেলা বসার ঘর','Sunny living room','r','an empty elegant living room with a cream wall, large window light and an oak floor'],['shobar','শান্ত শোবার ঘর','Calm bedroom','b','an empty modern bedroom corner with a taupe panelled wall, soft lamp light and a rug'],['khabart','খাবার ঘর','Dining room','l','an empty bright dining room with a pendant lamp, a sage green wall and a wooden floor'],['karkhana','কাঠের কারখানা','Wood workshop','r','a carpenter workshop with stacked teak planks, wood shavings on the floor and warm light, blurred']],
w:W(`সেগুন কাঠের খাট|ঘুম হোক রাজার মতো|ডাবল সাইজ, 10 বছরের ওয়ারেন্টি|Teak bed|Sleep like a king|Double size, 10 year warranty|32,000|38,000|f1
ডাইনিং সেট|ছয়জনের এক টেবিল|টেবিল আর 6টি চেয়ার|Dining set|One table for six|Table and 6 chairs|28,500|33,000|f2
আলমারি|সব কাপড় এক জায়গায়|তিন পাল্লা, ভেতরে লকার|Wardrobe|All your clothes in one place|Three doors with a locker inside|26,000|30,000|f3
এল শেপ সোফা|পুরো পরিবার একসাথে|নিজের পছন্দের কাপড়ে|L-shaped sofa|Room for the whole family|In the fabric you choose|42,000|48,000|f4
অফিস চেয়ার|পিঠ থাকুক আরামে|উঁচু নিচু করা যায়|Office chair|Be kind to your back|Height adjustable|7,500|9,000|f5
ড্রেসিং টেবিল|আয়নার সামনে নিজের সময়|মাপমতো বানিয়ে দিই|Dressing table|Your time at the mirror|Made to your size|14,500||f6`)},
coach:{bn:'কোচিং সেন্টার',en:'Coaching centres',place:1,g:[[0,'c1'],[1,'c2'],[2,'c3'],[3,'c1'],[4,'c4'],[5,'c2']],s:[['klas','ক্লাসরুম','Classroom','b','a clean modern empty classroom with rows of desks, a big blank whiteboard and daylight from tall windows'],['library','লাইব্রেরি','Library','b','a quiet library aisle with tall wooden bookshelves and warm reading lamps, one open book on a table'],['raatpora','রাতের পড়া','Night study','b','a study desk at night with a warm lamp, open notebooks and a globe, a dark blue window behind'],['boardw','চকবোর্ড','Chalkboard','b','an empty dark green chalkboard wall with a wooden tray of chalk and a stack of books at the bottom edge']],
w:W(`ভর্তি চলছে|এসএসসি 2027 ব্যাচ|সপ্তাহে 5 দিন, প্রতি মাসে মডেল টেস্ট|Admission open|SSC 2027 batch|5 days a week, a model test every month|1,500|2,000
বিশ্ববিদ্যালয় ভর্তি|স্বপ্নের ক্যাম্পাস এবার|লেকচার শিট আর লাইভ ক্লাস|University admission|Your dream campus, this year|Lecture sheets and live classes|8,000|10,000
স্পোকেন ইংলিশ|তিন মাসে সাবলীল ইংরেজি|প্রতি ব্যাচে মাত্র 20 জন|Spoken English|Fluent in three months|Only 20 students a batch|3,500|4,500
ফ্রি ক্লাস|প্রথম ক্লাস করে দেখুন|ভালো লাগলে তবেই ভর্তি|Free class|Try the first class|Join only if you like it||
বিজ্ঞান ও গণিত|কঠিন অঙ্ক এখন সহজ|ক্লাস 8 থেকে 12|Science and maths|Hard maths made easy|Class 8 to 12|1,200|
আইইএলটিএস|লক্ষ্য হোক ব্যান্ড 7|সপ্তাহে একটি মক টেস্ট|IELTS|Aim for band 7|One mock test every week|7,500|9,000`)},
school:{bn:'স্কুল ও মাদ্রাসা',en:'Schools',place:1,g:[[0,'c5'],[1,'c1'],[4,'c3'],[3,'c6'],[5,'c5'],[2,'c1']],fit:[[0,1,3],[0,1,5],[1,4],[2,1,0]],s:[['mathh','স্কুলের মাঠ','School field','b','a cheerful school building with a green playing field under a blue morning sky, empty'],['rongin','রঙিন ক্লাসরুম','Colourful classroom','b','a bright kindergarten classroom with small colourful chairs, paper crafts and blocks, empty'],['biggan','বিজ্ঞানাগার','Science lab','b','a school science lab with microscopes, glass flasks and a clean bench, daylight, empty'],['madrasa','শান্ত আঙিনা','Quiet courtyard','b','a calm white arched school courtyard with a garden and wooden book stands, soft morning light, empty']],
w:W(`ভর্তি চলছে 2027|শিশুর প্রথম স্কুল|প্লে থেকে পঞ্চম শ্রেণি|Admission 2027|Your child's first school|Play group to class five||
নতুন শিক্ষাবর্ষ|পড়া হোক আনন্দে|প্রতি ক্লাসে 25 জন শিক্ষার্থী|New school year|Learning with joy|25 students in a class||
হিফজ ও সাধারণ শিক্ষা|দ্বীন আর দুনিয়া একসাথে|আবাসিক ও অনাবাসিক|Hifz and general|Faith and knowledge together|Boarding and day||
বার্ষিক ক্রীড়া|মাঠে নামার দিন|অভিভাবকদের আমন্ত্রণ|Annual sports|A day on the field|Parents are invited||
বিজ্ঞান মেলা|ছোট হাতে বড় আবিষ্কার|সবার জন্য খোলা|Science fair|Big ideas, small hands|Open to everyone||
ডে কেয়ার|অফিসে থাকুন নিশ্চিন্তে|সকাল 8টা থেকে সন্ধ্যা 6টা|Day care|Work without worry|8 am to 6 pm|6,000|`)},
decor:{bn:'ডেকোরেশন ও ইভেন্ট',en:'Decoration and events',place:1,g:[[0,'d2'],[1,'d1'],[2,'d3'],[3,'d3'],[4,'d2'],[5,'d1']],fit:[[0],[1,3],[2],[3,4]],s:[['gaye','হলুদের মঞ্চ','Holud stage','b','a holud ceremony stage with marigold garlands, yellow drapes, brass pots and a low wooden seat, empty'],['biyem','বিয়ের মঞ্চ','Wedding stage','b','a grand wedding stage with white and pink flowers, a golden sofa and crystal chandeliers, empty'],['ballun','বেলুনের সাজ','Balloon arch','b','a birthday backdrop with a pastel balloon arch, a round plain board and a small cake table, empty'],['hall','আলোর হলরুম','Hall of lights','b','a decorated banquet hall with round tables, fairy lights and candles, empty']],
w:W(`গায়ে হলুদ|হলুদ সাজুক গাঁদা ফুলে|মঞ্চ, গেট আর আলোকসজ্জা|Holud ceremony|A holud full of marigolds|Stage, gate and lights|18,000|22,000
বিয়ের ডেকোরেশন|স্বপ্নের মঞ্চ আপনার|ফুল থেকে লাইট, সব আমরা|Wedding decoration|The stage you dreamed of|From flowers to lights|45,000|55,000
জন্মদিনের সাজ|বেলুনে বেলুনে জন্মদিন|বাসায় গিয়ে সাজিয়ে দিই|Birthday decor|A birthday full of balloons|We come and set it up|4,500|5,500
ইভেন্ট ম্যানেজমেন্ট|অনুষ্ঠান আপনার, চিন্তা আমাদের|খাবার, সাউন্ড, ফটোগ্রাফি|Event management|Your event, our worry|Food, sound and photography||
কর্পোরেট ইভেন্ট|গোছানো আয়োজন, সময়মতো|সেমিনার, লঞ্চ আর গালা নাইট|Corporate events|Neat and on time|Seminars, launches and gala nights||
ফুলের দোকান|তাজা ফুলে মন জয়|একই দিনে ডেলিভারি|Flower shop|Win hearts with fresh flowers|Same day delivery|650|`)},
salon:{bn:'পার্লার ও সেলুন',en:'Salon and parlour',place:1,g:[[0,'l1'],[2,'l2'],[4,'l3'],[3,'l2'],[1,'l3'],[5,'l1']],fit:[[2,1],[4,1],[3],[0,5]],s:[['parlar','সাজঘর','Beauty room','b','an elegant beauty parlour with lit mirrors, blush chairs and flowers, empty'],['spa','স্পা','Spa','b','a calm spa room with rolled white towels, candles, orchids and hot stones, soft light'],['barber','জেন্টস সেলুন','Barber shop','b','a classic barber shop with a leather chair, dark wood and warm bulbs, empty'],['mehdir','কনে সাজ','Bridal corner','b','a bridal makeup corner with a gold mirror, red velvet stool, jewellery tray and flowers, empty']],
w:W(`বউ সাজ|আপনার দিন, আপনার সাজ|মেকআপ, চুল আর শাড়ি পরানো|Bridal makeup|Your day, your look|Makeup, hair and saree draping|12,000|15,000
ফেসিয়াল অফার|ত্বকে ফিরুক ঝলমলে ভাব|অভিজ্ঞ বিউটিশিয়ান|Facial offer|Bring back the glow|Experienced beauticians|1,200|1,800
হেয়ার কাট ও কালার|নতুন চুলে নতুন আপনি|পরামর্শ ফ্রি|Hair cut and colour|New hair, new you|Free advice|2,500|3,200
জেন্টস গ্রুমিং|পরিপাটি থাকুন প্রতিদিন|চুল, দাড়ি আর হেড ম্যাসাজ|Men's grooming|Look sharp every day|Hair, beard and head massage|350|450
স্পা প্যাকেজ|এক ঘণ্টা শুধু নিজের|আগে বুকিং দিন|Spa package|One hour just for you|Book ahead|2,800|3,500
ঈদ অফার|মেহেদি আর ম্যানিকিওর একসাথে|চাঁদরাত পর্যন্ত খোলা|Eid offer|Mehndi and manicure together|Open until the night before Eid|850|1,100`)},
gym:{bn:'জিম ও ফিটনেস',en:'Gym and fitness',place:1,g:[[0,'g1'],[2,'g2'],[4,'g3'],[3,'g1'],[1,'g2'],[5,'g3']],fit:[[0,3,5],[2,1],[5,3],[4,0]],s:[['jim','জিমের আলো','Gym lights','b','a modern dark gym with rows of dumbbells and dramatic red strip lights, empty'],['yoga','যোগব্যায়ামের ঘর','Yoga room','b','a bright yoga studio with rolled mats, plants and a wooden floor, morning light, empty'],['dour','ভোরের দৌড়','Morning track','b','an empty running track at sunrise with long shadows and light fog'],['boxing','বক্সিং রিং','Boxing ring','b','a boxing gym with a hanging heavy bag and a spotlight, moody, empty']],
w:W(`ভর্তি ফি ফ্রি|আজ থেকেই শুরু হোক|ট্রেইনারসহ মাসিক প্যাকেজ|No joining fee|Start today|Monthly plan with a trainer|1,500|2,500
নারীদের আলাদা সময়|নিজের জন্য এক ঘণ্টা|নারী ট্রেইনার আছে|Ladies only hours|One hour for yourself|With a female trainer|2,000|
যোগব্যায়াম|মন শান্ত, শরীর হালকা|সপ্তাহে 3 দিন সকালে|Yoga class|Calm mind, light body|3 mornings a week|1,800|2,200
তিন মাসের প্যাকেজ|শক্তি বাড়ুক ধাপে ধাপে|নিজের মতো রুটিন|Three month plan|Stronger, step by step|A routine made for you|4,000|5,400
বক্সিং ক্লাস|ঘাম ঝরুক, সাহস বাড়ুক|নতুনদের জন্য ব্যাচ|Boxing class|Sweat more, fear less|A batch for beginners|2,500|
ফ্রি ট্রায়াল|এক দিন এসে দেখুন|কোনো টাকা লাগবে না|Free trial|Come for one day|Nothing to pay||`)},
clinic:{bn:'ডাক্তার ও ক্লিনিক',en:'Doctors and clinics',place:1,g:[[0,'m1'],[1,'m2'],[2,'m3'],[5,'m1'],[4,'m1']],fit:[[0,5,4],[1],[3],[2]],s:[['chember','চেম্বার','Doctor chamber','b','a clean modern doctor office with a white desk, plants and soft daylight, empty'],['dental','ডেন্টাল চেয়ার','Dental chair','b','a bright dental clinic with a modern dental chair and light blue tones, empty'],['pharma','ফার্মেসি','Pharmacy','b','a tidy pharmacy with white shelves of plain boxes and a clean counter, blurred, empty'],['labt','ল্যাব','Diagnostic lab','b','a diagnostic laboratory bench with a microscope and test tubes, cool clean light, empty']],
w:W(`সিরিয়াল নিন|বিশেষজ্ঞ ডাক্তার এখন কাছেই|প্রতিদিন বিকেল 5টা থেকে|Book a visit|Specialists close to home|Every day from 5 pm|800|
ডেন্টাল কেয়ার|হাসুন মন খুলে|দাঁতের চেকআপ ও স্কেলিং|Dental care|Smile without worry|Check-up and scaling|1,200|1,500
ডায়াগনস্টিক সেন্টার|রিপোর্ট পান সময়মতো|বাসা থেকে নমুনা সংগ্রহ|Diagnostic centre|Reports on time|Home sample collection||
ফার্মেসি|ওষুধ পৌঁছে যাবে ঘরে|রাত 12টা পর্যন্ত খোলা|Pharmacy|Medicine at your door|Open until midnight||
চোখের চেকআপ|চশমা লাগবে কিনা জানুন|কম্পিউটারে পরীক্ষা|Eye check-up|Do you need glasses?|Computer eye test|300|500
শিশু বিশেষজ্ঞ|ছোটদের জন্য আলাদা যত্ন|শুক্রবারও খোলা|Child specialist|Special care for little ones|Open on Fridays|700|`)},
flat:{bn:'ফ্ল্যাট ও প্রপার্টি',en:'Property',place:1,g:[[0,'p3'],[2,'p1'],[3,'p2'],[1,'p3'],[5,'p1']],fit:[[0,1,5],[3,0],[2,5],[4]],s:[['bhaban','নতুন ভবন','New building','b','a modern ten storey apartment building with balconies and trees, golden hour, clear sky'],['drawing','সাজানো ড্রয়িংরুম','Furnished room','b','a bright furnished apartment living room with big windows and a city view, empty'],['jomi','সবুজ প্লট','Green plot','b','a wide green land plot with small boundary posts and a road, blue sky, trees far away'],['dokan','দোকান ভাড়া','Shop front','b','a clean empty shop front with glass doors and a plain blank signboard on a city street at dusk']],
w:W(`ফ্ল্যাট বিক্রি|নিজের ঠিকানা এবার হোক|3 বেড, 1,350 বর্গফুট|Flat for sale|An address of your own|3 beds, 1,350 square feet||
বুকিং চলছে|দক্ষিণমুখী নতুন ফ্ল্যাট|সহজ কিস্তিতে|Booking open|New south facing flats|Easy instalments||
প্লট বিক্রি|আজকের জমি, কালকের বাড়ি|রাস্তার পাশে, কাগজপত্র পরিষ্কার|Plots for sale|Land today, home tomorrow|By the road, papers clear||
ফ্ল্যাট ভাড়া|পরিবারের জন্য খোলামেলা বাসা|লিফট, গ্যারেজ ও জেনারেটর|Flat to rent|An airy home for family|Lift, garage and generator|22,000|
দোকান ভাড়া|ব্যস্ত রাস্তায় আপনার দোকান|এখনই উঠতে পারবেন|Shop to rent|Your shop on a busy road|Ready to move in|30,000|
জমি শেয়ার|কয়েকজন মিলে এক বাড়ি|কম খরচে নিজের ফ্ল্যাট|Land share|Build one house together|Your own flat for less||`)},
car:{bn:'গাড়ি ও বাইক',en:'Cars and bikes',s:[['showr','শোরুম','Showroom','b','an empty glossy car showroom floor with soft ceiling light panels, dark elegant walls'],['shohor','শহরের রাত','City night','b','an empty wet city road at night with blurred lights and reflections'],['pahari','পাহাড়ি পথ','Mountain road','b','an empty asphalt mountain road at sunrise with green hills, low camera'],['garage','গ্যারেজ','Garage','b','a clean professional car workshop with tool wall and bright lamps, empty floor']],
w:W(`রিকন্ডিশন গাড়ি|পরিবারের প্রথম গাড়ি|ব্যাংক লোনের সুবিধা|Reconditioned car|The first family car|Bank loan available|18,50,000||v1
নতুন মোটরসাইকেল|রাস্তায় নামুন নিজের মতো|150 সিসি, 2 বছরের ওয়ারেন্টি|New motorcycle|Ride it your way|150 cc, 2 year warranty|2,15,000|2,30,000|v2
স্কুটার|অফিস যাওয়া সহজ|ব্যাটারিতে চলে, খরচ কম|Scooter|An easier ride to work|Electric, costs little|95,000||v3
গাড়ি সার্ভিসিং|গাড়ি থাকুক নতুনের মতো|ওয়াশ, অয়েল চেঞ্জ ও চেকআপ|Car servicing|Keep it like new|Wash, oil change and check-up|1,500|2,000|v4
হেলমেট|মাথা আগে, স্টাইলও থাকুক|সার্টিফায়েড, ভেতরে নরম প্যাড|Helmets|Safety first, style too|Certified, soft padding|2,200|2,800|v5
টায়ার ও ব্যাটারি|পথে যেন না থামে|ফিটিং ফ্রি|Tyres and batteries|Never stop on the way|Free fitting|6,500||v6`)},
serv:{bn:'ঘরের সার্ভিস',en:'Home services',place:1,g:[[0,'h1'],[1,'h2'],[3,'h3']],fit:[[1,4],[0],[3],[2,5]],s:[['jhokjhok','ঝকঝকে ঘর','Spotless home','b','a spotless bright living room with a shining floor and fresh flowers, empty'],['acghor','ঠান্ডা ঘর','Cool room','b','a cool light blue bedroom with a white wall mounted air conditioner and soft curtains, empty'],['rongg','নতুন রং','Fresh paint','b','a room being painted with a half painted teal wall, a ladder and paint buckets, empty'],['jontro','যন্ত্রপাতির টেবিল','Tool bench','b','a neat wooden workbench with hand tools hanging on the wall, warm light']],
w:W(`এসি সার্ভিসিং|গরমের আগেই ঠান্ডা থাকুন|গ্যাস চেক ও পুরো ক্লিনিং|AC servicing|Stay cool before summer|Gas check and full cleaning|800|1,200
বাসা পরিষ্কার|ঘর ঝকঝকে, ছুটির দিন আপনার|প্রশিক্ষিত টিম, নিজস্ব সরঞ্জাম|Home cleaning|A clean home, a free holiday|Trained team with own tools|2,500|3,200
ইলেকট্রিশিয়ান|এক কলেই মিস্ত্রি হাজির|কাজ শেষে টাকা|Electrician|One call and we are there|Pay after the work|300|
রঙের কাজ|দেয়ালে নতুন জীবন|মাপ ও পরামর্শ ফ্রি|Painting|New life for your walls|Free measurement and advice||
বাসা বদল|জিনিস যাবে যত্ন করে|প্যাকিং, গাড়ি আর লোকজনসহ|House shifting|Moved with care|Packing, truck and people|6,000|7,500
প্লাম্বার|পানির লাইন ঠিক আজই|দিনে রাতে যেকোনো সময়|Plumber|Fix the leak today|Any time, day or night|400|`)}};
export const PLACE=new Set(['travel',...Object.keys(BIZ).filter(k=>BIZ[k].place)]);
