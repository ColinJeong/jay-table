// Each lunch entry: rice, soup, main, side, kimchi, dessert. Categories reflect dishes, not allergen traces.
const MENUS = {
1:{am:'소고기무채소죽', lunch:['백미밥','배추당면국','돈육간장불고기','애호박당근볶음','깍두기','과일'], cats:['rice','other','meat','other','other','other'],snack:['전통백설기','파스퇴르무항생제요구르트'],sc:'other'},
2:{am:'달걀청경채죽',lunch:['백미밥','감자미역국','로제미트볼조림','브로컬리단감무침','배추김치','오곡크리스피롤'],cats:['rice','other','meat','other','other','other'],snack:['찹쌀꽈배기도너츠','파스퇴르우유(딸기)'],sc:'other'},
3:{am:'파스퇴르우유',lunch:['백미밥','소고기두부국','순살삼치데리야끼조림','저염참깨시금치무침','깍두기','짜요짜요'],cats:['rice','meat','fish','other','other','other'],snack:['찐갈비만두','옥수수차'],sc:'meat'},
4:{am:'끓인누룽지죽',lunch:['표고버섯영양밥','호박수제비국','치즈달걀찜','김자반볶음','새콤하얀무생채','과일'],cats:['other','other','other','other','other','other'],snack:['꿀호떡','뽀로로홍삼쏙쏙'],sc:'other',note:'지구사랑밥상'},
7:{am:'파스퇴르우유',lunch:['백미밥','어린이콩나물김칫국','훈제오리채소볶음','깍둑감자간장조림','어린이백김치','뽀로로요구르트'],cats:['rice','other','meat','other','other','other'],snack:['해물부추전','보리차'],sc:'other'},
8:{am:'참치양배추죽',lunch:['백미밥','황태무챗국','돈육찹스테이크','가을과일마카로니샐러드','배추김치','스트링치즈'],cats:['rice','fish','meat','other','other','other'],snack:['고구마맛탕','파스퇴르무항생제요구르트'],sc:'other'},
9:{am:'닭살시금치당근죽',lunch:['찹쌀현미밥','팽이버섯된장국','카레맛흰살생선전','가지어묵데리야끼조림','깍두기','저당과일(사과)'],cats:['rice','other','fish','other','other','other'],snack:['햄치즈잼샌드위치','파스퇴르우유(바나나)'],sc:'meat',note:'당을 줄인 밥상'},
10:{am:'파스퇴르우유',lunch:['백미밥','감자양파국','오징어콩나물불고기','빵가루두부카츠+소스','배추김치','플레인요플레'],cats:['rice','other','other','other','other','other'],snack:['잔멸치김가루주먹밥','보리차'],sc:'fish'},
11:{am:'애호박버섯죽',lunch:['알새우자장덮밥','유부맑은국','군만두튀김','단짠돈채우엉조림','새콤하얀무생채','과일'],cats:['other','other','meat','meat','other','other'],snack:['크로와상+딸기쨈','마시는샤인머스캣'],sc:'other'},
14:{am:'파스퇴르우유',lunch:['백미밥','배추미소된장국','닭살새송이볶음','참나물숙주무침','깍두기','뽀로로요구르트'],cats:['rice','other','meat','other','other','other'],snack:['잔치국수','깍두기'],sc:'other'},
15:{am:'삼색채소죽(감자, 애호박, 당근)',lunch:['백미밥','바지락살부추국','돈육청경채볶음','볼어묵고구마조림','배추김치','과일'],cats:['rice','other','meat','other','other','other'],snack:['흰절편','파스퇴르무항생제요구르트'],sc:'other'},
16:{am:'어린이 배도라지즙',lunch:['찹쌀팥밥','소고기미역국','수제함박스테이크+소스','자른방울토마토게맛살 콘샐러드','깍두기','생일도너츠'],cats:['rice','meat','meat','other','other','other'],snack:['핫도그+케찹','파스퇴르우유(딸기)'],sc:'meat',note:'생일축하'},
17:{am:'파스퇴르우유',lunch:['백미밥','어린이육개장','시금치새우전','메추리알연근장조림','배추김치','짜요짜요'],cats:['rice','meat','other','other','other','other'],snack:['무짜장떡볶이','옥수수차'],sc:'other'},
18:{am:'브로콜리치즈죽',lunch:['소고기필라프','유부채맑은국','짜조튀김','진미채마요무침','새콤하얀무생채','과일'],cats:['meat','other','other','other','other','other'],snack:['밀크롱스틱빵','마시는제주한라봉봉'],sc:'other'},
21:{am:'파스퇴르우유',lunch:['찹쌀밥','오징어뭇국','과일양념소불고기','단배추나물무침','깍두기','뽀로로요구르트'],cats:['rice','other','meat','other','other','other'],snack:['물고기어묵우동','단무지무침'],sc:'other',note:'겨울방학 · 식단 제공'},
22:{am:'동지단호박팥죽',lunch:['돈육콩나물무밥+양념장','물만둣국','고구마단호박튀김','청포묵김가루무침','배추김치','과일(귤)'],cats:['meat','meat','other','other','other','other'],snack:['단팥호빵','파스퇴르무항생제요구르트'],sc:'other',note:'동지'},
23:{am:'참깨달걀새우죽',lunch:['백미밥(1/2)','닭곰탕+국수사리','비엔나채소케첩조림','고사리나물볶음','깍두기','큐브치즈'],cats:['rice','meat','meat','other','other','other'],snack:['프렌치토스트+시럽','파스퇴르우유(바나나)'],sc:'other',note:'겨울방학 · 식단 제공'},
24:{am:'파스퇴르우유',lunch:['토마토라구파스타','양송이크림스프','용가리치킨너겟','과일샐러드','오이피클','크리스마스쿠키'],cats:['meat','other','meat','other','other','other'],snack:['꺾어먹는요거트쿠키링'],sc:'other',note:'크리스마스 특식'}
};

if(typeof module !== "undefined") module.exports=MENUS;
