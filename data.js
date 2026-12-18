/* ============================================================
   K-Lingo · data.js
   Content: Myeongdong venues & dialogue scripts, Street Korean
   expressions, and the Arirang songbook.
   All UI text is English-first; Korean learning lines carry
   romanization + English meaning everywhere.
   ============================================================ */

/* ---------- 1. VENUES (Myeongdong street) ------------------- */

const VENUES = [
  /* ======================= GS25 ============================ */
  {
    id: 'gs25',
    name: 'GS25 Convenience Store',
    ko: 'GS25 편의점',
    rom: 'GS25 pyeonuijeom',
    category: 'Convenience store · 24h',
    tagline: 'Banana milk, snacks and an ice cup',
    mission: 'Buy banana milk + an ice cup, then pay by card',
    missionSteps: [
      'Greet the clerk and ask for banana milk',
      'Pick up an ice cup',
      'Pay by card and say goodbye'
    ],
    photo: 'images/stores/gs25.jpg',
    photoAlt: 'Inside a real GS25 convenience store in Korea — snack aisles, drinks fridge and the GS25 sign',
    credit: { author: 'LERK', license: 'CC BY-SA 4.0', source: 'Wikimedia Commons', title: 'GS25 Daegok station branch (2016)' },
    map: { x: 14, y: 60 },
    accent: '#34d399',
    clerk: {
      id: 'jihoon', name: 'Jihoon', ko: '지훈', role: 'Store clerk · night shift',
      avatar: 'images/avatars/clerk-gs25.jpg',
      bio: 'Quick, friendly and used to travellers. He will slow down if you ask.'
    },
    intro: {
      ko: '어서 오세요! 찾으시는 거 있으세요?',
      rom: 'Eoseo oseyo! Chajeusineun geo isseuseyo?',
      en: 'Welcome! Are you looking for something?'
    },
    startStage: 'ask',
    stages: {
      ask: {
        step: 0,
        hint: 'Say hello and ask for banana milk.',
        reask: { ko: '네? 다시 한 번 말씀해 주세요.', rom: 'Ne? Dasi han beon malsseumhae juseyo.', en: 'Sorry? Could you say that again?' },
        options: [
          {
            id: 'ask-banana', chip: '안녕하세요, 바나나우유 있어요?',
            say: { ko: '안녕하세요, 바나나우유 있어요?', rom: 'Annyeonghaseyo, bananauyu isseoyo?', en: 'Hello, do you have banana milk?' },
            match: ['바나나', 'banana'],
            reply: { ko: '네, 냉장고 세 번째 칸에 있어요. 하나 드릴까요?', rom: 'Ne, naengjanggo se beonjjae kane isseoyo. Hana deurilkkayo?', en: "Yes, it's in the third fridge section. Shall I get you one?" },
            next: 'quantity'
          },
          {
            id: 'where-banana', chip: '바나나우유 어디 있어요?',
            say: { ko: '바나나우유 어디 있어요?', rom: 'Bananauyu eodi isseoyo?', en: 'Where is the banana milk?' },
            match: ['바나나어디', '바나나찾', 'whereisbanana', 'findbanana'],
            reply: { ko: '저쪽 냉장고 세 번째 칸에 있어요. 하나 드릴까요?', rom: 'Jeojjok naengjanggo se beonjjae kane isseoyo. Hana deurilkkayo?', en: "It's in the third fridge section over there. Shall I get you one?" },
            next: 'quantity'
          },
          {
            id: 'hello-only', chip: '안녕하세요',
            say: { ko: '안녕하세요', rom: 'Annyeonghaseyo', en: 'Hello' },
            match: ['안녕', 'annyeong', 'hello'],
            reply: { ko: '네, 안녕하세요! 뭐 찾으세요?', rom: 'Ne, annyeonghaseyo! Mwo chajeuseyo?', en: 'Hello! What are you looking for?' },
            next: 'ask'
          }
        ]
      },
      quantity: {
        step: 0,
        hint: 'Say yes — one is enough.',
        reask: { ko: '몇 개 필요하세요?', rom: 'Myeot gae piryohaseyo?', en: 'How many do you need?' },
        options: [
          {
            id: 'one', chip: '네, 하나 주세요',
            say: { ko: '네, 하나 주세요', rom: 'Ne, hana juseyo', en: 'Yes, one please' },
            match: ['하나', '한개', '1개', 'one', 'hana'],
            reply: { ko: '네, 여기요. 얼음컵도 필요하세요?', rom: 'Ne, yeogiyo. Eoreumkeop-do piryohaseyo?', en: 'Here you go. Do you need an ice cup too?' },
            next: 'icecup'
          },
          {
            id: 'two', chip: '네, 두 개 주세요',
            say: { ko: '네, 두 개 주세요', rom: 'Ne, du gae juseyo', en: 'Yes, two please' },
            match: ['두개', '2개', 'two', 'dul'],
            reply: { ko: '네, 두 개요. 얼음컵도 필요하세요?', rom: 'Ne, du gaeyo. Eoreumkeop-do piryohaseyo?', en: 'Two, got it. Do you need an ice cup too?' },
            next: 'icecup'
          },
          {
            id: 'ask-ice', chip: '얼음컵도 있어요?',
            say: { ko: '얼음컵도 있어요?', rom: 'Eoreumkeop-do isseoyo?', en: 'Do you also have ice cups?' },
            match: ['얼음', 'ice'],
            reply: { ko: '네, 출입문 옆에 있어요. 하나 가져오셨어요?', rom: 'Ne, churimmun yeope isseoyo. Hana gajyeoosyeosseoyo?', en: 'Yes, right by the door. Did you grab one?' },
            next: 'icecup'
          },
          {
            id: 'no-thanks', chip: '아니요, 괜찮아요',
            say: { ko: '아니요, 괜찮아요', rom: 'Aniyo, gwaenchanayo', en: "No, I'm fine" },
            match: ['아니', '괜찮', 'no'],
            reply: { ko: '네, 알겠습니다. 더 필요한 거 있으세요?', rom: 'Ne, algesseumnida. Deo piryohan geo isseuseyo?', en: 'Okay. Anything else you need?' },
            next: 'icecup'
          }
        ]
      },
      icecup: {
        step: 1,
        hint: 'You picked up an ice cup. Tell Jihoon.',
        reask: { ko: '얼음컵 가져오셨어요?', rom: 'Eoreumkeop gajyeoosyeosseoyo?', en: 'Did you get an ice cup?' },
        options: [
          {
            id: 'got-cup', chip: '네, 여기 있어요',
            say: { ko: '네, 여기 있어요', rom: 'Ne, yeogi isseoyo', en: "Yes, here it is" },
            match: ['여기', '가져왔', '여기요', 'here', 'yeshere', 'haveit'],
            reply: { ko: '네, 얼음컵이요. 계산해 드릴게요. 카드로 하시겠어요?', rom: 'Ne, eoreumkeobiyo. Gyesanhae deurilgeyo. Kadeuro hasigesseoyo?', en: 'One ice cup. Let me ring you up. Paying by card?' },
            next: 'pay'
          },
          {
            id: 'cup-price', chip: '얼음컵 얼마예요?',
            say: { ko: '얼음컵 얼마예요?', rom: 'Eoreumkeop eolmayeyo?', en: 'How much is an ice cup?' },
            match: ['얼음컵얼마', '얼음얼마', '얼음컵가격', 'icecup', '얼음컵가'],
            reply: { ko: '500원이에요. 카드로 하시겠어요?', rom: 'Obaeg-won-ieyo. Kadeuro hasigesseoyo?', en: 'It is 500 won. Paying by card?' },
            next: 'pay'
          },
          {
            id: 'no-cup', chip: '아니요, 괜찮아요',
            say: { ko: '아니요, 괜찮아요', rom: 'Aniyo, gwaenchanayo', en: "No, I'm fine" },
            match: ['아니', '괜찮', 'no'],
            reply: { ko: '네, 그럼 계산해 드릴게요. 카드로 하시겠어요?', rom: 'Ne, geureom gyesanhae deurilgeyo. Kadeuro hasigesseoyo?', en: "Okay, I'll ring it up then. Paying by card?" },
            next: 'pay'
          }
        ]
      },
      pay: {
        step: 2,
        hint: 'Pay by card.',
        reask: { ko: '카드로 하시겠어요, 현금으로 하시겠어요?', rom: 'Kadeuro hasigesseoyo, hyeongeumeuro hasigesseoyo?', en: 'Card or cash?' },
        options: [
          {
            id: 'card', chip: '네, 카드로 할게요',
            say: { ko: '네, 카드로 할게요', rom: 'Ne, kadeuro halgeyo', en: "Yes, I'll pay by card" },
            match: ['카드', 'card'],
            reply: { ko: '네, 카드 넣어 주세요. … 결제됐습니다! 봉투 필요하세요?', rom: 'Ne, kadeu neoeo juseyo. … Gyeoljedwaetseumnida! Bongtu piryohaseyo?', en: 'Please tap your card. … Payment complete! Do you need a bag?' },
            next: 'bag'
          },
          {
            id: 'cash', chip: '현금으로 할게요',
            say: { ko: '현금으로 할게요', rom: 'Hyeongeumeuro halgeyo', en: "I'll pay in cash" },
            match: ['현금', 'cash'],
            reply: { ko: '네, 1,700원이요. 거스름돈 300원 받으세요. 봉투 필요하세요?', rom: 'Ne, 1,700-won-iyo. Geoseureumdon 300-won badeuseyo. Bongtu piryohaseyo?', en: 'That is 1,700 won. Here is your 300 won change. Do you need a bag?' },
            next: 'bag'
          },
          {
            id: 'ask-receipt', chip: '영수증 주세요',
            say: { ko: '영수증 주세요', rom: 'Yeongsujeung juseyo', en: 'Receipt, please' },
            match: ['영수증', 'receipt'],
            reply: { ko: '네, 영수증은 결제한 다음에 드려요. 카드로 하시겠어요?', rom: 'Ne, yeongsujeung-eun gyeoljehan daeume deuryeoyo. Kadeuro hasigesseoyo?', en: "I'll give you the receipt after payment. Paying by card?" },
            next: 'pay'
          }
        ]
      },
      bag: {
        step: 2,
        hint: "Say you don't need a bag and say goodbye.",
        reask: { ko: '봉투 필요하세요?', rom: 'Bongtu piryohaseyo?', en: 'Do you need a bag?' },
        options: [
          {
            id: 'no-bag', chip: '아니요, 괜찮아요. 안녕히 계세요!',
            say: { ko: '아니요, 괜찮아요. 안녕히 계세요!', rom: 'Aniyo, gwaenchanayo. Annyeonghi gyeseyo!', en: "No, I'm fine. Goodbye!" },
            match: ['아니', '괜찮', '안녕', 'no', 'bye'],
            reply: { ko: '네, 감사합니다! 안녕히 가세요!', rom: 'Ne, gamsahamnida! Annyeonghi gaseyo!', en: 'Thank you! Have a good day!' },
            next: null, end: true
          },
          {
            id: 'bag-yes', chip: '네, 봉투 하나 주세요',
            say: { ko: '네, 봉투 하나 주세요', rom: 'Ne, bongtu hana juseyo', en: 'Yes, one bag please' },
            match: ['봉투', 'bag'],
            reply: { ko: '네, 100원 추가요. 담아 드렸습니다. 감사합니다!', rom: 'Ne, baek-won chugayeyo. Dama deuryeotseumnida. Gamsahamnida!', en: 'That is 100 won more. All packed. Thank you!' },
            next: null, end: true
          },
          {
            id: 'thanks', chip: '감사합니다, 안녕히 계세요',
            say: { ko: '감사합니다, 안녕히 계세요', rom: 'Gamsahamnida, annyeonghi gyeseyo', en: 'Thank you, goodbye!' },
            match: ['감사', '고마', 'thank', '안녕히'],
            reply: { ko: '네, 감사합니다! 좋은 하루 보내세요!', rom: 'Ne, gamsahamnida! Joeun haru bonaeseyo!', en: 'Thank you! Have a lovely day!' },
            next: null, end: true
          }
        ]
      }
    }
  },

  /* ======================= CAFE ============================= */
  {
    id: 'cafe',
    name: 'Seoul Corner Cafe',
    ko: '서울 카페',
    rom: 'Seoul kape',
    category: 'Cafe · coffee & books',
    tagline: 'Order iced americano like a local',
    mission: 'Order an iced americano, customise it and take it to go',
    missionSteps: [
      'Order your drink',
      'Customise it and choose to-go',
      'Pay and pick up your cup'
    ],
    photo: 'images/stores/cafe.jpg',
    photoAlt: 'Inside a real Seoul cafe — round armchairs, wooden shelves and a coffee counter',
    credit: { author: 'Striker9498', license: 'CC0', source: 'Wikimedia Commons', title: 'Simgil Culture & Sports Library 1F cafe interior (2025)' },
    map: { x: 38, y: 34 },
    accent: '#fb923c',
    clerk: {
      id: 'sujin', name: 'Sujin', ko: '수진', role: 'Head barista',
      avatar: 'images/avatars/clerk-cafe.jpg',
      bio: 'Calm and precise. She will happily recommend something if you ask.'
    },
    intro: {
      ko: '어서 오세요! 주문하시겠어요?',
      rom: 'Eoseo oseyo! Jumunhasigesseoyo?',
      en: 'Welcome! Would you like to order?'
    },
    startStage: 'order',
    stages: {
      order: {
        step: 0,
        hint: 'Order an iced americano.',
        reask: { ko: '어떤 음료로 드릴까요?', rom: 'Eotteon eumnyoro deurilkkayo?', en: 'What drink can I get you?' },
        options: [
          {
            id: 'iced-americano', chip: '아이스 아메리카노 한 잔 주세요',
            say: { ko: '아이스 아메리카노 한 잔 주세요', rom: 'Aiseu amerikano han jan juseyo', en: 'One iced americano, please' },
            match: ['아메리카노', 'americano'],
            reply: { ko: '네, 사이즈는 어떻게 하시겠어요? 톨, 그란데 있어요.', rom: 'Ne, saijeu-neun eotteoke hasigesseoyo? Tol, geurande isseoyo.', en: 'Sure. What size? We have tall and grande.' },
            next: 'size'
          },
          {
            id: 'latte', chip: '아이스 라테 한 잔 주세요',
            say: { ko: '아이스 라테 한 잔 주세요', rom: 'Aiseu rate han jan juseyo', en: 'One iced latte, please' },
            match: ['라테', 'latte'],
            reply: { ko: '네, 아이스 라테요. 사이즈는 어떻게 하시겠어요?', rom: 'Ne, aiseu rateyo. Saijeu-neun eotteoke hasigesseoyo?', en: 'Iced latte. What size would you like?' },
            next: 'size'
          },
          {
            id: 'recommend', chip: '뭐가 맛있어요?',
            say: { ko: '뭐가 맛있어요?', rom: 'Mwoga masisseoyo?', en: 'What is good here?' },
            match: ['추천', '맛있', 'recommend', 'popular', '뭐가', '뭘', '뭐먹', '뭐마실', '메뉴', 'menu'],
            reply: { ko: '오늘의 추천은 바닐라 라테예요. 아이스 아메리카노로 드릴까요?', rom: 'Oneur-ui chucheon-eun banilla rateyeyo. Aiseu amerikano-ro deurilkkayo?', en: "Today's pick is the vanilla latte. Or shall I make it an iced americano?" },
            next: 'size'
          }
        ]
      },
      size: {
        step: 0,
        hint: 'Choose a size.',
        reask: { ko: '톨 사이즈로 드릴까요, 그란데로 드릴까요?', rom: 'Tol saijeu-ro deurilkkayo, geurande-ro deurilkkayo?', en: 'Tall or grande?' },
        options: [
          {
            id: 'tall', chip: '톨 사이즈로 주세요',
            say: { ko: '톨 사이즈로 주세요', rom: 'Tol saijeu-ro juseyo', en: 'Tall size, please' },
            match: ['톨', 'tall', '작은'],
            reply: { ko: '네, 톨 사이즈요. 샷 추가하시겠어요?', rom: 'Ne, tol saijeuyo. Syat chuga-hasigesseoyo?', en: 'Tall, got it. Would you like an extra shot?' },
            next: 'shots'
          },
          {
            id: 'grande', chip: '그란데로 주세요',
            say: { ko: '그란데로 주세요', rom: 'Geurande-ro juseyo', en: 'Grande, please' },
            match: ['그란데', 'grande', '큰'],
            reply: { ko: '네, 그란데요. 샷 추가하시겠어요?', rom: 'Ne, geurandeyo. Syat chuga-hasigesseoyo?', en: 'Grande, got it. Would you like an extra shot?' },
            next: 'shots'
          },
          {
            id: 'regular', chip: '보통으로 주세요',
            say: { ko: '보통으로 주세요', rom: 'Boton-euro juseyo', en: 'The regular size, please' },
            match: ['보통', '기본', 'regular', 'medium'],
            reply: { ko: '네, 기본 사이즈요. 샷 추가하시겠어요?', rom: 'Ne, gibon saijeuyo. Syat chuga-hasigesseoyo?', en: 'Regular, got it. Would you like an extra shot?' },
            next: 'shots'
          }
        ]
      },
      shots: {
        step: 1,
        hint: 'No extra shot — maybe ask for less sweet.',
        reask: { ko: '샷 추가하시겠어요?', rom: 'Syat chuga-hasigesseoyo?', en: 'Would you like an extra shot?' },
        options: [
          {
            id: 'no-shot', chip: '아니요, 괜찮아요',
            say: { ko: '아니요, 괜찮아요', rom: 'Aniyo, gwaenchanayo', en: "No, I'm fine" },
            match: ['아니', '괜찮', 'no', '필요 없'],
            reply: { ko: '네, 기본으로 해 드릴게요. 드시고 가세요, 포장하세요?', rom: 'Ne, gibon-euro hae deurilgeyo. Deusigo gaseyo, pojanghaseyo?', en: 'I will make it as is. For here or to go?' },
            next: 'takeout'
          },
          {
            id: 'extra-shot', chip: '샷 추가해 주세요',
            say: { ko: '샷 추가해 주세요', rom: 'Syat chuga-hae juseyo', en: 'An extra shot, please' },
            match: ['샷', 'shot'],
            reply: { ko: '네, 샷 추가요. 드시고 가세요, 포장하세요?', rom: 'Ne, syat chugayo. Deusigo gaseyo, pojanghaseyo?', en: 'Extra shot, sure. For here or to go?' },
            next: 'takeout'
          },
          {
            id: 'less-sweet', chip: '덜 달게 해 주세요',
            say: { ko: '덜 달게 해 주세요', rom: 'Deol dalge hae juseyo', en: 'Less sweet, please' },
            match: ['덜 달', '덜달', 'less sweet', '시럽 적', 'less sugar'],
            reply: { ko: '네, 시럽 적게 넣어 드릴게요. 드시고 가세요, 포장하세요?', rom: 'Ne, siryeop jeokge neoeo deurilgeyo. Deusigo gaseyo, pojanghaseyo?', en: 'I will use less syrup. For here or to go?' },
            next: 'takeout'
          }
        ]
      },
      takeout: {
        step: 1,
        hint: "Say it's to go.",
        reask: { ko: '드시고 가세요, 포장하세요?', rom: 'Deusigo gaseyo, pojanghaseyo?', en: 'For here or to go?' },
        options: [
          {
            id: 'ask-togo', chip: '포장돼요?', re: '포장.*(돼요|되나요|가능)|(돼요|되나요).*포장',
            say: { ko: '포장돼요?', rom: 'Pojang-dwaeyo?', en: 'Can I get it to go?' },
            reply: { ko: '네, 포장 돼요. 4,500원입니다. 카드로 결제하시겠어요?', rom: 'Ne, pojang dwaeyo. 4,500-won-imnida. Kadeuro gyeolje-hasigesseoyo?', en: 'Yes, to go is fine. That is 4,500 won. Card?' },
            next: 'pay'
          },
          {
            id: 'to-go', chip: '포장해 주세요',
            say: { ko: '포장해 주세요', rom: 'Pojanghae juseyo', en: 'To go, please' },
            match: ['포장', 'to go', 'takeout', 'take out', 'togo'],
            reply: { ko: '네, 포장이요. 4,500원입니다. 카드로 결제하시겠어요?', rom: 'Ne, pojang-iyo. 4,500-won-imnida. Kadeuro gyeolje-hasigesseoyo?', en: 'To go it is. 4,500 won. Paying by card?' },
            next: 'pay'
          },
          {
            id: 'for-here', chip: '여기서 마실게요',
            say: { ko: '여기서 마실게요', rom: 'Yeogiseo masilgeyo', en: "I'll drink it here" },
            match: ['여기서', '마실', '매장', 'for here', 'dine'],
            reply: { ko: '네, 매장이요. 4,500원입니다. 카드로 결제하시겠어요?', rom: 'Ne, maejang-iyo. 4,500-won-imnida. Kadeuro gyeolje-hasigesseoyo?', en: 'For here. 4,500 won. Paying by card?' },
            next: 'pay'
          }
        ]
      },
      pay: {
        step: 2,
        hint: 'Pay by card — you can also ask for the Wi-Fi.',
        reask: { ko: '카드로 결제하시겠어요?', rom: 'Kadeuro gyeolje-hasigesseoyo?', en: 'Paying by card?' },
        options: [
          {
            id: 'card', chip: '네, 카드로 할게요',
            say: { ko: '네, 카드로 할게요', rom: 'Ne, kadeuro halgeyo', en: "Yes, I'll pay by card" },
            match: ['카드', 'card'],
            reply: { ko: '네, 여기 카드 대 주세요. … 결제됐습니다! 주문하신 아이스 아메리카노 나왔습니다. 맛있게 드세요!', rom: 'Ne, yeogi kadeu dae juseyo. … Gyeoljedwaetseumnida! Jumunhasin aiseu amerikano nawatseumnida. Masitge deuseyo!', en: 'Please tap your card here. … Done! Your iced americano is ready. Enjoy!' },
            next: null, end: true
          },
          {
            id: 'wifi', chip: '와이파이 비밀번호가 뭐예요?',
            say: { ko: '와이파이 비밀번호가 뭐예요?', rom: 'Waipai bimilbeonho-ga mwoyeyo?', en: 'What is the Wi-Fi password?' },
            match: ['와이파이', 'wifi', 'wi-fi', '비밀번호', 'password'],
            reply: { ko: '와이파이는 K-Lingo_Cafe, 비밀번호는 klingo1234예요. 카드로 결제하시겠어요?', rom: 'Waipai-neun K-Lingo_Cafe, bimilbeonho-neun klingo1234-yeyo. Kadeuro gyeolje-hasigesseoyo?', en: 'The Wi-Fi is K-Lingo_Cafe, password klingo1234. Paying by card?' },
            next: 'pay'
          },
          {
            id: 'receipt', chip: '영수증 주세요',
            say: { ko: '영수증 주세요', rom: 'Yeongsujeung juseyo', en: 'Receipt, please' },
            match: ['영수증', 'receipt'],
            reply: { ko: '네, 영수증 여기 있습니다. 맛있게 드세요!', rom: 'Ne, yeongsujeung yeogi itseumnida. Masitge deuseyo!', en: 'Here is your receipt. Enjoy!' },
            next: null, end: true
          }
        ]
      }
    }
  },

  /* ======================= BUNSIK =========================== */
  {
    id: 'bunsik',
    name: 'Myeongdong Bunsik',
    ko: '명동 분식',
    rom: 'Myeongdong bunsik',
    category: 'Snack shop · tteokbokki',
    tagline: 'Tteokbokki, sundae and fish-cake soup',
    mission: 'Order tteokbokki for two, adjust the spice and add sundae',
    missionSteps: [
      'Order tteokbokki for two',
      'Adjust the spice level and add sundae',
      'Ask the price and pay'
    ],
    photo: 'images/stores/bunsik.jpg',
    photoAlt: 'Inside a real Korean bunsik snack shop — trays of tteokbokki and fish cake on the counter',
    credit: { author: 'MatthieuRicard', license: 'CC0', source: 'Wikimedia Commons', title: 'Bunsikjib snack shop interior (2020)' },
    map: { x: 62, y: 58 },
    accent: '#f87171',
    clerk: {
      id: 'yeongja', name: 'Yeongja', ko: '영자', role: 'Owner · 20 years at the stove',
      avatar: 'images/avatars/clerk-bunsik.jpg',
      bio: 'Warm and fast. She calls everyone “학생” and will make it less spicy for you.'
    },
    intro: {
      ko: '어서 오세요! 뭐 드릴까요?',
      rom: 'Eoseo oseyo! Mwo deurilkkayo?',
      en: 'Welcome! What can I get you?'
    },
    startStage: 'order',
    stages: {
      order: {
        step: 0,
        hint: 'Order two servings of tteokbokki.',
        reask: { ko: '뭐 드릴까요?', rom: 'Mwo deurilkkayo?', en: 'What can I get you?' },
        options: [
          {
            id: 'tteok-two', chip: '떡볶이 두 인분 주세요',
            say: { ko: '떡볶이 두 인분 주세요', rom: 'Tteokbokki du inbun juseyo', en: 'Two servings of tteokbokki, please' },
            match: ['떡볶이', 'tteok', 'ddeok'],
            reply: { ko: '네, 떡볶이 두 인분이요. 맵게 드릴까요, 덜 맵게 드릴까요?', rom: 'Ne, tteokbokki du inbun-iyo. Maepge deurilkkayo, deol maepge deurilkkayo?', en: 'Two servings of tteokbokki. Spicy or mild?' },
            next: 'spice'
          },
          {
            id: 'ask-menu', chip: '뭐가 맛있어요?',
            say: { ko: '뭐가 맛있어요?', rom: 'Mwoga masisseoyo?', en: 'What is good here?' },
            match: ['추천', '맛있', 'recommend', 'menu', '뭐가', '뭘', '뭐먹', '메뉴'],
            reply: { ko: '떡볶이랑 김밥이 인기 많아요. 떡볶이 두 인분 드릴까요?', rom: 'Tteokbokki-rang gimbap-i ingi manayo. Tteokbokki du inbun deurilkkayo?', en: 'Tteokbokki and gimbap are the favourites. Shall I get you two servings of tteokbokki?' },
            next: 'order'
          },
          {
            id: 'gimbap', chip: '김밥 두 줄 주세요',
            say: { ko: '김밥 두 줄 주세요', rom: 'Gimbap du jul juseyo', en: 'Two rolls of gimbap, please' },
            match: ['김밥', 'gimbap', 'kimbap'],
            reply: { ko: '네, 김밥 두 줄이요. 떡볶이는 맵게 해 드릴까요?', rom: 'Ne, gimbap du juriyo. Tteokbokki-neun maepge hae deurilkkayo?', en: 'Two rolls of gimbap. Shall I make the tteokbokki spicy?' },
            next: 'spice'
          }
        ]
      },
      spice: {
        step: 1,
        hint: 'Ask for less spicy.',
        reask: { ko: '맵게 드릴까요, 덜 맵게 드릴까요?', rom: 'Maepge deurilkkayo, deol maepge deurilkkayo?', en: 'Spicy or mild?' },
        options: [
          {
            id: 'less-spicy', chip: '덜 맵게 해 주세요',
            say: { ko: '덜 맵게 해 주세요', rom: 'Deol maepge hae juseyo', en: 'Less spicy, please' },
            match: ['덜 맵', '덜맵', '안 맵', 'less spicy', 'mild', '순한'],
            reply: { ko: '네, 덜 맵게요. 순대도 드실래요?', rom: 'Ne, deol maepgeyo. Sundae-do deusillaeyo?', en: 'Mild it is. Would you like sundae too?' },
            next: 'sundae'
          },
          {
            id: 'normal-spicy', chip: '보통으로 해 주세요',
            say: { ko: '보통으로 해 주세요', rom: 'Boton-euro hae juseyo', en: 'Medium, please' },
            match: ['보통', 'normal', 'medium'],
            reply: { ko: '네, 보통으로요. 순대도 드실래요?', rom: 'Ne, boton-euro-yo. Sundae-do deusillaeyo?', en: 'Medium it is. Would you like sundae too?' },
            next: 'sundae'
          },
          {
            id: 'very-spicy', chip: '아주 맵게 해 주세요',
            say: { ko: '아주 맵게 해 주세요', rom: 'Aju maepge hae juseyo', en: 'Very spicy, please' },
            match: ['아주 맵', '맵게', 'spicy', '매운'],
            reply: { ko: '네, 매운맛으로요. 순대도 드실래요?', rom: 'Ne, maeunmas-euro-yo. Sundae-do deusillaeyo?', en: 'Spicy it is. Would you like sundae too?' },
            next: 'sundae'
          }
        ]
      },
      sundae: {
        step: 1,
        hint: 'Add one plate of sundae (Korean blood sausage).',
        reask: { ko: '순대도 드실래요?', rom: 'Sundae-do deusillaeyo?', en: 'Would you like sundae too?' },
        options: [
          {
            id: 'add-sundae', chip: '네, 순대 한 접시 주세요',
            say: { ko: '네, 순대 한 접시 주세요', rom: 'Ne, sundae han jeopsi juseyo', en: 'Yes, one plate of sundae please' },
            match: ['순대', 'sundae'],
            reply: { ko: '네, 순대 한 접시요. 잠시만 기다려 주세요… 여기 나왔습니다!', rom: 'Ne, sundae han jeopsiyo. Jamsiman gidaryeo juseyo… Yeogi nawatseumnida!', en: 'One plate of sundae. Just a moment… Here you go!' },
            next: 'pay'
          },
          {
            id: 'no-sundae', chip: '아니요, 괜찮아요',
            say: { ko: '아니요, 괜찮아요', rom: 'Aniyo, gwaenchanayo', en: "No, I'm fine" },
            match: ['아니', '괜찮', 'no'],
            reply: { ko: '네, 떡볶이 나왔습니다! 맛있게 드세요.', rom: 'Ne, tteokbokki nawatseumnida! Masitge deuseyo.', en: 'Your tteokbokki is ready! Enjoy.' },
            next: 'pay'
          },
          {
            id: 'drink', chip: '음료수 있어요?',
            say: { ko: '음료수 있어요?', rom: 'Eumnyosu isseoyo?', en: 'Do you have drinks?' },
            match: ['음료', '마실', 'drink', '콜라', '사이다'],
            reply: { ko: '네, 콜라랑 사이다 있어요. 하나 드릴까요?', rom: 'Ne, kolla-rang saida isseoyo. Hana deurilkkayo?', en: 'Yes, we have cola and cider. Would you like one?' },
            next: 'sundae'
          }
        ]
      },
      pay: {
        step: 2,
        hint: 'Ask how much it is, then pay.',
        reask: { ko: '계산하시겠어요?', rom: 'Gyesanhasigesseoyo?', en: 'Ready to pay?' },
        options: [
          {
            id: 'how-much', chip: '얼마예요?',
            say: { ko: '얼마예요?', rom: 'Eolmayeyo?', en: 'How much is it?' },
            match: ['얼마', 'how much', 'price'],
            reply: { ko: '떡볶이 8,000원, 순대 4,000원, 총 12,000원이에요.', rom: 'Tteokbokki palcheon-won, sundae sacheon-won, chong man-icheon-won-ieyo.', en: 'Tteokbokki 8,000 won, sundae 4,000 won — 12,000 won in total.' },
            next: 'pay'
          },
          {
            id: 'card', chip: '카드 돼요?',
            say: { ko: '카드 돼요?', rom: 'Kadeu dwaeyo?', en: 'Do you take card?' },
            match: ['카드', 'card'],
            reply: { ko: '네, 카드 돼요. 여기 카드 대 주세요. 감사합니다! 맛있게 드세요.', rom: 'Ne, kadeu dwaeyo. Yeogi kadeu dae juseyo. Gamsahamnida! Masitge deuseyo.', en: 'Yes, we take card. Tap it here, please. Thank you — enjoy!' },
            next: null, end: true
          },
          {
            id: 'cash', chip: '현금으로 할게요',
            say: { ko: '현금으로 할게요', rom: 'Hyeongeumeuro halgeyo', en: "I'll pay in cash" },
            match: ['현금', 'cash'],
            reply: { ko: '네, 12,000원이요. 감사합니다! 맛있게 드세요.', rom: 'Ne, man-icheon-won-iyo. Gamsahamnida! Masitge deuseyo.', en: '12,000 won, thank you! Enjoy your meal.' },
            next: null, end: true
          },
          {
            id: 'togo', chip: '포장해 주세요',
            say: { ko: '포장해 주세요', rom: 'Pojanghae juseyo', en: 'To go, please' },
            match: ['포장', 'to go', 'takeout', 'take out'],
            reply: { ko: '네, 포장해 드릴게요. 12,000원이에요. 카드로 하시겠어요?', rom: 'Ne, pojanghae deurilgeyo. Man-icheon-won-ieyo. Kadeuro hasigesseoyo?', en: 'I will pack it to go. 12,000 won. Paying by card?' },
            next: 'pay'
          },
          {
            id: 'receipt', chip: '영수증 주세요',
            say: { ko: '영수증 주세요', rom: 'Yeongsujeung juseyo', en: 'Receipt, please' },
            match: ['영수증', 'receipt'],
            reply: { ko: '네, 여기 영수증이요. 맛있게 드세요!', rom: 'Ne, yeogi yeongsujeung-iyo. Masitge deuseyo!', en: 'Here is your receipt. Enjoy!' },
            next: null, end: true
          }
        ]
      }
    }
  },

  /* ======================= HOTEL ============================ */
  {
    id: 'hotel',
    name: 'Seoul Hotel',
    ko: '서울 호텔',
    rom: 'Seoul hotel',
    category: 'Hotel · front desk',
    tagline: 'Check in, ask about breakfast, late checkout',
    mission: 'Check in, ask about breakfast and request a late checkout',
    missionSteps: [
      'Check in at the front desk',
      'Ask about breakfast time',
      'Request a late checkout'
    ],
    photo: 'images/stores/hotel.jpg',
    photoAlt: 'Lobby of a real Seoul hotel — marble front desks and a large round teal artwork',
    credit: { author: 'Bonnielou2013', license: 'CC BY-SA 4.0', source: 'Wikimedia Commons', title: 'Le Meridien Seoul lobby (Seoul)' },
    map: { x: 85, y: 30 },
    accent: '#a78bfa',
    clerk: {
      id: 'minho', name: 'Minho', ko: '민호', role: 'Front desk · guest services',
      avatar: 'images/avatars/clerk-hotel.jpg',
      bio: 'Polite and unhurried. He speaks clear, textbook-slow Korean for guests.'
    },
    intro: {
      ko: '안녕하세요, 서울호텔입니다. 도와드릴까요?',
      rom: 'Annyeonghaseyo, Seoul hotel-imnida. Dowadeurilkkayo?',
      en: 'Hello, Seoul Hotel. How can I help you?'
    },
    startStage: 'greet',
    stages: {
      greet: {
        step: 0,
        hint: "Tell Minho you're here to check in.",
        reask: { ko: '어떻게 오셨어요?', rom: 'Eotteoke osyeosseoyo?', en: 'How can I help you?' },
        options: [
          {
            id: 'checkin', chip: '안녕하세요, 체크인 하러 왔어요',
            say: { ko: '안녕하세요, 체크인 하러 왔어요', rom: 'Annyeonghaseyo, chekeuin hareo wasseoyo', en: "Hello, I'm here to check in" },
            match: ['체크인', 'check in', 'checkin', 'check-in'],
            reply: { ko: '네, 예약하셨나요? 성함이 어떻게 되세요?', rom: 'Ne, yeyak-hasyeotnayo? Seongham-i eotteoke doeseyo?', en: 'Did you make a reservation? What is your name?' },
            next: 'name'
          },
          {
            id: 'reservation', chip: '예약 확인해 주세요',
            say: { ko: '예약 확인해 주세요', rom: 'Yeyak hwagin-hae juseyo', en: 'Please check my reservation' },
            match: ['예약', 'reservation', 'booked'],
            reply: { ko: '네, 성함이 어떻게 되세요?', rom: 'Ne, seongham-i eotteoke doeseyo?', en: 'Of course. What is your name?' },
            next: 'name'
          },
          {
            id: 'late-first', chip: '레이트 체크아웃 할 수 있어요?',
            say: { ko: '레이트 체크아웃 할 수 있어요?', rom: 'Reiteu chekeuaut hal su isseoyo?', en: 'Can I get a late checkout?' },
            match: ['레이트', '레잇', 'late', '늦게'],
            reply: { ko: '네, 가능한지 확인해 드릴게요. 먼저 성함이 어떻게 되세요?', rom: 'Ne, ganeunghanji hwagin-hae deurilgeyo. Meonjeo seongham-i eotteoke doeseyo?', en: "I'll check for you. First, what is your name?" },
            next: 'name'
          }
        ]
      },
      name: {
        step: 0,
        hint: 'Give your name — anything works (e.g. 민수예요).',
        reask: { ko: '성함이 어떻게 되세요?', rom: 'Seongham-i eotteoke doeseyo?', en: 'What is your name?' },
        options: [
          {
            id: 'give-name', acceptAny: true, chip: '민수예요',
            say: { ko: '민수예요', rom: 'Minsu-yeyo', en: "I'm Minsu" },
            reply: { ko: '네, 확인됐습니다. 2박 예약이시네요. 객실은 8층 804호입니다.', rom: 'Ne, hwagin-dwaetseumnida. 2-bak yeyak-isineyo. Gaeksil-eun 8-cheung 804-ho-imnida.', en: 'Found it. A two-night stay — room 804 on the 8th floor.' },
            next: 'stay'
          }
        ]
      },
      stay: {
        step: 1,
        hint: 'Ask about breakfast time.',
        reask: { ko: '다른 문의 있으세요?', rom: 'Dareun munui isseuseyo?', en: 'Any questions?' },
        options: [
          {
            id: 'breakfast', chip: '조식 시간이 몇 시예요?',
            say: { ko: '조식 시간이 몇 시예요?', rom: 'Josik sigan-i myeot si-yeyo?', en: 'What time is breakfast?' },
            match: ['조식', '아침', 'breakfast'],
            reply: { ko: '조식은 7시부터 10시까지예요. 레이트 체크아웃도 필요하세요?', rom: 'Josik-eun 7-si-buteo 10-si-kkajiyeyo. Reiteu chekeuaut-do piryohaseyo?', en: 'Breakfast is from 7 to 10 a.m. Would you like a late checkout too?' },
            next: 'late'
          },
          {
            id: 'wifi', chip: '와이파이 비밀번호가 뭐예요?',
            say: { ko: '와이파이 비밀번호가 뭐예요?', rom: 'Waipai bimilbeonho-ga mwoyeyo?', en: 'What is the Wi-Fi password?' },
            match: ['와이파이', 'wifi', 'wi-fi', '비밀번호', 'password'],
            reply: { ko: '와이파이는 SeoulHotel_Guest, 비밀번호는 12345678이에요. 레이트 체크아웃도 필요하세요?', rom: 'Waipai-neun SeoulHotel_Guest, bimilbeonho-neun 12345678-ieyo. Reiteu chekeuaut-do piryohaseyo?', en: 'Wi-Fi is SeoulHotel_Guest, password 12345678. Would you like a late checkout too?' },
            next: 'late'
          },
          {
            id: 'late-ask', chip: '레이트 체크아웃 할 수 있어요?',
            say: { ko: '레이트 체크아웃 할 수 있어요?', rom: 'Reiteu chekeuaut hal su isseoyo?', en: 'Can I get a late checkout?' },
            match: ['레이트', '레잇', 'late', '늦게'],
            reply: { ko: '네, 오후 2시까지 가능해요. 요청해 드릴까요?', rom: 'Ne, ohu du si-kkaji ganeunghaeyo. Yocheong-hae deurilkkayo?', en: 'Yes, until 2 p.m. Shall I set that up?' },
            next: 'late'
          }
        ]
      },
      late: {
        step: 2,
        hint: 'Ask for a late checkout until 2 p.m.',
        reask: { ko: '레이트 체크아웃 요청해 드릴까요?', rom: 'Reiteu chekeuaut yocheong-hae deurilkkayo?', en: 'Shall I request a late checkout for you?' },
        options: [
          {
            id: 'yes-late', chip: '네, 오후 2시까지 부탁드려요',
            say: { ko: '네, 오후 2시까지 부탁드려요', rom: 'Ne, ohu du si-kkaji butak-deuryeoyo', en: 'Yes, until 2 p.m., please' },
            match: ['부탁', '2시', '두시', 'yesplease', 'please'],
            reply: { ko: '네, 오후 2시로 변경해 드렸습니다. 추가 요금은 없어요. 즐거운 여행 되세요!', rom: 'Ne, ohu du si-ro byeon-gyeong-hae deuryeotseumnida. Chuga yogeum-eun eopseoyo. Jeulgeoun yeohaeng doeseyo!', en: 'Changed to 2 p.m. — no extra charge. Enjoy your stay!' },
            next: null, end: true
          },
          {
            id: 'fee', chip: '추가 요금이 있어요?',
            say: { ko: '추가 요금이 있어요?', rom: 'Chuga yogeum-i isseoyo?', en: 'Is there an extra charge?' },
            match: ['요금', '돈', '비용', 'fee', 'charge', 'extra'],
            reply: { ko: '아니요, 추가 요금은 없어요. 오후 2시로 변경해 드렸습니다. 좋은 하루 되세요!', rom: 'Aniyo, chuga yogeum-eun eopseoyo. Ohu du si-ro byeon-gyeong-hae deuryeotseumnida. Joeun haru doeseyo!', en: 'No extra charge. I have changed it to 2 p.m. Have a great day!' },
            next: null, end: true
          },
          {
            id: 'no-late', chip: '아니요, 괜찮아요',
            say: { ko: '아니요, 괜찮아요', rom: 'Aniyo, gwaenchanayo', en: "No, I'm fine" },
            match: ['아니', '괜찮', 'no'],
            reply: { ko: '네, 알겠습니다. 조식은 7시부터 10시까지예요. 즐거운 여행 되세요!', rom: 'Ne, algesseumnida. Josik-eun 7-si-buteo 10-si-kkajiyeyo. Jeulgeoun yeohaeng doeseyo!', en: 'Alright. Breakfast is 7–10 a.m. Enjoy your stay!' },
            next: null, end: true
          }
        ]
      }
    }
  }
];

/* ---------- 2. STREET KOREAN (Not in Textbooks) ------------ */

const STREET_CATS = [
  { id: 'all', label: 'All', icon: '✦' },
  { id: 'cafe', label: 'Cafe & Food', icon: '☕' },
  { id: 'daily', label: 'Daily Survival', icon: '🏠' },
  { id: 'slang', label: 'Trendy Slang', icon: '🔥' }
];

const CAUTION_LEVELS = {
  polite:  { label: 'Polite · safe anywhere', tone: 'mint' },
  casual:  { label: 'Casual · friends & everyday spots', tone: 'sky' },
  slang:   { label: 'Slang · keep it among friends', tone: 'amber' },
  warning: { label: 'Careful · can sound rude', tone: 'red' }
};

const STREET_KOREAN = [
  /* -------- Cafe & Food -------- */
  {
    id: 'aa', cat: 'cafe', ko: '아아', rom: 'a-a',
    literal: '“ah-ah” — the first syllables of 아이스 아메리카노 cut in half',
    means: 'An iced americano — the everyday café shortcut.',
    example: { ko: '아아 한 잔 주세요.', rom: 'A-a han jan juseyo.', en: 'One iced americano, please.' },
    caution: { level: 'casual', text: 'Every Korean café understands it, but it is shorthand. In a hotel lounge or a very formal setting, say 아이스 아메리카노.' }
  },
  {
    id: 'eoljuka', cat: 'cafe', ko: '얼죽아', rom: 'eol-juk-a',
    literal: '“even if I freeze to death, iced coffee” (얼어 죽어도 아이스)',
    means: 'A die-hard iced-coffee drinker — someone who drinks iced americano even in winter.',
    example: { ko: '나는 얼죽아라서 겨울에도 아이스만 마셔.', rom: 'Na-neun eoljuk-a-ra-seo gyeo-ul-e-do a-i-seu-man ma-syeo.', en: 'I am a freeze-to-death-for-iced-coffee person, so I only drink iced even in winter.' },
    caution: { level: 'casual', text: 'A playful internet word. Great with friends; odd in formal or older company.' }
  },
  {
    id: 'yeogiyo', cat: 'cafe', ko: '여기요!', rom: 'yeo-gi-yo!',
    literal: '“Over here!”',
    means: 'Excuse me! — how you call a server or get attention in a café or restaurant.',
    example: { ko: '여기요, 물 좀 주세요.', rom: 'Yeogiyo, mul jom juseyo.', en: 'Excuse me, some water please.' },
    caution: { level: 'polite', text: 'It ends in 요 so it is polite, but it is a raised voice. Perfectly normal in casual eateries; in upscale places wait for eye contact or say 저기요.' }
  },
  {
    id: 'pojang', cat: 'cafe', ko: '포장돼요?', rom: 'po-jang-dwae-yo?',
    literal: '“Does packing work?”',
    means: 'Can I get this to go?',
    example: { ko: '이거 포장돼요?', rom: 'Igeo pojang-dwaeyo?', en: 'Can I get this to go?' },
    caution: { level: 'polite', text: 'Safe anywhere. When you want to ask for it: 포장해 주세요 — “please pack it to go.”' }
  },
  {
    id: 'deusigo', cat: 'cafe', ko: '드시고 가세요?', rom: 'deu-si-go ga-se-yo?',
    literal: '“Will you eat and go?”',
    means: 'For here or to go? — the question every café and fast-food clerk asks.',
    example: { ko: '드시고 가세요? — 아니요, 포장이요.', rom: 'Deusigo gaseyo? — Aniyo, pojang-iyo.', en: '“For here or to go?” — “To go, please.”' },
    caution: { level: 'polite', text: 'You only need to answer: 매장이요 (for here) or 포장이요 (to go).' }
  },
  {
    id: 'kadeu', cat: 'cafe', ko: '카드 돼요?', rom: 'ka-deu dwae-yo?',
    literal: '“Does card work?”',
    means: 'Do you take card?',
    example: { ko: '여기 카드 돼요?', rom: 'Yeogi kadeu dwaeyo?', en: 'Do you take card here?' },
    caution: { level: 'polite', text: 'Everyday and polite. A touch more formal: 카드 결제 되나요?' }
  },
  {
    id: 'ripil', cat: 'cafe', ko: '리필돼요?', rom: 'ri-pil dwae-yo?',
    literal: '“Is refill OK?”',
    means: 'Can I get a refill?',
    example: { ko: '음료 리필돼요?', rom: 'Eum-ryo ripil-dwaeyo?', en: 'Can I get a drink refill?' },
    caution: { level: 'polite', text: 'Ask first: free drink refills exist at some fast-food places and cafés, not everywhere. Banchan (side dishes) at bunsik shops are usually free to refill.' }
  },
  {
    id: 'hanjan', cat: 'cafe', ko: '한 잔', rom: 'han jan',
    literal: '“one cup”',
    means: 'One drink — and often “a drink” as in a glass of soju or beer.',
    example: { ko: '오늘 한 잔 할래요?', rom: 'Oneul han jan hallaeyo?', en: 'Wanna grab a drink today?' },
    caution: { level: 'casual', text: 'With coffee it is literally one cup; with alcohol it is an invitation. Context decides.' }
  },

  /* -------- Daily Survival -------- */
  {
    id: 'honbap', cat: 'daily', ko: '혼밥', rom: 'hon-bap',
    literal: '“alone + rice/meal”',
    means: 'Eating out alone — completely normal and shame-free in Korea.',
    example: { ko: '오늘은 혼밥 해야겠다.', rom: 'Oneul-eun honbap haeya-get-da.', en: 'Guess I am eating alone today.' },
    caution: { level: 'casual', text: 'Harmless everyday slang. With friends it is natural; in formal writing say 혼자 식사하기.' }
  },
  {
    id: 'honsul', cat: 'daily', ko: '혼술', rom: 'hon-sul',
    literal: '“alone + alcohol”',
    means: 'Drinking alone at home or at a bar.',
    example: { ko: '금요일 밤엔 혼술이 최고야.', rom: 'Geum-yo-il bam-en hon-sul-i choe-go-ya.', en: 'Friday night is best for drinking alone.' },
    caution: { level: 'casual', text: 'Everyday and neutral — no judgement attached. Fine with friends and colleagues.' }
  },
  {
    id: 'nunchi', cat: 'daily', ko: '눈치', rom: 'nun-chi',
    literal: '“eye-measure”',
    means: 'Reading the room — noticing what people need without being told.',
    example: { ko: '눈치가 빠르시네요.', rom: 'Nunchi-ga ppareusineyo.', en: 'You are quick to read the room.' },
    caution: { level: 'warning', text: '눈치가 빠르다 is a compliment. Never tell someone 눈치 없어요 to their face — it means “clueless” and stings.' }
  },
  {
    id: 'gaseongbi', cat: 'daily', ko: '가성비', rom: 'ga-seong-bi',
    literal: '“price–quality ratio” (價性比)',
    means: 'Bang for your buck — the value you get for the price.',
    example: { ko: '이 식당 진짜 가성비 좋아요.', rom: 'I sikdang jinjja gaseongbi joayo.', en: 'This restaurant is seriously good value.' },
    caution: { level: 'polite', text: 'Natural in reviews and everyday speech. Its cousin 가심비 is “value for the feeling” — paying for the vibe.' }
  },
  {
    id: 'naedonnaesan', cat: 'daily', ko: '내돈내산', rom: 'nae-don-nae-san',
    literal: '“my money, my mountain”',
    means: '“Paid for it myself” — an honest review with no sponsorship.',
    example: { ko: '내돈내산 솔직 후기예요.', rom: 'Naedon-naesan soljik hugi-yeyo.', en: 'This is an honest, self-funded review.' },
    caution: { level: 'casual', text: 'Born on YouTube and blogs. Perfect online, odd in a formal letter.' }
  },
  {
    id: 'byeoldajul', cat: 'daily', ko: '별다줄', rom: 'byeol-da-jul',
    literal: '“별의별 + 다 + 줄이다” — everything gets shortened',
    means: '“They abbreviate everything these days!” — a grumble about internet shorthand.',
    example: { ko: '요즘 줄임말이 너무 많아. 별다줄이야.', rom: 'Yojeum jurim-mal-i neomu mana. Byeoldajul-iya.', en: 'There are so many abbreviations lately. Everything gets shortened!' },
    caution: { level: 'warning', text: 'Has a grumpy older-person tone. Say it jokingly to friends — not to young people about their own slang.' }
  },
  {
    id: 'ittaga', cat: 'daily', ko: '이따가', rom: 'i-tta-ga',
    literal: '“a little later”',
    means: 'Later today / in a bit — a near “later”, unlike 나중에.',
    example: { ko: '이따가 연락할게요.', rom: 'Ittaga yeollak-hal-geyo.', en: 'I will message you later.' },
    caution: { level: 'casual', text: 'With friends: 이따 or 이따가. 나중에 is safer in formal settings (later, at some point).' }
  },
  {
    id: 'sugohaseyo', cat: 'daily', ko: '수고하세요', rom: 'su-go-ha-se-yo',
    literal: '“work hard”',
    means: 'Thanks for your hard work — said to shop clerks, couriers and delivery drivers.',
    example: { ko: '수고하세요! 좋은 하루 보내세요.', rom: 'Sugo-haseyo! Joeun haru bonaeseyo.', en: 'Thanks for your hard work! Have a good day.' },
    caution: { level: 'warning', text: 'Say it to workers, NOT to bosses or elders — it can sound patronizing. When the work is finished, say 수고하셨습니다 instead.' }
  },

  /* -------- Trendy Slang -------- */
  {
    id: 'jonmatteng', cat: 'slang', ko: '존맛탱 (JMT)', rom: 'jon-mat-teng',
    literal: '“존 (intensifier) + 맛 (taste) + 탱 (playful ending)”',
    means: 'Insanely delicious — internet slang praise for food.',
    example: { ko: '이 떡볶이 진짜 존맛탱이야.', rom: 'I tteokbokki jinjja jon-matteng-iya.', en: 'This tteokbokki is insanely good.' },
    caution: { level: 'slang', text: '존 comes from strong profanity. Meme-only: never to elders, teachers or in polite company — use 진짜 맛있어요 instead.' }
  },
  {
    id: 'gatsaeng', cat: 'slang', ko: '갓생', rom: 'gat-saeng',
    literal: '“God + life”',
    means: 'A hyper-productive “god-tier” life — 6 a.m. workouts, no procrastination.',
    example: { ko: '이번 달은 갓생 살아 보려고요.', rom: 'Ibeon dal-eun gat-saeng sal-a boryeogoyo.', en: 'I am trying the productive “god-tier” life this month.' },
    caution: { level: 'casual', text: 'Internet slang. Fine with friends and on social media; slightly cheeky at work.' }
  },
  {
    id: 'injeong', cat: 'slang', ko: '인정', rom: 'in-jeong',
    literal: '“recognition / approval”',
    means: 'Facts. / Fair enough. — pure agreement.',
    example: { ko: '인정! 너 말이 맞아.', rom: 'Injeong! Neo mal-i maja.', en: 'Facts! You are right.' },
    caution: { level: 'casual', text: 'Very casual. Dropping it in a meeting gets a laugh; 인정합니다 is joking-formal.' }
  },
  {
    id: 'kkuljaem', cat: 'slang', ko: '꿀잼', rom: 'kkul-jaem',
    literal: '“honey + fun”',
    means: 'Super fun — honey-sweet fun.',
    example: { ko: '어제 본 영화 꿀잼이었어.', rom: 'Eoje bon yeonghwa kkul-jaem-iseosseo.', en: 'The movie I saw yesterday was so fun.' },
    caution: { level: 'casual', text: 'Everyday slang. Its opposite 노잼 (no fun) is blunt — fine for a movie, harsh said to a friend’s plan.' }
  },
  {
    id: 'real', cat: 'slang', ko: '레알', rom: 're-al',
    literal: 'from English “real”',
    means: 'For real / seriously.',
    example: { ko: '레알? 진짜야?', rom: 'Real? Jinjja-ya?', en: 'For real? Really?' },
    caution: { level: 'casual', text: 'Casual and a bit older-school slang. Use with friends; 진짜 is the neutral option.' }
  },
  {
    id: 'kebake', cat: 'slang', ko: '케바케', rom: 'ke-ba-ke',
    literal: '“case by case” shortened',
    means: 'It depends — it varies by situation.',
    example: { ko: '맛집은 사람마다 다르니까 케바케지.', rom: 'Matjib-eun saram-mada dareunikka kebake-ji.', en: 'Great restaurants depend on who you ask — it is case by case.' },
    caution: { level: 'casual', text: 'Office and internet shorthand. Fine in casual conversation and chat; write 경우에 따라 in formal reports.' }
  },
  {
    id: 'noejeol', cat: 'slang', ko: '뇌절', rom: 'noe-jeol',
    literal: '“brain cut”',
    means: 'Cringe / “you are pushing it too far” — a move that ruins the mood.',
    example: { ko: '그 농담은 좀 뇌절이야.', rom: 'Geu nongdam-eun jom noejeol-iya.', en: 'That joke was a bit too much.' },
    caution: { level: 'slang', text: 'Negative by design. Keep it to friends — never to elders, teachers or at work.' }
  },
  {
    id: 'ounwan', cat: 'slang', ko: '오운완', rom: 'o-un-wan',
    literal: '“오늘 운동 완료” — today’s workout, complete',
    means: 'Workout done for today! — posted after hitting the gym.',
    example: { ko: '오운완! 오늘도 운동 완료.', rom: 'O-un-wan! Oneul-do undong wallyo.', en: 'Workout done! Another day complete.' },
    caution: { level: 'slang', text: 'Gym-internet shorthand, like a hashtag. Not spoken in formal settings.' }
  }
];

/* ---------- 3. ARIRANG (the only song) --------------------- */

const ARIRANG = {
  ko: '아리랑',
  en: 'Arirang',
  sub: 'Gyeonggi folk song · 3/4 semachi · Public domain',
  about: 'Arirang is Korea\'s best-loved folk song — sung for centuries on both sides of the border. Tap any line to jump there, or loop one line until it sticks.',
  file: 'audio/arirang.mp3',
  duration: 41.2,
  lines: [
    { t: 0.0,   ko: '아리랑 아리랑 아라리요',       rom: 'A-ri-rang a-ri-rang a-ra-ri-yo',      en: 'Arirang, Arirang, Arariyo —' },
    { t: 6.43,  ko: '아리랑 고개로 넘어간다',       rom: 'A-ri-rang go-gae-ro neo-meo-gan-da', en: 'over the Arirang Pass I go.' },
    { t: 12.86, ko: '나를 버리고 가시는 님은',        rom: 'Na-reul beo-ri-go ga-si-neun nim-eun', en: 'My love, who leaves me behind,' },
    { t: 19.29, ko: '십리도 못 가서 발병 난다',      rom: 'Sim-ni-do mot ga-seo bal-byeong nan-da', en: 'won\'t get ten li before his feet give out.' },
    { t: 25.71, ko: '아리랑 아리랑 아라리요',       rom: 'A-ri-rang a-ri-rang a-ra-ri-yo',      en: 'Arirang, Arirang, Arariyo —' },
    { t: 32.14, ko: '아리랑 고개로 넘어간다',       rom: 'A-ri-rang go-gae-ro neo-meo-gan-da', en: 'over the Arirang Pass I go.' }
  ]
};

/* ---------- 4. Common correction rules --------------------- */

const FIX_RULES = [
  { re: /안녕하세여|안녕하세용/g, to: '안녕하세요', tag: 'spelling', why: 'The polite greeting ends in -세요 (ㅇ), not -세여.' },
  { re: /감사함니다|감사합니당|감사하밉니다/g, to: '감사합니다', tag: 'spelling', why: 'It is 합니다 with ㅂ, not ㅁ (함니다).' },
  { re: /고맙습니다요|고맙슴니다/g, to: '고맙습니다', tag: 'spelling', why: '고맙습니다 already means “thank you” — no extra 요 needed.' },
  { re: /고마워여|고마워용/g, to: '고마워요', tag: 'spelling', why: 'The polite ending is -워요: 고마워요 (not -워여).' },
  { re: /미안해여|미안해용/g, to: '미안해요', tag: 'spelling', why: 'The polite ending is -해요: 미안해요 (not -해여).' },
  { re: /주세여|주새요|주세요여|주세용/g, to: '주세요', tag: 'spelling', why: '주세요 is spelled 세 + 요 — no ㅇ on 세.' },
  { re: /얼마에요/g, to: '얼마예요', tag: 'spelling', why: 'After a vowel, the polite ending is 예요: 얼마예요.' },
  { re: /뭐에요/g, to: '뭐예요', tag: 'spelling', why: 'After a vowel, the polite ending is 예요: 뭐예요.' },
  { re: /어디에요/g, to: '어디예요', tag: 'spelling', why: '어디 ends in a vowel, so it takes 예요: 어디예요.' },
  { re: /누구에요/g, to: '누구예요', tag: 'spelling', why: '누구 ends in a vowel, so it takes 예요: 누구예요.' },
  { re: /되요|돼여/g, to: '돼요', tag: 'spelling', why: '돼요 is the short form of 되어요. “되요” is not standard.' },
  { re: /할께요|할게여/g, to: '할게요', tag: 'spelling', why: 'It is spelled 할게요 with ㅔ, not ㅐ.' },
  { re: /한잔/g, to: '한 잔', tag: 'spacing', why: 'Counters are written with a space: 한 잔, 두 잔.' },
  { re: /한개/g, to: '한 개', tag: 'spacing', why: 'The counter is written with a space: 한 개.' },
  { re: /두개/g, to: '두 개', tag: 'spacing', why: 'The counter is written with a space: 두 개.' },
  { re: /세개/g, to: '세 개', tag: 'spacing', why: 'The counter is written with a space: 세 개.' },
  { re: /네개/g, to: '네 개', tag: 'spacing', why: 'The counter is written with a space: 네 개.' },
  { re: /몇시/g, to: '몇 시', tag: 'spacing', why: '몇 + counter is written with a space: 몇 시.' },
  { re: /몇명/g, to: '몇 명', tag: 'spacing', why: '몇 + counter is written with a space: 몇 명.' },
  { re: /몇분/g, to: '몇 분', tag: 'spacing', why: '몇 + counter is written with a space: 몇 분.' },
  { re: /몇개/g, to: '몇 개', tag: 'spacing', why: '몇 + counter is written with a space: 몇 개.' },
  { re: /두인분/g, to: '두 인분', tag: 'spacing', why: 'The counter is written with a space: 두 인분.' },
  { re: /한접시/g, to: '한 접시', tag: 'spacing', why: 'The counter is written with a space: 한 접시.' },
  { re: /두줄/g, to: '두 줄', tag: 'spacing', why: 'The counter is written with a space: 두 줄.' },
  { re: /아이스아메리카노/g, to: '아이스 아메리카노', tag: 'spacing', why: '아이스 and 아메리카노 are written as two words: 아이스 아메리카노.' },
  { re: /레잇체크아웃|레이트체크아웃/g, to: '레이트 체크아웃', tag: 'spacing', why: 'Write it as two words: 레이트 체크아웃.' },
  { re: /체크인하러/g, to: '체크인하러', tag: 'spacing', why: '체크인 is fine as one word here.' },
  { re: /(포장|주문|계산|확인|연락)해주세요/g, to: null, tag: 'spacing', why: 'Write 해 주세요 with a space: 포장해 주세요, 주문해 주세요.' },
  { re: /(샷|시럽)(추가|적게)해주세요/g, to: null, tag: 'spacing', why: 'Write 해 주세요 with a space.' },
  { re: /바나나 우유/g, to: '바나나우유', tag: 'word', why: 'The Korean snack is one word: 바나나우유.' }
];

/* ---------- 5. Static copy --------------------------------- */

const APP_COPY = {
  tagline: 'Real Korean · Myeongdong',
  heroTitle: 'Myeongdong, Seoul',
  heroSub: 'Step into a real shop, chat with the clerk, and pick up the Korean nobody teaches in class.',
  aiNote: 'Offline dialogue brain active. Connect OpenAI, Gemini or your own proxy in Settings anytime.',
  storeCreditNote: 'Real photos · Wikimedia Commons',
  noVoice: 'This device has no Korean voice installed — read the romanization instead.'
};

/* ---------- 6. Free-talk knowledge per venue (offline engine + AI prompt) ---- */
/*
  Every topic: { id, k:[keywords matched on squashed text], r: reply | [varied replies] }.
  Replies are { ko, rom, en }. Specific topics come before general ones.
  Used by OfflineEngine.respond() when the learner types something that is not
  one of the stage chips — so the conversation keeps flowing over many turns.
*/

const FREE_TALK = {
  gs25: {
    label: 'GS25 편의점 — 24-hour convenience store in Myeongdong',
    facts: 'Open 24 hours. Banana milk is in the third fridge section, ice cups are beside the door. Microwave and hot-water kettle by the counter. Cards, cash and Samsung Pay accepted. Plastic bag costs 100 won. No customer toilet (use the subway station). Clerks are friendly and speak a little English.',
    suggest: [
      { chip: '이거 얼마예요?', en: 'How much is this?' },
      { chip: '뭐가 인기 있어요?', en: 'What is popular?' },
      { chip: '전자레인지 써도 돼요?', en: 'Can I use the microwave?' },
      { chip: '화장실 어디 있어요?', en: 'Where is the toilet?' }
    ],
    topics: [
      { id: 'banana-milk', k: ['바나나우유', '바나나', 'bananamilk', 'banana'], r: [
        { ko: '바나나우유요? 냉장고 세 번째 칸에 있어요. 하나 드릴까요?', rom: 'Bananauyu-yo? Naengjanggo se beonjjae kane isseoyo. Hana deurilkkayo?', en: 'Banana milk? It\'s in the third fridge section. Shall I get you one?' },
        { ko: '네, 바나나우유 여기 있어요. 차갑게 드릴까요?', rom: 'Ne, bananauyu yeogi isseoyo. Chagapge deurilkkayo?', en: 'Yes, here is the banana milk. Would you like it cold?' }
      ] },
      { id: 'milk', k: ['우유', '딸기우유', '초코우유', 'milk'], r: [
        { ko: '일반 우유는 냉장고 맨 위 칸에 있어요. 딸기우유도 있어요!', rom: 'Ilban uyu-neun naengjanggo maen wi kane isseoyo. Ttalgiuyu-do isseoyo!', en: 'Regular milk is on the top shelf of the fridge. We have strawberry milk too!' }
      ] },
      { id: 'ramen', k: ['라면', '컵라면', '신라면', '진라면', 'ramen', 'ramyeon'], r: [
        { ko: '컵라면은 창가 쪽 진열대에 있어요. 전자레인지랑 뜨거운 물도 드릴까요?', rom: 'Keomramyeon-eun changga jjok jinyeoldae-e isseoyo. Jeonjareinji-rang tteugeoun mul-do deurilkkayo?', en: 'Cup ramen is on the shelf by the window. Shall I show you the microwave and hot water too?' },
        { ko: '라면이요? 종류가 많아요. 신라면이 제일 잘 나가요.', rom: 'Ramyeon-iyo? Jongnyu-ga manayo. Sillamyeon-i jeil jal nagayo.', en: 'Ramen? We have lots of kinds. Shin Ramyun is the best seller.' }
      ] },
      { id: 'kimbap', k: ['삼각김밥', '김밥', '주먹밥', 'kimbap', 'gimbap'], r: [
        { ko: '삼각김밥은 계산대 옆에 있어요. 참치마요랑 매운 참치가 인기예요.', rom: 'Samgakgimbap-eun gyesandae yeope isseoyo. Chamchimaryo-rang maeun chamchi-ga inkiyeyo.', en: 'Triangle kimbap is next to the counter. Tuna mayo and spicy tuna are popular.' }
      ] },
      { id: 'drink', k: ['음료', '콜라', '사이다', '주스', '커피', '아메리카노', '물', '생수', 'drink', 'cola', 'water'], r: [
        { ko: '음료는 냉장고 두 번째 칸에 가득 있어요. 콜라, 사이다, 커피 다 있어요.', rom: 'Eumnyo-neun naengjanggo du beonjjae kane gadeuk isseoyo. Kolla, saida, keopi da isseoyo.', en: 'Drinks fill the second fridge section. We have cola, cider and coffee.' },
        { ko: '생수는 냉장고 맨 아래 칸에 있어요. 한 병에 800원이에요.', rom: 'Saengsu-neun naengjanggo maen arae kane isseoyo. Han byeong-e 800-won-ieyo.', en: 'Water is on the bottom shelf of the fridge. It\'s 800 won a bottle.' }
      ] },
      { id: 'icecream', k: ['아이스크림', '빙그레', '메론바', '녹차마루', 'icecream', 'ice cream'], r: [
        { ko: '아이스크림은 매장 안쪽 냉동고에 있어요. 메론바가 여행자분들한테 인기예요!', rom: 'Aiseukeurim-eun maejang anjjok naengdonggo-e isseoyo. Meronba-ga yeohaengjabun-deul-hante inkiyeyo!', en: 'Ice cream is in the freezer at the back. Melon Bar is popular with travellers!' }
      ] },
      { id: 'snack', k: ['과자', '초콜릿', '과자', '빵', '도시락', '껌', 'snack', 'chocolate', 'bread'], r: [
        { ko: '과자랑 빵은 왼쪽 진열대에 있어요. 도시락은 계산대 옆 냉장고에 있어요.', rom: 'Gwaja-rang ppang-eun oenjjok jinyeoldae-e isseoyo. Dosirak-eun gyesandae yeop naengjanggo-e isseoyo.', en: 'Snacks and bread are on the left shelves. Lunch boxes are in the fridge next to the counter.' }
      ] },
      { id: 'beer', k: ['맥주', '소주', '막걸리', '술', 'beer', 'soju'], r: [
        { ko: '맥주랑 소주는 맨 안쪽 냉장고에 있어요. 신분증 한번 확인할게요.', rom: 'Maekju-rang soju-neun maen anjjok naengjanggo-e isseoyo. Sinbunjeung hanbeon hwaginhalgeyo.', en: 'Beer and soju are in the back fridge. Let me check your ID for a moment.' }
      ] },
      { id: 'goods', k: ['배터리', '충전기', '우산', '마스크', '담배', 'battery', 'charger', 'umbrella', 'mask'], r: [
        { ko: '우산이랑 배터리, 충전기는 계산대 앞에 있어요.', rom: 'Usan-irang baeteori, chungjeongi-neun gyesandae ap-e isseoyo.', en: 'Umbrellas, batteries and chargers are in front of the counter.' }
      ] },
      { id: 'price', k: ['얼마', '가격', '비싸', 'howmuch', 'price', 'cost'], r: [
        { ko: '바나나우유는 1,700원, 컵라면은 1,200원이에요. 뭐 찾으시는 거 있으세요?', rom: 'Bananauyu-neun 1,700-won, keomramyeon-eun 1,200-won-ieyo. Mwo chajeusineun geo isseuseyo?', en: 'Banana milk is 1,700 won and cup ramen is 1,200 won. Anything you\'re looking for?' }
      ] },
      { id: 'microwave', k: ['전자레인지', '데워', '따뜻하게', 'microwave', 'hotwater', '뜨거운물'], r: [
        { ko: '네, 계산대 옆 전자레인지 쓰시면 돼요. 버튼 누르는 거 도와드릴게요.', rom: 'Ne, gyesandae yeop jeonjareinji sseusimyeon dwaeyo. Beoteun nureuneun geo dowadeurilgeyo.', en: 'Yes, you can use the microwave next to the counter. I\'ll help you press the buttons.' }
      ] },
      { id: 'bag', k: ['봉투', '가방', '비닐', 'bag'], r: [
        { ko: '봉투는 100원이에요. 하나 드릴까요?', rom: 'Bongtu-neun 100-won-ieyo. Hana deurilkkayo?', en: 'A bag is 100 won. Would you like one?' }
      ] },
      { id: 'receipt', k: ['영수증', 'receipt'], r: [
        { ko: '네, 영수증 여기 있어요. 카드 영수증도 뽑아 드릴까요?', rom: 'Ne, yeongsujeung yeogi isseoyo. Kadeu yeongsujeung-do ppoba deurilkkayo?', en: 'Yes, here\'s your receipt. Would you like the card receipt too?' }
      ] },
      { id: 'pay-card', k: ['카드', '삼성페이', '애플페이', '간편결제', '페이', 'card', 'pay'], r: [
        { ko: '네, 카드 돼요. 여기 카드 단말기에 대 주세요.', rom: 'Ne, kadeu dwaeyo. Yeogi kadeu danmalgi-e dae juseyo.', en: 'Yes, card is fine. Tap it on the card reader here.' }
      ] },
      { id: 'pay-cash', k: ['현금', '현찰', 'cash'], r: [
        { ko: '현금이요? 네, 거스름돈 준비해 드릴게요.', rom: 'Hyeongeum-iyo? Ne, geoseureumdon junbihae deurilgeyo.', en: 'Cash? Sure, I\'ll get your change ready.' }
      ] },
      { id: 'ice-cup', k: ['얼음컵', '얼음', 'icecup', 'ice'], r: [
        { ko: '얼음컵은 출입문 옆에 있어요. 하나 가져오실래요?', rom: 'Eoreumkeop-eun churimmun yeope isseoyo. Hana gajyeoosillaeyo?', en: 'Ice cups are next to the door. Would you like to grab one?' }
      ] },
      { id: 'recommend', k: ['추천', '인기', '맛있', '뭐먹', '뭐가좋', 'best', 'popular', 'recommend'], r: [
        { ko: '여행자분들은 바나나우유랑 삼각김밥을 제일 많이 사 가요. 컵라면도 인기예요!', rom: 'Yeohaengjabun-deureun bananauyu-rang samgakgimbap-eul jeil mani sa gayo. Keomramyeon-do inkiyeyo!', en: 'Travellers buy banana milk and triangle kimbap the most. Cup ramen is popular too!' }
      ] },
      { id: 'where', k: ['어디', '찾아', 'where'], r: [
        { ko: '어떤 거 찾으세요? 말씀해 주시면 바로 알려 드릴게요.', rom: 'Eotteon geo chajeuseyo? Malsseumhae jusimyeon baro allyeo deurilgeyo.', en: 'What are you looking for? Tell me and I\'ll point you right to it.' }
      ] },
      { id: 'wifi', k: ['와이파이', 'wifi', '비밀번호'], r: [
        { ko: '와이파이 이름은 GS25_WIFI, 비밀번호는 12345678이에요.', rom: 'Waipai ireum-eun GS25_WIFI, bimilbeonho-neun 12345678-ieyo.', en: 'The Wi-Fi name is GS25_WIFI and the password is 12345678.' }
      ] },
      { id: 'toilet', k: ['화장실', 'toilet', 'restroom', 'bathroom'], r: [
        { ko: '죄송하지만 손님용 화장실은 없어요. 지하철역 쪽에 공용 화장실이 있어요.', rom: 'Joesonghajiman sonnim-yong hwajangsil-eun eopseoyo. Jihacheollyeok jjok-e gongyong hwajangsil-i isseoyo.', en: 'Sorry, we don\'t have a customer toilet. There\'s a public one near the subway station.' }
      ] },
      { id: 'hours', k: ['몇시', '언제까지', '24시', '24시간', '문열', '영업', 'hours', 'open'], r: [
        { ko: '저희는 24시간 연중무휴예요. 언제든 편하게 오세요!', rom: 'Jeohui-neun 24-sigan yeonjungmuhyuyeyo. Eonjedeun pyeonhage oseyo!', en: 'We\'re open 24 hours, every day. Come by anytime!' }
      ] },
      { id: 'tax', k: ['면세', '택스리펀', 'tax', 'refund'], r: [
        { ko: '네, 외국인 관광객 택스 리펀 안내문 여기 있어요. 여권 보여 주시겠어요?', rom: 'Ne, oegugin gwan-gwanggaek taekseu ripeon annaemun yeogi isseoyo. Yeogwon boyeo jusigesseoyo?', en: 'Yes, here\'s the tax refund guide for foreign visitors. Could I see your passport?' }
      ] }
    ]
  },

  cafe: {
    label: '서울 카페 — cosy corner cafe with books and outdoor terrace',
    facts: 'Americanos 4,500 won, lattes 5,000 won, cold brew 5,300 won, vanilla latte is popular today. Sizes: Tall 355ml, Grande 470ml, Venti 590ml. Extra shot +500 won, decaf +500 won. Wi-Fi: SeoulCafe / coffee2026. Water and cups at the self-service bar. Toilet at the back, code 2580. Open 8am–10pm. Outdoor terrace tables on the street.',
    suggest: [
      { chip: '추천 메뉴 있어요?', en: 'Any recommendations?' },
      { chip: '따뜻하게 마실 수 있어요?', en: 'Can I have it hot?' },
      { chip: '와이파이 비밀번호 뭐예요?', en: 'What is the Wi-Fi password?' },
      { chip: '포장해 주세요', en: 'To go, please' }
    ],
    topics: [
      { id: 'americano', k: ['아메리카노', '아아', 'americano'], r: [
        { ko: '아이스 아메리카노요? 사이즈는 톨, 그란데 중에 어떤 걸로 드릴까요?', rom: 'Aiseu amerikano-yo? Saijeu-neun tol, geurande jung-e eotteon geol-lo deurilkkayo?', en: 'Iced americano? Which size would you like — Tall or Grande?' },
        { ko: '아메리카노는 4,500원이에요. 차갑게 드릴까요, 따뜻하게 드릴까요?', rom: 'Amerikano-neun 4,500-won-ieyo. Chagapge deurilkkayo, ttatteuthage deurilkkayo?', en: 'An americano is 4,500 won. Would you like it iced or hot?' }
      ] },
      { id: 'latte', k: ['라떼', '라테', '카푸치노', '바닐라', '모카', '초코', 'latte', 'cappuccino', 'mocha'], r: [
        { ko: '라떼요? 따뜻하게 드릴까요, 차갑게 드릴까요? 오늘 바닐라 라떼가 인기예요.', rom: 'Latte-yo? Ttatteuthage deurilkkayo, chagapge deurilkkayo? Oneul banilla latte-ga inkiyeyo.', en: 'A latte? Hot or iced? The vanilla latte is popular today.' }
      ] },
      { id: 'coldbrew', k: ['콜드브루', '더치', 'coldbrew', 'cold brew'], r: [
        { ko: '콜드브루는 5,300원이에요. 부드럽고 진해요. 하나 드릴까요?', rom: 'Koldeubeuru-neun 5,300-won-ieyo. Budeureopgo jinhaeyo. Hana deurilkkayo?', en: 'Cold brew is 5,300 won. It\'s smooth and strong. Shall I get you one?' }
      ] },
      { id: 'tea', k: ['녹차', '홍차', '캐모마일', '허브', '차', 'tea'], r: [
        { ko: '녹차랑 캐모마일, 유자차가 있어요. 따뜻하게 드릴까요?', rom: 'Nokcha-rang kaemomail, yujacha-ga isseoyo. Ttatteuthage deurilkkayo?', en: 'We have green tea, chamomile and citron tea. Would you like it hot?' }
      ] },
      { id: 'juice', k: ['주스', '에이드', '스무디', 'juice', 'ade'], r: [
        { ko: '자몽주스랑 레몬에이드가 있어요. 시원하게 드릴까요?', rom: 'Jamongjuseu-rang remon-eideu-ga isseoyo. Siwonhage deurilkkayo?', en: 'We have grapefruit juice and lemonade. Serve it cold?' }
      ] },
      { id: 'dessert', k: ['케이크', '베이글', '샌드위치', '디저트', '빵', '쿠키', 'cake', 'bagel', 'sandwich', 'dessert'], r: [
        { ko: '치즈 케이크랑 베이글이 오늘 나왔어요. 같이 드릴까요?', rom: 'Chijeu keikeu-rang beigeul-i oneul nawasseoyo. Gachi deurilkkayo?', en: 'Cheesecake and bagels came out today. Would you like one with your drink?' }
      ] },
      { id: 'hot', k: ['따뜻', '뜨거', '핫', 'hot', '온'], r: [
        { ko: '네, 따뜻하게 드릴게요. 컵은 종이컵으로 드릴까요?', rom: 'Ne, ttatteuthage deurilgeyo. Keop-eun jong-ikeop-euro deurilkkayo?', en: 'Sure, I\'ll make it hot. Shall I put it in a paper cup?' }
      ] },
      { id: 'iced', k: ['차갑', '아이스', '냉', 'ice', 'iced', '시원'], r: [
        { ko: '네, 차갑게 드릴게요. 얼음 많이 넣어 드릴까요?', rom: 'Ne, chagapge deurilgeyo. Eoreum mani neo-eo deurilkkayo?', en: 'Sure, I\'ll make it iced. Want lots of ice?' }
      ] },
      { id: 'decaf', k: ['디카페인', 'decaf'], r: [
        { ko: '네, 디카페인으로 바꿔 드릴게요. 500원 추가예요.', rom: 'Ne, dikapein-euro bakkwo deurilgeyo. 500-won chuga-yeyo.', en: 'Yes, I can switch it to decaf. That\'s 500 won extra.' }
      ] },
      { id: 'size', k: ['사이즈', '톨', '그란데', '벤티', 'size', 'tall', 'grande', 'venti'], r: [
        { ko: '톨은 355ml, 그란데는 470ml예요. 어떤 사이즈로 드릴까요?', rom: 'Tol-eun 355ml, geurande-neun 470ml-yeyo. Eotteon saijeu-ro deurilkkayo?', en: 'Tall is 355ml and Grande is 470ml. Which size would you like?' }
      ] },
      { id: 'shot', k: ['샷', '에스프레소', 'shot', 'espresso'], r: [
        { ko: '샷 추가해 드릴까요? 500원이에요.', rom: 'Syat chuga-hae deurilkkayo? 500-won-ieyo.', en: 'Would you like an extra shot? It\'s 500 won.' }
      ] },
      { id: 'syrup', k: ['시럽', '덜달', '달게', '달지', 'syrup', 'sweet'], r: [
        { ko: '네, 시럽은 적게 넣어 드릴게요. 덜 달게 해 드릴게요.', rom: 'Ne, sireop-eun jeokge neo-eo deurilgeyo. Deol dalge hae deurilgeyo.', en: 'Sure, just a little syrup. I\'ll make it less sweet.' }
      ] },
      { id: 'togo', k: ['포장', '테이크아웃', '가지고', 'togo', 'takeout', 'takeaway'], r: [
        { ko: '네, 포장해 드릴게요. 컵 뚜껑이랑 캐리어 씌워 드릴게요.', rom: 'Ne, pojanghae deurilgeyo. Keop ttukkeong-irang kaerieo ssiwo deurilgeyo.', en: 'Sure, I\'ll pack it to go. I\'ll add a lid and a carrier.' }
      ] },
      { id: 'forhere', k: ['여기서', '먹고', '매장', 'forhere', 'here'], r: [
        { ko: '네, 매장에서 드시는 거죠? 창가 자리가 비어 있어요.', rom: 'Ne, maejang-eseo deusineun geo-jyo? Changga jari-ga bieo isseoyo.', en: 'Sure, for here? The window seat is free.' }
      ] },
      { id: 'price', k: ['얼마', '가격', '비싸', 'howmuch', 'price', 'cost'], r: [
        { ko: '아메리카노는 4,500원, 라떼는 5,000원이에요. 케이크는 6,500원이에요.', rom: 'Amerikano-neun 4,500-won, latte-neun 5,000-won-ieyo. Keikeu-neun 6,500-won-ieyo.', en: 'Americano is 4,500 won, latte is 5,000 won, and cake is 6,500 won.' }
      ] },
      { id: 'recommend', k: ['추천', '인기', '뭐가맛있', '뭐마실', '뭐가좋', 'best', 'popular', 'recommend'], r: [
        { ko: '오늘은 콜드브루랑 바닐라 라떼가 인기예요. 케이크랑 같이 드셔 보세요!', rom: 'Oneul-eun koldeubeuru-rang banilla latte-ga inkiyeyo. Keikeu-rang gachi deusyeo boseyo!', en: 'Today\'s favourites are cold brew and vanilla latte. Try one with a slice of cake!' }
      ] },
      { id: 'wifi', k: ['와이파이', 'wifi', '비밀번호'], r: [
        { ko: '와이파이 이름은 SeoulCafe, 비밀번호는 coffee2026이에요.', rom: 'Waipai ireum-eun SeoulCafe, bimilbeonho-neun coffee2026-ieyo.', en: 'The Wi-Fi name is SeoulCafe and the password is coffee2026.' }
      ] },
      { id: 'water', k: ['물', 'water'], r: [
        { ko: '물은 셀프바에 있어요. 컵도 거기 있어요.', rom: 'Mul-eun selpeuba-e isseoyo. Keop-do geogi isseoyo.', en: 'Water is at the self-service bar. Cups are there too.' }
      ] },
      { id: 'toilet', k: ['화장실', 'toilet', 'restroom', 'bathroom'], r: [
        { ko: '화장실은 매장 뒤쪽에 있어요. 문 비밀번호는 2580이에요.', rom: 'Hwajangsil-eun maejang dwijjok-e isseoyo. Mun bimilbeonho-neun 2580-ieyo.', en: 'The toilet is at the back of the cafe. The door code is 2580.' }
      ] },
      { id: 'pay-card', k: ['카드', '삼성페이', '애플페이', '간편결제', '페이', 'card'], r: [
        { ko: '네, 카드 여기서 결제해 주세요.', rom: 'Ne, kadeu yeogiseo gyeoljehae juseyo.', en: 'Sure, please pay by card here.' }
      ] },
      { id: 'pay-cash', k: ['현금', '현찰', 'cash'], r: [
        { ko: '현금이요? 네, 거스름돈 준비해 드릴게요.', rom: 'Hyeongeum-iyo? Ne, geoseureumdon junbihae deurilgeyo.', en: 'Cash? Sure, I\'ll get your change ready.' }
      ] },
      { id: 'receipt', k: ['영수증', 'receipt'], r: [
        { ko: '네, 영수증 뽑아 드릴게요.', rom: 'Ne, yeongsujeung ppoba deurilgeyo.', en: 'Sure, I\'ll print your receipt.' }
      ] },
      { id: 'hours', k: ['몇시', '문닫', '영업', '언제', 'hours', 'open'], r: [
        { ko: '아침 8시부터 밤 10시까지 해요.', rom: 'Achim 8-si-buteo bam 10-si-kkaji haeyo.', en: 'We\'re open from 8am to 10pm.' }
      ] }
    ]
  },

  bunsik: {
    label: '을지로 분식집 — Myeongdong snack shop (tteokbokki, sundae, fried snacks)',
    facts: 'Tteokbokki 4,000 won a portion, sundae 5,000 won a plate, fried snacks 500 won each, kimbap 3,500 won, ramen 4,000 won. Two portions of tteokbokki + one sundae = 12,000 won. Spice levels: mild (덜 맵게), normal (보통), very spicy (아주 맵게). Cheese topping +2,000 won. Water is self-service next to the spoon box. Free soup refills. Cards and cash accepted. Takeout available. Open 10am–9pm. No customer toilet.',
    suggest: [
      { chip: '뭐가 제일 유명해요?', en: 'What is the most famous dish?' },
      { chip: '물 좀 주세요', en: 'Water, please' },
      { chip: '국물 더 주세요', en: 'More soup, please' },
      { chip: '얼마예요?', en: 'How much is it?' }
    ],
    topics: [
      { id: 'tteokbokki', k: ['떡볶이', '떡볶', 'tteokbokki', 'ddukbokki'], r: [
        { ko: '떡볶이는 1인분에 4,000원이에요. 몇 인분 드릴까요?', rom: 'Tteokbokki-neun 1-inbun-e 4,000-won-ieyo. Myeot inbun deurilkkayo?', en: 'Tteokbokki is 4,000 won a portion. How many portions would you like?' },
        { ko: '떡볶이요? 네, 바로 끓여 드릴게요. 맵기는 어떻게 해 드릴까요?', rom: 'Tteokbokki-yo? Ne, baro kkeuryeo deurilgeyo. Maepgi-neun eotteoke hae deurilkkayo?', en: 'Tteokbokki? Sure, I\'ll cook it fresh. How spicy would you like it?' }
      ] },
      { id: 'sundae', k: ['순대', 'sundae'], r: [
        { ko: '순대 한 접시는 5,000원이에요. 떡볶이랑 같이 드시면 딱 좋아요.', rom: 'Sundae han jeopsi-neun 5,000-won-ieyo. Tteokbokki-rang gachi deusimyeon ttak joayo.', en: 'A plate of sundae is 5,000 won. It goes great with tteokbokki.' }
      ] },
      { id: 'fried', k: ['튀김', '만두', '고구마', '오징어튀김', 'fried', 'dumpling'], r: [
        { ko: '튀김은 하나에 500원이에요. 오징어튀김과 김말이를 많이 드세요.', rom: 'Twigim-eun hana-e 500-won-ieyo. Ojing-eotwigim-gwa gimmari-reul mani deuseyo.', en: 'Fried snacks are 500 won each. People love the squid and seaweed rolls.' }
      ] },
      { id: 'kimbap', k: ['김밥', '라면', '어묵', '오뎅', '쫄면', '만두국', 'kimbap', 'ramen'], r: [
        { ko: '김밥은 3,500원, 라면은 4,000원이에요. 어묵 국물은 무료예요!', rom: 'Gimbap-eun 3,500-won, ramyeon-eun 4,000-won-ieyo. Eomuk gukmul-eun muyoyeyo!', en: 'Kimbap is 3,500 won and ramen is 4,000 won. Fish-cake soup is free!' }
      ] },
      { id: 'portion', k: ['인분', '한접시', '두접시', '몇인분', 'portion'], r: [
        { ko: '몇 인분이요? 하나면 4,000원, 두 인분이면 8,000원이에요.', rom: 'Myeot inbun-iyo? Hana-myeon 4,000-won, du inbun-imyeon 8,000-won-ieyo.', en: 'How many portions? One is 4,000 won and two is 8,000 won.' }
      ] },
      { id: 'spicy-mild', k: ['안맵', '안매', '덜맵', '덜매', '순한', '맵지않', 'notspicy', 'mild'], r: [
        { ko: '네, 덜 맵게 해 드릴게요. 국물도 많이 안 맵게 해요. 걱정 마세요!', rom: 'Ne, deol maepge hae deurilgeyo. Gukmul-do mani an maepge haeyo. Geokjeong maseyo!', en: 'Sure, I\'ll make it mild. The soup won\'t be too spicy either. Don\'t worry!' }
      ] },
      { id: 'spicy-normal', k: ['보통', '적당', 'normal', 'medium'], r: [
        { ko: '네, 보통 맵기로 해 드릴게요.', rom: 'Ne, botong maepgi-ro hae deurilgeyo.', en: 'Sure, I\'ll make it medium spicy.' }
      ] },
      { id: 'spicy-hot', k: ['아주맵', '맵게', '매운', 'veryhot', 'spicy'], r: [
        { ko: '아주 맵게요? 네! 근데 꽤 매워요. 물컵 챙겨 드릴게요.', rom: 'Aju maepge-yo? Ne! Geunde kkwae maewoyo. Mulkeop chaenggyeo deurilgeyo.', en: 'Very spicy? Okay! But it\'s quite hot. I\'ll bring you a cup of water.' }
      ] },
      { id: 'cheese', k: ['치즈', '계란', '사리', '추가', 'cheese', 'egg'], r: [
        { ko: '치즈 사리 추가는 2,000원이에요. 삶은 달걀은 1,000원이에요. 넣어 드릴까요?', rom: 'Chijeu sari chuga-neun 2,000-won-ieyo. Salmeun dalgyal-eun 1,000-won-ieyo. Neo-eo deurilkkayo?', en: 'Adding cheese is 2,000 won and a boiled egg is 1,000 won. Shall I add one?' }
      ] },
      { id: 'water', k: ['물', '물컵', 'water'], r: [
        { ko: '물은 셀프예요. 저쪽 수저통 옆에 있어요. 컵에 떠 드세요.', rom: 'Mul-eun selpeu-yeyo. Jeojjok sujeotong yeop-e isseoyo. Keop-e tteo deuseyo.', en: 'Water is self-service, right next to the spoon box. Help yourself.' }
      ] },
      { id: 'refill', k: ['리필', '더주', '더', '국물', '많이', 'refill', 'more'], r: [
        { ko: '네, 국물 더 말아 드릴게요. 어묵도 하나 더 드릴까요?', rom: 'Ne, gukmul deo mara deurilgeyo. Eomuk-do hana deo deurilkkayo?', en: 'Sure, I\'ll refill the soup. Want one more fish cake too?' }
      ] },
      { id: 'price', k: ['얼마', '가격', '비싸', 'howmuch', 'price', 'cost'], r: [
        { ko: '떡볶이 두 인분에 순대 한 접시면 12,000원이에요. 떡볶이 한 인분은 4,000원이에요.', rom: 'Tteokbokki du inbun-e sundae han jeopsi-myeon 12,000-won-ieyo. Tteokbokki han inbun-eun 4,000-won-ieyo.', en: 'Two portions of tteokbokki and one sundae is 12,000 won. One portion of tteokbokki is 4,000 won.' }
      ] },
      { id: 'pay-card', k: ['카드', '삼성페이', '간편결제', '페이', 'card'], r: [
        { ko: '네, 카드 돼요. 여기 대 주세요.', rom: 'Ne, kadeu dwaeyo. Yeogi dae juseyo.', en: 'Yes, card is fine. Tap it here, please.' }
      ] },
      { id: 'pay-cash', k: ['현금', '현찰', 'cash'], r: [
        { ko: '네, 현금으로 받을게요. 거스름돈 여기 있어요.', rom: 'Ne, hyeongeum-euro badeulgeyo. Geoseureumdon yeogi isseoyo.', en: 'Sure, cash works. Here\'s your change.' }
      ] },
      { id: 'takeout', k: ['포장', '가지고', '테이크아웃', 'togo', 'takeout'], r: [
        { ko: '네, 포장해 드릴게요. 뚜껑 꼭 닫아 드릴게요.', rom: 'Ne, pojanghae deurilgeyo. Ttukkeong kkok dada deurilgeyo.', en: 'Sure, I\'ll pack it to go and close the lid tightly.' }
      ] },
      { id: 'forhere', k: ['여기서', '먹고', '매장', 'here'], r: [
        { ko: '네, 드시고 가세요. 한쪽에 자리가 있어요.', rom: 'Ne, deusigo gaseyo. Hanjjok-e jari-ga isseoyo.', en: 'Sure, eat in. There\'s a seat over there.' }
      ] },
      { id: 'receipt', k: ['영수증', 'receipt'], r: [
        { ko: '네, 영수증 여기 있어요.', rom: 'Ne, yeongsujeung yeogi isseoyo.', en: 'Yes, here\'s your receipt.' }
      ] },
      { id: 'recommend', k: ['추천', '인기', '뭐가맛있', '제일유명', '뭐먹', '유명', 'best', 'popular', 'recommend'], r: [
        { ko: '여긴 떡볶이랑 순대가 제일 유명해요. 튀김도 꼭 드셔 보세요!', rom: 'Yeogin tteokbokki-rang sundae-ga jeil yumyeonghaeyo. Twigim-do kkok deusyeo boseyo!', en: 'Tteokbokki and sundae are famous here. You must try the fried snacks too!' }
      ] },
      { id: 'toilet', k: ['화장실', 'toilet', 'restroom', 'bathroom'], r: [
        { ko: '죄송해요, 화장실은 없어요. 건물 밖 공영화장실을 이용해 주세요.', rom: 'Joesonghaeyo, hwajangsil-eun eopseoyo. Geonmul bak gongyonghwajangsil-eul iyonghae juseyo.', en: 'Sorry, there\'s no toilet here. Please use the public toilet outside the building.' }
      ] },
      { id: 'hours', k: ['몇시', '영업', '문닫', '언제', 'hours', 'open'], r: [
        { ko: '오전 10시부터 밤 9시까지 해요.', rom: 'Ojeon 10-si-buteo bam 9-si-kkaji haeyo.', en: 'We\'re open from 10am to 9pm.' }
      ] }
    ]
  },

  hotel: {
    label: '서울 호텔 — boutique hotel front desk in Myeongdong',
    facts: 'Check-in 3pm, check-out 12 noon. Late check-out until 2pm costs 30,000 won. Breakfast at the 1st-floor restaurant, 7–10am. Wi-Fi: SeoulHotel_Guest / welcome2026. Luggage storage free before and after check-in. Room service 11am–11pm. Fitness B1, pool open 6am–10pm. Non-smoking building. Airport limousine bus stop right outside, every 15 min. Myeongdong Station exit 6 is a 3-minute walk. Room 805 on the 8th floor for Mr. Minsu-style guests. 180,000 won per night with breakfast included. Front desk calls taxis and gives maps to nearby restaurants like Myeongdong Kyoja kalguksu.',
    suggest: [
      { chip: '조식 시간이 몇 시예요?', en: 'What time is breakfast?' },
      { chip: '와이파이 비밀번호 뭐예요?', en: 'What is the Wi-Fi password?' },
      { chip: '레이트 체크아웃 돼요?', en: 'Is late check-out possible?' },
      { chip: '짐 보관돼요?', en: 'Can you store my luggage?' }
    ],
    topics: [
      { id: 'checkin', k: ['체크인', '예약', '도착', '왔어요', 'checkin', 'reservation'], r: [
        { ko: '네, 체크인 도와드릴게요. 예약하신 성함이 어떻게 되세요?', rom: 'Ne, chekeuin dowadeurilgeyo. Yeyakhasin seongham-i eotteoke doeseyo?', en: 'Welcome, I\'ll help you check in. Could I have the name on the reservation?' },
        { ko: '어서 오세요! 체크인은 오후 3시부터인데, 지금 방이 준비되어 있어요.', rom: 'Eoseo oseyo! Chekeuin-eun ohu 3-si-buteo-inde, jigeum bang-i junbidoeeo isseoyo.', en: 'Welcome! Check-in starts at 3pm, but your room is ready now.' }
      ] },
      { id: 'wifi', k: ['와이파이', 'wifi', '비밀번호'], r: [
        { ko: '와이파이 이름은 SeoulHotel_Guest, 비밀번호는 welcome2026이에요.', rom: 'Waipai ireum-eun SeoulHotel_Guest, bimilbeonho-neun welcome2026-ieyo.', en: 'The Wi-Fi name is SeoulHotel_Guest and the password is welcome2026.' }
      ] },
      { id: 'breakfast', k: ['조식', '아침', '뷔페', 'breakfast'], r: [
        { ko: '조식은 1층 레스토랑에서 오전 7시부터 10시까지 뷔페로 드실 수 있어요.', rom: 'Josik-eun 1-cheung reseutorang-eseo ojeon 7-si-buteo 10-si-kkaji bwipe-ro deusil su isseoyo.', en: 'Breakfast is a buffet at the 1st-floor restaurant from 7am to 10am.' }
      ] },
      { id: 'checkout', k: ['체크아웃', '늦게', '레이트', '연장', 'checkout', 'late'], r: [
        { ko: '체크아웃은 12시까지예요. 레이트 체크아웃은 2시까지 가능하고 30,000원이에요.', rom: 'Chekeuaut-eun 12-si-kkaji-yeyo. Reiteu chekeuaut-eun 2-si-kkaji ganeunghago 30,000-won-ieyo.', en: 'Check-out is at 12 noon. Late check-out is until 2pm for 30,000 won.' }
      ] },
      { id: 'luggage', k: ['짐', '수하물', '보관', '캐리어', 'luggage', 'baggage'], r: [
        { ko: '네, 체크인 전후로 짐 보관실에 무료로 맡겨 드릴 수 있어요.', rom: 'Ne, chekeuin jeonhu-ro jim bogwansil-e muyo-ro matgyeo deuril su isseoyo.', en: 'Yes, we can store your luggage in the storage room for free before and after check-in.' }
      ] },
      { id: 'roomservice', k: ['룸서비스', '음식', '배달', 'roomservice'], r: [
        { ko: '룸서비스는 오전 11시부터 밤 11시까지 가능해요. 메뉴는 객실 전화 0번으로 주문해 주세요.', rom: 'Rumseobiseu-neun ojeon 11-si-buteo bam 11-si-kkaji ganeunghaeyo. Menyu-neun gaeksil jeonhwa 0-beon-euro jumunhae juseyo.', en: 'Room service is available from 11am to 11pm. Order by dialling 0 on the room phone.' }
      ] },
      { id: 'taxi', k: ['택시', 'taxi'], r: [
        { ko: '네, 프런트에서 바로 택시 불러 드릴게요. 어디까지 가시나요?', rom: 'Ne, peureonteu-eseo baro taeksi bulleo deurilgeyo. Eodi-kkaji gasinayo?', en: 'Sure, I\'ll call a taxi for you from the front desk. Where are you heading?' }
      ] },
      { id: 'airport', k: ['공항', '버스', '리무진', 'airport', 'limousine'], r: [
        { ko: '공항 리무진 버스는 호텔 앞 정류장에서 15분마다 있어요.', rom: 'Gonghang rimujin beoseu-neun hotel ap jeongnyujang-eseo 15-bunmada isseoyo.', en: 'The airport limousine bus stops right in front of the hotel, every 15 minutes.' }
      ] },
      { id: 'directions', k: ['어디', '위치', '명동역', '지하철', 'where', 'subway'], r: [
        { ko: '명동역 6번 출구에서 걸어서 3분 거리예요. 프런트에서 지도 드릴게요.', rom: 'Myeongdong-yeok 6-beon chulgu-eseo georeoseo 3-bun georiyeyo. Peureonteu-eseo jido deurilgeyo.', en: 'It\'s a 3-minute walk from Myeongdong Station exit 6. I\'ll give you a map at the desk.' }
      ] },
      { id: 'towels', k: ['수건', '타월', '생수', '칫솔', '물', 'towel', 'water'], r: [
        { ko: '네, 수건이랑 생수 더 가져다 드릴게요. 몇 개 필요하세요?', rom: 'Ne, sugeon-irang saengsu deo gajyeoda deurilgeyo. Myeot gae piryohaseyo?', en: 'Sure, I\'ll bring extra towels and water. How many do you need?' }
      ] },
      { id: 'key', k: ['키', '카드키', '열쇠', 'key'], r: [
        { ko: '객실 카드키 여기 있습니다. 엘리베이터는 오른쪽에 있어요.', rom: 'Gaeksil kadeukeui yeogi itsseumnida. Eliebeteo-neun oreunjjok-e isseoyo.', en: 'Here is your room key card. The elevator is on the right.' }
      ] },
      { id: 'floor', k: ['몇층', '층', '호', 'floor'], r: [
        { ko: '고객님 객실은 8층 805호예요.', rom: 'Gogaengnim gaeksil-eun 8-cheung 805-ho-yeyo.', en: 'Your room is 805 on the 8th floor.' }
      ] },
      { id: 'smoking', k: ['흡연', '금연', '담배', 'smoking'], r: [
        { ko: '전 층 금연이에요. 흡연은 1층 건물 밖에서 해 주세요.', rom: 'Jeon cheung geumyeon-ieyo. Heubyeon-eun 1-cheung geonmul bak-eseo hae juseyo.', en: 'The whole hotel is non-smoking. Please smoke outside on the ground floor.' }
      ] },
      { id: 'gym', k: ['수영장', '헬스', '피트니스', '사우나', 'gym', 'pool'], r: [
        { ko: '피트니스는 지하 1층이고, 수영장은 오전 6시부터 밤 10시까지예요.', rom: 'Piteuniseu-neun jiha 1-cheung-igo, suyeongjang-eun ojeon 6-si-buteo bam 10-si-kkajiyeyo.', en: 'The gym is on basement level 1, and the pool is open from 6am to 10pm.' }
      ] },
      { id: 'price', k: ['얼마', '요금', '가격', '비싸', 'price', 'rate', 'cost'], r: [
        { ko: '1박에 180,000원이고 조식이 포함되어 있어요.', rom: '1-bak-e 180,000-won-igo josik-i pohamdoeeo isseoyo.', en: 'It\'s 180,000 won a night, breakfast included.' }
      ] },
      { id: 'recommend', k: ['추천', '맛집', '근처', '주변', 'recommend'], r: [
        { ko: '호텔 근처 명동교자 칼국수가 유명해요. 프런트에서 지도 드릴게요.', rom: 'Hotel geuncheo Myeongdong-gyoja kalguksu-ga yumyeonghaeyo. Peureonteu-eseo jido deurilgeyo.', en: 'Myeongdong Kyoja kalguksu near the hotel is famous. I\'ll give you a map at the desk.' }
      ] },
      { id: 'pay-card', k: ['카드', '삼성페이', '간편결제', '페이', 'card'], r: [
        { ko: '네, 카드 결제 도와드릴게요. 카드 한번 보여 주시겠어요?', rom: 'Ne, kadeu gyeolje dowadeurilgeyo. Kadeu hanbeon boyeo jusigesseoyo?', en: 'Yes, I\'ll help you pay by card. May I see your card?' }
      ] },
      { id: 'pay-cash', k: ['현금', '현찰', 'cash'], r: [
        { ko: '현금 결제도 가능해요. 영수증 뽑아 드릴게요.', rom: 'Hyeongeum gyeolje-do ganeunghaeyo. Yeongsujeung ppoba deurilgeyo.', en: 'Cash payment is possible too. I\'ll print your receipt.' }
      ] },
      { id: 'receipt', k: ['영수증', '인보이스', 'receipt', 'invoice'], r: [
        { ko: '네, 영수증과 인보이스 뽑아 드릴게요.', rom: 'Ne, yeongsujeung-gwa inboiseu ppoba deurilgeyo.', en: 'Sure, I\'ll print your receipt and invoice.' }
      ] },
      { id: 'toilet', k: ['화장실', 'toilet', 'restroom', 'bathroom'], r: [
        { ko: '화장실은 1층 로비 오른쪽에 있어요.', rom: 'Hwajangsil-eun 1-cheung robi oreunjjok-e isseoyo.', en: 'The toilet is on the right side of the 1st-floor lobby.' }
      ] }
    ]
  }
};

/* ---------- 7. Common conversational topics (all venues + street NPCs) ------ */

const CHAT_COMMON = {
  topics: [
    { id: 'greeting', k: ['안녕', '하이', '반가', 'hello', 'hi', 'hey', '좋은아침'], r: [
      { ko: '안녕하세요! 반가워요. 오늘 하루도 잘 보내고 계세요?', rom: 'Annyeonghaseyo! Bangawayo. Oneul haru-do jal bonaego gyeseyo?', en: 'Hello! Nice to meet you. Having a good day?' },
      { ko: '안녕하세요! 어서 오세요. 무엇을 도와드릴까요?', rom: 'Annyeonghaseyo! Eoseo oseyo. Mueos-eul dowadeurilkkayo?', en: 'Hello! Welcome. How can I help you?' }
    ] },
    { id: 'thanks', k: ['감사', '고마워', '고맙', 'thank', 'thanks'], r: [
      { ko: '천만에요! 도움이 되었다니 기뻐요.', rom: 'Cheonmaneyo! Doum-i doeeotdani gippeoyo.', en: 'You\'re welcome! Glad I could help.' },
      { ko: '별말씀을요! 또 오세요.', rom: 'Byeolmalseum-eul-yo! Tto oseyo.', en: 'Don\'t mention it! Come again.' }
    ] },
    { id: 'goodbye', k: ['안녕히', '잘있어', '잘가', '가볼게', 'bye', 'goodbye', 'see you'], r: [
      { ko: '안녕히 가세요! 좋은 하루 보내세요.', rom: 'Annyeonghi gaseyo! Joeun haru bonaeseyo.', en: 'Goodbye! Have a lovely day.' },
      { ko: '네, 조심히 들어가세요!', rom: 'Ne, josimhi deureogaseyo!', en: 'Sure, get home safely!' }
    ] },
    { id: 'sorry', k: ['미안', '죄송', 'sorry'], r: [
      { ko: '괜찮아요! 천천히 하셔도 돼요.', rom: 'Gwaenchanayo! Cheoncheonhi hasyeodo dwaeyo.', en: 'No problem! Take your time.' }
    ] },
    { id: 'english', k: ['영어', 'english', '영어로', '못해요'], r: [
      { ko: '네, 조금 해요. 천천히 말씀해 주세요.', rom: 'Ne, jogeum haeyo. Cheoncheonhi malsseumhae juseyo.', en: 'Yes, a little. Please speak slowly.' }
    ] },
    { id: 'slow', k: ['천천히', '다시', '못들', '뭐라고', 'slowly', 'again', 'pardon'], r: [
      { ko: '네, 천천히 다시 말씀드릴게요. 잘 들으세요.', rom: 'Ne, cheoncheonhi dasi malsseumdeurilgeyo. Jal deureuseyo.', en: 'Sure, I\'ll say it again slowly. Listen carefully.' }
    ] },
    { id: 'help', k: ['도와', '도움', '모르', 'help', '어떻게'], r: [
      { ko: '제가 도와드릴게요. 뭐가 궁금하세요?', rom: 'Jega dowadeurilgeyo. Mwo-ga gunggeumhaseyo?', en: 'I\'ll help you. What would you like to know?' }
    ] },
    { id: 'yes', k: ['네', '예', '응', '좋아', '그래', '알겠', 'ok', 'okay', 'yes', 'sure'], r: [
      { ko: '네, 알겠습니다. 더 필요한 거 있으세요?', rom: 'Ne, algesseumnida. Deo piryohan geo isseuseyo?', en: 'Okay, got it. Anything else you need?' },
      { ko: '좋아요! 그렇게 해 드릴게요.', rom: 'Joayo! Geureoke hae deurilgeyo.', en: 'Great! I\'ll do that for you.' }
    ] },
    { id: 'no', k: ['아니', '괜찮', '필요없', 'no', 'nothanks'], r: [
      { ko: '아, 네. 알겠습니다. 필요하시면 언제든 말씀해 주세요.', rom: 'A, ne. Algesseumnida. Piryohasimyeon eonjedeun malsseumhae juseyo.', en: 'Ah, okay. Just let me know whenever you need anything.' }
    ] },
    { id: 'howareyou', k: ['잘지내', '어떻게지내', 'howareyou', '요즘'], r: [
      { ko: '잘 지내요! 요즘 명동에 여행자분들이 많아서 즐거워요. 고객님은요?', rom: 'Jal jinaeyo! Yojeum Myeongdong-e yeohaengjabun-deul-i manaseo jeulgeowoyo. Gogaengnim-eun-yo?', en: 'I\'m doing well! Lots of travellers in Myeongdong lately, so it\'s fun. And you?' }
    ] },
    { id: 'korean-good', k: ['한국어잘', '한국말잘', '한국어좋', '잘하시', 'koreangood'], r: [
      { ko: '아니에요, 고맙습니다! 고객님 한국어도 정말 좋아요!', rom: 'Anieyo, gomapseumnida! Gogaengnim hangugeo-do jeongmal joayo!', en: 'Oh no, thank you! Your Korean is really good too!' }
    ] }
  ]
};

/* ---------- 8. Street NPCs — people you meet on the 3D Seoul street -------- */

const STREET_NPCS = [
  {
    id: 'jimin', name: 'Jimin', ko: '지민', role: '대학생 · College student', emoji: '🎒',
    tagline: 'Waiting by the cafe for a friend', color: '#f472b6',
    pos: { x: -2.7, z: 6.4 }, path: [{ x: -2.7, z: 6.4 }, { x: -1.5, z: 5.2 }], speed: 0.38,
    intro: { ko: '안녕하세요! 혹시 시간 있어요? 오늘 날씨 진짜 좋죠?', rom: 'Annyeonghaseyo! Hoksi sigan isseoyo? Oneul nalssi jinjja jotjyo?', en: 'Hi! Do you have a minute? The weather is really nice today, right?' },
    startStage: 'weather',
    stages: {
      weather: {
        hint: 'Greet Jimin back and agree about the weather.',
        reask: { ko: '네? 죄송해요, 잘 못 들었어요. 다시 한 번 말씀해 주세요.', rom: 'Ne? Joesonghaeyo, jal mot deureosseoyo. Dasi han beon malsseumhae juseyo.', en: 'Sorry? I didn’t catch that. Could you say it again?' },
        options: [
          { id: 'hi-weather', chip: '안녕하세요! 날씨 진짜 좋네요!', match: ['날씨', '안녕', 'weather'], say: { ko: '안녕하세요! 날씨 진짜 좋네요!', rom: 'Annyeonghaseyo! Nalssi jinjja jonne-yo!', en: 'Hi! The weather is really nice!' }, reply: { ko: '그렇죠? 이런 날엔 산책하기 딱이에요. 저는 친구를 기다리고 있어요.', rom: 'Geureojyo? Ireon naren sanchaekhagi ttariyeyo. Jeoneun chingu-reul gidarigo isseoyo.', en: 'Right? A perfect day for a walk. I’m waiting for a friend.' }, next: 'food' },
          { id: 'hi-plain', chip: '안녕하세요!', match: ['안녕', '하이', 'hello'], say: { ko: '안녕하세요!', rom: 'Annyeonghaseyo!', en: 'Hello!' }, reply: { ko: '안녕하세요! 반가워요. 이런 날씨에 밖에 나오면 기분이 좋아요.', rom: 'Annyeonghaseyo! Bangawayo. Ireon nalssi-e bakk-e naomyeon gibun-i joayo.', en: 'Hi! Nice to meet you. Coming outside on a day like this feels great.' }, next: 'food' }
        ]
      },
      food: {
        hint: 'Ask Jimin if she knows a good restaurant nearby.',
        reask: { ko: '응? 무슨 말이에요?', rom: 'Eung? Museun mar-ieyo?', en: 'Huh? What do you mean?' },
        options: [
          { id: 'ask-food', chip: '혹시 이 근처 맛집 아세요?', match: ['맛집', '추천', '먹을', 'restaurant', 'food'], say: { ko: '혹시 이 근처 맛집 아세요?', rom: 'Hoksi i geuncheo matjip aseyo?', en: 'Do you happen to know a good restaurant around here?' }, reply: { ko: '아, 네! 저기 골목 안에 명동 칼국수집이 진짜 맛있어요. 꼭 가 보세요!', rom: 'A, ne! Jeogi golmok an-e Myeongdong kalguksujip-i jinjja masisseoyo. Kkok ga boseyo!', en: 'Oh yes! The Myeongdong kalguksu noodle shop in that alley is really good. You should go!' }, next: 'bye' },
          { id: 'ask-cafe', chip: '카페 추천해 줄 수 있어요?', match: ['카페', '커피', 'cafe', 'coffee'], say: { ko: '카페 추천해 줄 수 있어요?', rom: 'Kape chucheonhae jul su isseoyo?', en: 'Can you recommend a cafe?' }, reply: { ko: '저 앞에 서울 카페가 분위기가 좋아요. 창가 자리가 예뻐요!', rom: 'Jeo ap-e Seoul kape-ga bunwigi-ga joayo. Changga jari-ga yeppeoyo!', en: 'Seoul Corner Cafe up ahead has a nice vibe. The window seats are pretty!' }, next: 'bye' }
        ]
      },
      bye: {
        hint: 'Cheer Jimin on — “오늘 하루도 파이팅!”',
        reask: { ko: '네? 뭐라고요?', rom: 'Ne? Mworago-yo?', en: 'Sorry, what did you say?' },
        options: [
          { id: 'fighting', chip: '오늘 하루도 파이팅!', match: ['파이팅', '화이팅', 'fighting', '좋은하루', '화이팅'], say: { ko: '오늘 하루도 파이팅!', rom: 'Oneul haru-do paiting!', en: 'Fighting for the rest of today!' }, reply: { ko: '고마워요! 고객님도 오늘 하루도 파이팅! 좋은 하루 보내세요!', rom: 'Gomawoyo! Gogaengnim-do oneul haru-do paiting! Joeun haru bonaeseyo!', en: 'Thank you! Fighting to you too today! Have a great day!' }, end: true },
          { id: 'bye', chip: '네, 안녕히 계세요!', match: ['안녕히', '잘 있어', 'bye', '가볼게'], say: { ko: '네, 안녕히 계세요!', rom: 'Ne, annyeonghi gyeseyo!', en: 'Bye, take care!' }, reply: { ko: '네, 안녕히 가세요! 또 만나요!', rom: 'Ne, annyeonghi gaseyo! Tto mannayo!', en: 'Bye! See you again!' }, end: true }
        ]
      }
    },
    freeTalk: [
      { id: 'study', k: ['공부', '대학교', '학교', '전공', '학생', 'study', 'university'], r: [
        { ko: '저는 대학교에서 디자인을 공부해요. 한국어 공부도 재미있어요!', rom: 'Jeoneun daehakgyo-eseo dijain-eul gongbuhaeyo. Hangugeo gongbu-do jaemiisseoyo!', en: 'I study design at university. Studying Korean is fun too!' }
      ] },
      { id: 'kpop', k: ['케이팝', '아이돌', '노래', 'kpop', 'bts', '음악'], r: [
        { ko: '저는 K-pop을 정말 좋아해요! 요즘은 노래 들으면서 산책해요.', rom: 'Jeoneun K-pop-eul jeongmal joahaeyo! Yojeum-eun norae deureumyeonseo sanchaekhaeyo.', en: 'I really love K-pop! These days I listen to music while walking.' }
      ] },
      { id: 'friend', k: ['친구', '누구 기다', '약속', 'friend'], r: [
        { ko: '네, 친구랑 카페에서 만나기로 했어요. 벌써 5분 늦었네요!', rom: 'Ne, chingu-rang kape-eseo mannagi-ro haesseoyo. Beolsseo 5-bun neujeonneyo!', en: 'Yeah, I’m meeting a friend at the cafe. She’s already 5 minutes late!' }
      ] },
      { id: 'where-from', k: ['어디서 왔', '나라', '고향', 'from', 'foreign', '여행'], r: [
        { ko: '저는 서울에서 태어났어요. 고객님은 어디에서 오셨어요?', rom: 'Jeoneun Seoul-eseo taeeonasseoyo. Gogaengnim-eun eodi-eseo osyeosseoyo?', en: 'I was born in Seoul. Where are you from?' }
      ] }
    ]
  },
  {
    id: 'minsu', name: 'Minsu', ko: '민수', role: '직장인 · Office worker', emoji: '💼',
    tagline: 'Walking to work with a coffee in hand', color: '#60a5fa',
    pos: { x: 1.6, z: -13.5 }, path: [{ x: 1.6, z: -13.5 }, { x: 2.6, z: -17.5 }], speed: 0.45,
    intro: { ko: '아, 안녕하세요! 출근길이라 좀 바빠요. 혹시 길 비켜 주실 수 있어요?', rom: 'A, annyeonghaseyo! Chulgeungil-ira jom bappayo. Hoksi gil bikyeo jusil su isseoyo?', en: 'Oh, hello! I’m a bit busy on my way to work. Could you let me pass?' },
    startStage: 'greet',
    stages: {
      greet: {
        hint: 'Say hello and wish Minsu a good day at work.',
        reask: { ko: '네? 뭐라고 하셨어요?', rom: 'Ne? Mworago hasyeosseoyo?', en: 'Sorry, what did you say?' },
        options: [
          { id: 'hello-fighting', chip: '안녕하세요! 오늘 하루도 파이팅!', match: ['안녕', '파이팅', '화이팅', 'fighting', 'hello'], say: { ko: '안녕하세요! 오늘 하루도 파이팅!', rom: 'Annyeonghaseyo! Oneul haru-do paiting!', en: 'Hello! Fighting for the rest of today!' }, reply: { ko: '아, 고맙습니다! 출근길에 힘이 나네요. 회사가 명동 쪽이라서요.', rom: 'A, gomapseumnida! Chulgeungil-e him-i naneyo. Hoesa-ga Myeongdong jjok-iraseoyo.', en: 'Oh, thank you! That brightens my commute. My office is over in Myeongdong.' }, next: 'coffee' }
        ]
      },
      coffee: {
        hint: 'Ask Minsu where he got his coffee.',
        reask: { ko: '네? 다시 한 번요.', rom: 'Ne? Dasi han beon-yo.', en: 'Sorry, one more time?' },
        options: [
          { id: 'where-coffee', chip: '커피 어디서 샀어요?', match: ['커피', '어디서', '카페', 'coffee'], say: { ko: '커피 어디서 샀어요?', rom: 'Keopi eodiseo sasseoyo?', en: 'Where did you buy that coffee?' }, reply: { ko: '저기 서울 카페에서 아메리카노를 샀어요. 아침마다 가요!', rom: 'Jeogi Seoul kape-eseo amerikano-reul sasseoyo. Achim-mada gayo!', en: 'I got an americano at Seoul Corner Cafe over there. I go every morning!' }, next: 'advice' }
        ]
      },
      advice: {
        hint: 'Wish Minsu a good day and say goodbye.',
        reask: { ko: '네? 잘 못 들었어요.', rom: 'Ne? Jal mot deureosseoyo.', en: 'Sorry, I missed that.' },
        options: [
          { id: 'good-day', chip: '좋은 하루 보내세요!', match: ['좋은하루', '안녕히', 'bye', '힘내', '수고'], say: { ko: '좋은 하루 보내세요!', rom: 'Joeun haru bonaeseyo!', en: 'Have a good day!' }, reply: { ko: '고맙습니다! 고객님도 좋은 하루 보내세요. 안녕히!', rom: 'Gomapseumnida! Gogaengnim-do joeun haru bonaeseyo. Annyeonghi!', en: 'Thank you! Have a good day too. Bye!' }, end: true }
        ]
      }
    },
    freeTalk: [
      { id: 'job', k: ['직업', '일', '회사', '무슨일', 'job', 'work', 'office'], r: [
        { ko: '저는 회사원이에요. 명동 근처 회사에서 일해요.', rom: 'Jeoneun hoesawon-ieyo. Myeongdong geuncheo hoesa-eseo ilhaeyo.', en: 'I’m an office worker. I work at a company near Myeongdong.' }
      ] },
      { id: 'busy', k: ['바쁘', '늦', '시간', 'busy', 'late'], r: [
        { ko: '조금 바쁘지만 괜찮아요. 회의가 10시에 있어요.', rom: 'Jogeum bappeujiman gwaenchanayo. Hoeui-ga 10-si-e isseoyo.', en: 'A bit busy, but it’s okay. I have a meeting at 10.' }
      ] },
      { id: 'subway', k: ['지하철', '역', 'subway', 'station'], r: [
        { ko: '명동역은 쭉 직진하면 있어요. 걸어서 5분쯤 걸려요.', rom: 'Myeongdong-yeok-eun jjuk jikjinhamyeon isseoyo. Georeoseo 5-bun-jjeum geollyeoyo.', en: 'Myeongdong Station is straight ahead. About a 5-minute walk.' }
      ] }
    ]
  },
  {
    id: 'grandpa', name: 'Grandpa', ko: '어르신', role: '산책 나온 어르신 · Out for a walk', emoji: '👴',
    tagline: 'Taking a slow stroll by the bench', color: '#fbbf24',
    pos: { x: -3.3, z: -5.4 }, path: [{ x: -3.3, z: -5.4 }, { x: -3.5, z: -8.5 }], speed: 0.28,
    intro: { ko: '아이고, 반갑소! 날씨가 참 좋구먼. 젊은이가 어디 가는 길이오?', rom: 'Aigo, bangapso! Nalssi-ga cham jokgumeon. Jeolmeun-i-ga eodi ganeun girio?', en: 'Oh my, nice to meet you! Lovely weather today. Where are you off to, young one?' },
    startStage: 'greet',
    stages: {
      greet: {
        hint: 'Greet the grandfather politely and say you are taking a walk.',
        reask: { ko: '뭐라고? 크게 말해 주시오.', rom: 'Mworago? Keuge malhae jusio.', en: 'What was that? Speak up, please.' },
        options: [
          { id: 'hi-walk', chip: '안녕하세요, 어르신! 산책하러 왔어요.', match: ['안녕', '산책', 'hello', 'walk'], say: { ko: '안녕하세요, 어르신! 산책하러 왔어요.', rom: 'Annyeonghaseyo, eoreusin! Sanchaekhareo wasseoyo.', en: 'Hello, grandfather! I came out for a walk.' }, reply: { ko: '호호, 그래! 이 길은 걷기 좋지. 나도 매일 여기서 산책하오.', rom: 'Hoho, geurae! I gil-eun geotgi jota. Nado maeil yeogiseo sanchaekha-o.', en: 'Ho ho, yes! This street is great for walking. I walk here every day.' }, next: 'health' }
        ]
      },
      health: {
        hint: 'Ask how he is feeling today / compliment the weather.',
        reask: { ko: '음? 다시 말해 보시오.', rom: 'Eum? Dasi malhae bosio.', en: 'Hmm? Say that again.' },
        options: [
          { id: 'feel-good', chip: '오늘 날씨 진짜 좋네요!', match: ['날씨', '좋', '기분', 'weather'], say: { ko: '오늘 날씨 진짜 좋네요!', rom: 'Oneul nalssi jinjja jonneyo!', en: 'The weather is really nice today!' }, reply: { ko: '그렇지! 해도 따뜻하고 바람도 좋아. 몸이 다 좋아지는구먼.', rom: 'Geureochi! Hae-do ttatteuthago baram-do joa. Mom-i da joajineungumeon.', en: 'Indeed! The sun is warm and the breeze is nice. It makes my whole body feel good.' }, next: 'bye' }
        ]
      },
      bye: {
        hint: 'Say goodbye warmly: “건강하세요, 어르신!”',
        reask: { ko: '뭐라고 했소?', rom: 'Mworago haetso?', en: 'What did you say?' },
        options: [
          { id: 'stay-healthy', chip: '건강하세요, 어르신!', match: ['건강', '안녕히', 'bye', '잘 지내'], say: { ko: '건강하세요, 어르신!', rom: 'Geonganghaseyo, eoreusin!', en: 'Stay healthy, grandfather!' }, reply: { ko: '고맙소! 젊은이도 몸 조심하고, 좋은 하루 보내시오!', rom: 'Gomapso! Jeolmeun-i-do mom josimhago, joeun haru bonaesio!', en: 'Thank you! Take care of yourself too, and have a good day!' }, end: true }
        ]
      }
    },
    freeTalk: [
      { id: 'age', k: ['연세', '나이', '몇 살', 'age', 'old'], r: [
        { ko: '호호, 나는 올해 일흔여덟이오. 이 근처에서 50년을 살았지.', rom: 'Hoho, naneun olhae ilheunyeodeol-isio. I geuncheo-eseo osimnyeon-eul saratji.', en: 'Ho ho, I’m seventy-eight this year. I’ve lived around here for fifty years.' }
      ] },
      { id: 'food-old', k: ['맛집', '분식', '떡볶이', '밥', 'food', 'restaurant'], r: [
        { ko: '저기 분식집 떡볶이가 옛날 맛 그대로야. 꼭 한번 가 보게.', rom: 'Jeogi bunsikjip tteokbokki-ga yennal mat geudaero-ya. Kkok hanbeon ga boge.', en: 'The tteokbokki at that snack shop tastes just like the old days. Do give it a try.' }
      ] },
      { id: 'seoul-old', k: ['서울', '옛날', '예전', '변했', 'seoul'], r: [
        { ko: '옛날에는 이 거리에 나무가 더 많았지. 지금은 불빛이 참 예쁘구먼.', rom: 'Yennar-e-neun i geori-e namu-ga deo manatji. Jigeum-eun bulbich-i cham yeppeugumeon.', en: 'There used to be more trees on this street. Now the lights are so pretty.' }
      ] }
    ]
  },
  {
    id: 'mina', name: 'Mina', ko: '미나', role: '길 묻는 친구 · Asking for directions', emoji: '🗺️',
    tagline: 'A traveller looking at a map with a worried face', color: '#2dd4bf',
    pos: { x: 2.6, z: 1.2 }, path: [{ x: 2.6, z: 1.2 }, { x: 1.8, z: -1.4 }], speed: 0.3,
    intro: { ko: '실례지만, 혹시 명동역이 어디인지 아세요? 지도가 안 보여서요…', rom: 'Sillyejiman, hoksi Myeongdong-yeok-i eodi-inji aseyo? Jido-ga an boyeoseoyo…', en: 'Excuse me, do you happen to know where Myeongdong Station is? I can’t read this map…' },
    startStage: 'directions',
    stages: {
      directions: {
        hint: 'Help Mina find Myeongdong Station.',
        reask: { ko: '네? 죄송해요, 다시 한 번요.', rom: 'Ne? Joesonghaeyo, dasi han beon-yo.', en: 'Sorry? One more time, please.' },
        options: [
          { id: 'station', chip: '명동역은 이 길로 쭉 가면 돼요.', match: ['명동역', '역', '쭉', '직진', 'station'], say: { ko: '명동역은 이 길로 쭉 가면 돼요.', rom: 'Myeongdong-yeok-eun i gil-ro jjuk gamyeon dwaeyo.', en: 'Go straight down this street for Myeongdong Station.' }, reply: { ko: '아, 정말요? 이 길로 쭉 가면 되는 거죠? 고마워요!', rom: 'A, jeongmal-yo? I gil-ro jjuk gamyeon doeneun geo-jyo? Gomawoyo!', en: 'Oh, really? Just straight down this street? Thank you!' }, next: 'food' }
        ]
      },
      food: {
        hint: 'Ask Mina if she knows a good place to eat nearby.',
        reask: { ko: '네? 뭐라고요?', rom: 'Ne? Mworago-yo?', en: 'Sorry, what was that?' },
        options: [
          { id: 'ask-food', chip: '혹시 이 근처 맛집 아세요?', match: ['맛집', '추천', '먹을', 'food', 'restaurant'], say: { ko: '혹시 이 근처 맛집 아세요?', rom: 'Hoksi i geuncheo matjip aseyo?', en: 'Do you know a good restaurant around here?' }, reply: { ko: '저도 잘 몰라서 지도 앱을 보고 있었어요. 같이 찾아봐요!', rom: 'Jeodo jal mollaseo jido aep-eul bogo isseosseoyo. Gachi chajabwayo!', en: 'I don’t know either — that’s why I was checking my map app. Let’s look together!' }, next: 'bye' }
        ]
      },
      bye: {
        hint: 'Wish Mina a great trip and say goodbye.',
        reask: { ko: '네? 잘 못 들었어요.', rom: 'Ne? Jal mot deureosseoyo.', en: 'Sorry, I didn’t catch that.' },
        options: [
          { id: 'bye', chip: '좋은 여행 되세요! 안녕히 가세요!', match: ['좋은여행', '안녕히', 'bye', '잘가'], say: { ko: '좋은 여행 되세요! 안녕히 가세요!', rom: 'Joeun yeohaeng doeseyo! Annyeonghi gaseyo!', en: 'Have a great trip! Goodbye!' }, reply: { ko: '고마워요! 덕분에 길을 찾았어요. 좋은 하루 보내세요!', rom: 'Gomawoyo! Deokbun-e gil-eul chajatseoyo. Joeun haru bonaeseyo!', en: 'Thanks! You helped me find my way. Have a nice day!' }, end: true }
        ]
      }
    },
    freeTalk: [
      { id: 'where-from', k: ['어디서 왔', '나라', '여행', 'from', 'foreign', 'tourist'], r: [
        { ko: '저는 호주에서 왔어요. 한국이 처음이라 길을 좀 헤매고 있어요.', rom: 'Jeoneun Hoseu-eseo wasseoyo. Hanguk-i cheoeum-ira gil-eul jom hemaego isseoyo.', en: 'I’m from Australia. It’s my first time in Korea, so I’m a little lost.' }
      ] },
      { id: 'korean-level', k: ['한국어', '몇 년', '배워', 'study', 'korean'], r: [
        { ko: '한국어는 6개월 배웠어요. 아직 천천히 말해 주셔야 해요!', rom: 'Hangugeo-neun 6-gaewol baewosseoyo. Ajik cheoncheonhi malhae jusyeoya haeyo!', en: 'I’ve been learning Korean for six months. You’ll have to speak slowly for now!' }
      ] },
      { id: 'sightseeing', k: ['관광', '가 볼', '명소', '남산', 'sightsee', 'tour'], r: [
        { ko: '남산타워에 가고 싶어요! 여기서 걸어서 갈 수 있어요?', rom: 'Namsantaw-e-e gago sipeoyo! Yeogiseo georeoseo gal su isseoyo?', en: 'I want to go to Namsan Tower! Can I walk there from here?' }
      ] }
    ]
  }
];

/* Conversational topics shared by every street NPC (weather, compliments, etc.) */
const STREET_FREE_TOPICS = [
  { id: 'npc-weather', k: ['날씨', '춥', '덥', '비', '바람', 'weather', 'cold', 'hot'], r: [
    { ko: '네, 오늘 날씨 정말 좋죠! 이런 날엔 밖에 있는 게 제일 좋아요.', rom: 'Ne, oneul nalssi jeongmal jotjyo! Ireon nar-en bakk-e inneun ge jeil joayo.', en: 'Yeah, the weather is lovely today! Days like this are best spent outside.' },
    { ko: '아침에는 좀 쌀쌀했는데 지금은 따뜻해요. 산책하기 딱이에요!', rom: 'Achim-e-neun jom ssalsseulhaetneunde jigeum-eun ttatteuthaeyo. Sanchaekhagi ttariyeyo!', en: 'It was chilly this morning, but now it’s warm. Perfect for a walk!' }
  ] },
  { id: 'npc-food', k: ['밥', '맛집', '먹', '라면', '치킨', '분식', '떡볶이', 'food', 'eat', 'lunch'], r: [
    { ko: '이 근처면 분식집 떡볶이랑 명동 칼국수가 맛있어요! 배고프시겠어요.', rom: 'I geuncheo-myeon bunsikjip tteokbokki-rang Myeongdong kalguksu-ga masisseoyo! Baegopeusigesseoyo.', en: 'Around here, the tteokbokki at the snack shop and Myeongdong kalguksu are tasty! Getting hungry?' }
  ] },
  { id: 'npc-study', k: ['한국어', '공부', '배워', 'korean', 'study'], r: [
    { ko: '한국어를 공부하세요? 우리 말 정말 잘하시는데요!', rom: 'Hangugeo-reul gongbuhaseyo? Uri mal jeongmal jalhasindeyo!', en: 'You’re studying Korean? Your Korean is really good!' }
  ] },
  { id: 'npc-compliment', k: ['멋져', '예뻐', '귀여워', '친절', '고마워요', 'nice', 'cute', 'pretty'], r: [
    { ko: '아이, 감사합니다! 칭찬 받으니 기분이 좋네요.', rom: 'Ai, gamsahamnida! Chingchan badeuni gibun-i jonne-yo.', en: 'Oh, thank you! Compliments feel nice.' }
  ] },
  { id: 'npc-from', k: ['어디서 왔', '어디 나라', 'from', 'country'], r: [
    { ko: '저는 서울에서 쭉 살았어요. 고객님 나라는 어디예요?', rom: 'Jeoneun Seoul-eseo jjuk sarasseoyo. Gogaengnim nara-neun eodiyeyo?', en: 'I’ve lived in Seoul my whole life. Where is your country?' }
  ] },
  { id: 'npc-drink', k: ['커피', '음료', '차', 'coffee', 'drink'], r: [
    { ko: '저 앞 카페 아메리카노가 맛있어요. 저도 자주 가요!', rom: 'Jeo ap kape amerikano-ga masisseoyo. Jeodo jaju gayo!', en: 'The americano at the cafe up ahead is good. I go there often too!' }
  ] },
  { id: 'npc-time', k: ['몇 시', '시간', 'time', 'clock'], r: [
    { ko: '지금 한 시쯤 됐어요. 점심시간이라 거리가 제법 한가로워요.', rom: 'Jigeum han-si-jjeum dwaesseoyo. Jeomsimsigan-ira geori-ga jebeop hangarowoyo.', en: 'It’s around 1 o’clock. It’s lunchtime, so the street is fairly calm.' }
  ] },
  { id: 'npc-photo', k: ['사진', '찍어', 'photo', 'picture', 'selfie'], r: [
    { ko: '네! 여기서 사진 찍으면 남산타워가 같이 나와요. 찍어 드릴까요?', rom: 'Ne! Yeogiseo sajin jjigeumyeon Namsantaw-eo-ga gachi nawayo. Jjigeo deurilkkayo?', en: 'Sure! If you take a photo here, Namsan Tower shows up too. Shall I take it for you?' }
  ] }
];

/* Attach free-talk packs to the venues */
VENUES.forEach(function (v) { if (FREE_TALK[v.id]) v.freeTalk = FREE_TALK[v.id]; });
