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
            match: ['어디', 'where'],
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
            match: ['여기', '가져', '있어요', 'here', 'got', '가져왔'],
            reply: { ko: '네, 얼음컵이요. 계산해 드릴게요. 카드로 하시겠어요?', rom: 'Ne, eoreumkeobiyo. Gyesanhae deurilgeyo. Kadeuro hasigesseoyo?', en: 'One ice cup. Let me ring you up. Paying by card?' },
            next: 'pay'
          },
          {
            id: 'cup-price', chip: '얼음컵 얼마예요?',
            say: { ko: '얼음컵 얼마예요?', rom: 'Eoreumkeop eolmayeyo?', en: 'How much is an ice cup?' },
            match: ['얼마', 'how much', 'price'],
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
            match: ['추천', '맛있', 'recommend', 'popular', '뭐'],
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
            match: ['추천', '맛있', 'recommend', 'menu', '뭐'],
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
            match: ['네', '부탁', '2시', '두시', 'yes', 'please'],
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
