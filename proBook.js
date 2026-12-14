/**
 * Pro Book, Revision Cheat-Sheet, Diagram Atlas & Flashcard Engine
 * Generates publication-grade bilingual (English + Hindi Devanagari) NCERT & Competitive Exam books,
 * revision cheat sheets, parametric SVG diagrams, charts, and active-recall flashcards.
 */

import { escapeHtml, formatNumber, renderRichMathHtml } from '../bilingual/formatter.js';
import { buildSvgFromTemplate } from '../svg/builders.js';
import { DEFAULT_BRANDING } from '../pdf-export/exporter.js';

export const PRO_BOOK_PRESETS = [
  {
    id: 'book-electricity-10',
    label: 'Class 10 Physics — Ch. 11: Electricity (Complete Pro Book)',
    chapterNo: 'Chapter 11',
    classTag: 'Class X • NCERT / CBSE Board',
    subject: { en: 'Physics — Electricity', hi: 'भौतिक विज्ञान — विद्युत' },
    title: { en: 'ELECTRICITY: COMPLETE CONCEPT BOOK & REVISION MASTER', hi: 'विद्युत: संपूर्ण अवधारणा पुस्तक एवं त्वरित पुनरावृत्ति' },
    objectives: [
      { en: 'Understand electric current, potential difference, and Ohm’s Law ($V = IR$).', hi: 'विद्युत धारा, विभवांतर और ओम के नियम ($V = IR$) को समझना।' },
      { en: 'Analyze series vs. parallel resistor networks and Joule’s Law of Heating.', hi: 'श्रेणीक्रम व पार्श्वक्रम प्रतिरोध संयोजन तथा जूल के तापन नियम का विश्लेषण करना।' },
      { en: 'Master board-exam numericals with SI units and vector circuit diagrams.', hi: 'SI मात्रकों और परिपथ आरेखों के साथ बोर्ड परीक्षा के आंकिक प्रश्न हल करना।' }
    ],
    sections: [
      {
        code: '11.1',
        heading: { en: 'Electric Current & Potential Difference', hi: 'विद्युत धारा एवं विभवांतर' },
        body: {
          en: 'Electric current ($I$) is the rate of flow of electric charge ($Q$) through a conductor cross-section: $I = \\frac{Q}{t}$, measured in Ampere ($\\text{A}$). Potential difference ($V$) between two points is the work done ($W$) in moving a unit positive charge: $V = \\frac{W}{Q}$, measured in Volt ($\\text{V}$).',
          hi: 'किसी चालक के अनुप्रस्थ काट से प्रति सेकंड प्रवाहित होने वाले विद्युत आवेश ($Q$) की दर को विद्युत धारा ($I = \\frac{Q}{t}$) कहते हैं, जिसका SI मात्रक ऐम्पियर ($\\text{A}$) है। एकांक धनावेश को एक बिंदु से दूसरे बिंदु तक ले जाने में किया गया कार्य विभवांतर ($V = \\frac{W}{Q}$) कहलाता है, जिसका मात्रक वोल्ट ($\\text{V}$) है।'
        },
        importantFact: {
          en: 'Ammeter (low resistance) is ALWAYS connected in series; Voltmeter (high resistance) is ALWAYS connected in parallel.',
          hi: 'ऐमीटर (निम्न प्रतिरोध) सदैव श्रेणीक्रम में और वोल्टमीटर (उच्च प्रतिरोध) सदैव पार्श्वक्रम में जोड़ा जाता है।'
        },
        diagram: { templateId: 'ohms-law-circuit', params: { voltage: 12, resistance: 6 }, caption: { en: 'Fig 11.1: Standard Ohm’s Law Experimental Circuit', hi: 'चित्र 11.1: ओम के नियम का मानक प्रयोगात्मक परिपथ' } }
      },
      {
        code: '11.2',
        heading: { en: 'Ohm’s Law, Resistance & Factors Affecting Resistance', hi: 'ओम का नियम, प्रतिरोध एवं इसे प्रभावित करने वाले कारक' },
        body: {
          en: 'At constant temperature, the current flowing through a metallic conductor is directly proportional to the potential difference across its ends ($V \\propto I \\Rightarrow V = IR$). Resistance depends on length ($l$), cross-sectional area ($A$), and material resistivity ($\\rho$): $R = \\rho \\frac{l}{A}$.',
          hi: 'नियत ताप पर किसी धात्विक चालक में प्रवाहित धारा उसके सिरों के विभवांतर के अनुक्रमानुपाती होती है ($V = IR$)। चालक का प्रतिरोध लंबाई ($l$), अनुप्रस्थ काट के क्षेत्रफल ($A$) तथा पदार्थ की प्रतिरोधकता ($\\rho$) पर निर्भर करता है: $R = \\rho \\frac{l}{A}$।'
        },
        importantFact: {
          en: 'Resistivity ($\\rho$) depends ONLY on material nature and temperature—never on length or thickness of the wire.',
          hi: 'प्रतिरोधकता ($\\rho$) केवल पदार्थ की प्रकृति और ताप पर निर्भर करती है—तार की लंबाई या मोटाई पर नहीं।'
        }
      },
      {
        code: '11.3',
        heading: { en: 'Series vs. Parallel Combinations & Electric Power', hi: 'श्रेणीक्रम बनाम पार्श्वक्रम संयोजन एवं विद्युत शक्ति' },
        body: {
          en: 'In series, current remains identical across every resistor ($R_s = R_1 + R_2 + R_3$). In parallel, potential difference stays identical across every branch ($\\frac{1}{R_p} = \\frac{1}{R_1} + \\frac{1}{R_2}$). Electric power is $P = VI = I^2R = \\frac{V^2}{R}$, and commercial energy is measured in $\\text{kWh}$ ($1\\,\\text{kWh} = 3.6 \\times 10^6\\,\\text{J}$).',
          hi: 'श्रेणीक्रम में प्रत्येक प्रतिरोधक से समान धारा प्रवाहित होती है ($R_s = R_1 + R_2 + R_3$)। पार्श्वक्रम में प्रत्येक शाखा पर विभवांतर समान रहता है ($\\frac{1}{R_p} = \\frac{1}{R_1} + \\frac{1}{R_2}$)। विद्युत शक्ति $P = VI = I^2R = \\frac{V^2}{R}$ होती है तथा $1\\,\\text{kWh} = 3.6 \\times 10^6\\,\\text{J}$ होता है।'
        },
        importantFact: {
          en: 'Household circuits use parallel wiring so every appliance receives $220\\,\\text{V}$ and works independently.',
          hi: 'घरेलू परिपथों में पार्श्वक्रम संयोजन का उपयोग होता है ताकि प्रत्येक उपकरण को $220\\,\\text{V}$ मिले और वे स्वतंत्र रूप से कार्य करें।'
        }
      }
    ],
    formulas: [
      { name: 'Electric Current / धारा', expr: '$I = \\frac{Q}{t} = \\frac{ne}{t}$', unit: '$\\text{A}$ (Ampere)' },
      { name: 'Potential Difference / विभवांतर', expr: '$V = \\frac{W}{Q}$', unit: '$\\text{V}$ (Volt)' },
      { name: "Ohm's Law / ओम का नियम", expr: '$V = I \\times R$', unit: '$\\Omega$ (Ohm)' },
      { name: 'Resistivity / प्रतिरोधकता', expr: '$R = \\rho \\frac{l}{A}$', unit: '$\\Omega\\cdot\\text{m}$' },
      { name: 'Joule Heating / ऊष्मा नियम', expr: '$H = I^2 R t = V I t$', unit: '$\\text{J}$ (Joule)' },
      { name: 'Electric Power / विद्युत शक्ति', expr: '$P = VI = I^2R = \\frac{V^2}{R}$', unit: '$\\text{W}$ (Watt)' }
    ],
    comparisonTable: {
      title: { en: 'Series vs. Parallel Circuit Comparison', hi: 'श्रेणीक्रम एवं पार्श्वक्रम परिपथ की तुलना' },
      headers: ['Feature / विशेषता', 'Series Circuit (श्रेणीक्रम)', 'Parallel Circuit (पार्श्वक्रम)'],
      rows: [
        ['Current ($I$)', 'Same in all resistors / सभी में समान', 'Divides across branches / शाखाओं में विभाजित'],
        ['Voltage ($V$)', 'Divides ($V = V_1 + V_2$)', 'Same across all branches / सभी पर समान'],
        ['Equivalent $R$', '$R_s = R_1 + R_2$ (Increases)', '$\\frac{1}{R_p} = \\frac{1}{R_1} + \\frac{1}{R_2}$ (Decreases)'],
        ['If one bulb fails', 'Entire circuit breaks / पूरा परिपथ बंद', 'Other appliances keep working / अन्य चलते रहते हैं']
      ]
    },
    workedExample: {
      question: {
        en: 'Two resistors $R_1 = 4\\,\\Omega$ and $R_2 = 12\\,\\Omega$ are connected in parallel to a $12\\,\\text{V}$ battery. Calculate total resistance $R_p$, total current $I$, and power $P$.',
        hi: '$4\\,\\Omega$ और $12\\,\\Omega$ के दो प्रतिरोधक $12\\,\\text{V}$ की बैटरी के साथ पार्श्वक्रम में जुड़े हैं। तुल्य प्रतिरोध $R_p$, कुल धारा $I$ और शक्ति $P$ ज्ञात कीजिए।'
      },
      solution: {
        en: 'Step 1: $\\frac{1}{R_p} = \\frac{1}{4} + \\frac{1}{12} = \\frac{4}{12} \\Rightarrow R_p = 3\\,\\Omega$.\nStep 2: $I = \\frac{V}{R_p} = \\frac{12}{3} = 4\\,\\text{A}$.\nStep 3: $P = V \\times I = 12 \\times 4 = 48\\,\\text{W}$.',
        hi: 'चरण 1: $\\frac{1}{R_p} = \\frac{1}{4} + \\frac{1}{12} = \\frac{4}{12} \\Rightarrow R_p = 3\\,\\Omega$।\nचरण 2: $I = \\frac{12}{3} = 4\\,\\text{A}$।\nचरण 3: $P = 12 \\times 4 = 48\\,\\text{W}$।'
      }
    },
    chartSpec: {
      templateId: 'horizontal-bar-chart',
      params: { val1: 85, val2: 72, val3: 60, val4: 45 },
      caption: { en: 'Board Exam Topic Weightage & Priority Index', hi: 'बोर्ड परीक्षा में टॉपिक प्राथमिकता चार्ट' }
    },
    flowchartSpec: {
      templateId: 'process-flowchart-4step',
      params: { processPreset: 2 },
      caption: { en: '4-Step Numerical Solving Strategy', hi: 'आंकिक प्रश्न हल करने की 4-चरणीय विधि' }
    },
    flashcards: [
      { q: { en: 'What is the SI unit of resistivity?', hi: 'प्रतिरोधकता का SI मात्रक क्या है?' }, a: { en: 'Ohm-metre ($\\Omega\\cdot\\text{m}$).', hi: 'ओम-मीटर ($\\Omega\\cdot\\text{m}$)।' } },
      { q: { en: 'Why is tungsten used in electric bulb filaments?', hi: 'विद्युत बल्ब के तंतु में टंगस्टन का उपयोग क्यों होता है?' }, a: { en: 'Very high melting point ($3380^\\circ\\text{C}$) and high resistivity.', hi: 'अत्यधिक उच्च गलनांक ($3380^\\circ\\text{C}$) व उच्च प्रतिरोधकता।' } },
      { q: { en: 'Convert $1\\,\\text{kWh}$ into Joules.', hi: '$1\\,\\text{kWh}$ को जूल में बदलिए।' }, a: { en: '$1\\,\\text{kWh} = 3.6 \\times 10^6\\,\\text{J}$.', hi: '$1\\,\\text{kWh} = 3.6 \\times 10^6\\,\\text{J}$।' } },
      { q: { en: 'How does resistance change if wire length is doubled at constant volume?', hi: 'नियत आयतन पर तार की लंबाई दोगुनी करने पर प्रतिरोध कितना होगा?' }, a: { en: 'Becomes $4$ times ($R\' = n^2 R$).', hi: '$4$ गुना हो जाता है ($R\' = n^2 R$)।' } }
    ],
    mnemonics: [
      { en: 'VIR Triangle: Cover V → $I \\times R$; Cover I → $V / R$; Cover R → $V / I$.', hi: 'VIR त्रिभुज ट्रिक: $V = I \\times R$, $I = V/R$, $R = V/I$।' },
      { en: 'Ammeter = Series ("A-S"), Voltmeter = Parallel ("V-P").', hi: 'ऐमीटर = श्रेणीक्रम, वोल्टमीटर = पार्श्वक्रम।' }
    ]
  },
  {
    id: 'book-history-india',
    label: 'Class 10 / GS History — Indian National Movement (Pro Book)',
    chapterNo: 'Chapter 02',
    classTag: 'Class X / UPSC / State PCS',
    subject: { en: 'History — Nationalism in India', hi: 'इतिहास — भारत में राष्ट्रवाद' },
    title: { en: 'INDIAN NATIONAL MOVEMENT (1857–1947): PRO STUDY BOOK', hi: 'भारतीय राष्ट्रीय आंदोलन (1857–1947): प्रो अध्ययन पुस्तक' },
    objectives: [
      { en: 'Trace key chronological milestones from 1857 Revolt to 1947 Independence.', hi: '1857 की क्रांति से 1947 की स्वतंत्रता तक के प्रमुख कालक्रम को समझना।' },
      { en: 'Compare Non-Cooperation, Civil Disobedience (Dandi March), and Quit India Movements.', hi: 'असहयोग, सविनय अवज्ञा (दांडी मार्च) और भारत छोड़ो आंदोलन की तुलना करना।' }
    ],
    sections: [
      {
        code: '2.1',
        heading: { en: 'Chronological Evolution of Indian Nationalism', hi: 'भारतीय राष्ट्रवाद का कालानुक्रमिक विकास' },
        body: {
          en: 'Modern Indian nationalism consolidated after the 1857 uprising and the foundation of the Indian National Congress in 1885. Mass mobilization accelerated under Mahatma Gandhi’s Satyagraha movements in Champaran (1917), Kheda (1918), and Ahmedabad (1918).',
          hi: '1857 की क्रांति और 1885 में भारतीय राष्ट्रीय कांग्रेस की स्थापना के बाद आधुनिक भारतीय राष्ट्रवाद संगठित हुआ। महात्मा गांधी के चंपारण (1917), खेड़ा (1918) और अहमदाबाद (1918) सत्याग्रहों से जन-आंदोलन को व्यापक गति मिली।'
        },
        importantFact: {
          en: '1929 Lahore Congress Session (President: Jawaharlal Nehru) declared "Purna Swaraj" (Complete Independence) on 26 January 1930.',
          hi: '1929 के लाहौर कांग्रेस अधिवेशन (अध्यक्ष: जवाहरलाल नेहरू) में 26 जनवरी 1930 को "पूर्ण स्वराज" का संकल्प लिया गया।'
        },
        diagram: { templateId: 'chronological-timeline', params: { nodeCount: 5, spanPreset: 2 }, caption: { en: 'Fig 2.1: Freedom Struggle Timeline (1885–1947)', hi: 'चित्र 2.1: स्वतंत्रता संग्राम की समय-रेखा (1885–1947)' } }
      },
      {
        code: '2.2',
        heading: { en: 'Civil Disobedience & Quit India Movement', hi: 'सविनय अवज्ञा एवं भारत छोड़ो आंदोलन' },
        body: {
          en: 'Starting from Sabarmati Ashram on 12 March 1930, Gandhi marched 240 miles to Dandi and broke the Salt Law on 6 April 1930. In August 1942, the Quit India Resolution ("Do or Die") marked the final decisive mass struggle leading to Independence on 15 August 1947.',
          hi: '12 मार्च 1930 को साबरमती आश्रम से प्रारंभ होकर गांधीजी ने 240 मील की पैदल यात्रा कर 6 अप्रैल 1930 को दांडी में नमक कानून तोड़ा। अगस्त 1942 में "करो या मरो" के नारे के साथ भारत छोड़ो आंदोलन निर्णायक जन-संघर्ष बना, जिसके फलस्वरूप 15 अगस्त 1947 को स्वतंत्रता प्राप्त हुई।'
        },
        importantFact: {
          en: 'The Gandhi-Irwin Pact (5 March 1931) led to Congress participation in the Second Round Table Conference in London.',
          hi: 'गांधी-इर्विन समझौते (5 मार्च 1931) के बाद कांग्रेस ने लंदन में द्वितीय गोलमेज सम्मेलन में भाग लिया।'
        }
      }
    ],
    formulas: [
      { name: 'INC Foundation / कांग्रेस स्थापना', expr: '1885 (Bombay — A.O. Hume, W.C. Bonnerjee)', unit: 'Timeline' },
      { name: 'Non-Cooperation / असहयोग', expr: '1920–1922 (Withdrawn after Chauri Chaura)', unit: 'Mass Movement' },
      { name: 'Dandi March / दांडी मार्च', expr: '12 Mar – 6 Apr 1930 (240 miles, 78 volunteers)', unit: 'Civil Disobedience' },
      { name: 'Quit India / भारत छोड़ो', expr: '8 August 1942 ("Do or Die" / करो या मरो)', unit: 'Final Struggle' }
    ],
    comparisonTable: {
      title: { en: 'Non-Cooperation vs. Civil Disobedience Movement', hi: 'असहयोग आंदोलन बनाम सविनय अवज्ञा आंदोलन' },
      headers: ['Aspect / पहलू', 'Non-Cooperation (1920–22)', 'Civil Disobedience (1930–34)'],
      rows: [
        ['Core Method', 'Refusal to cooperate with British institutions', 'Deliberate breaking of unjust colonial laws (Salt Law)'],
        ['Participation', 'Urban middle class, peasants, Khilafat alliance', 'Large-scale women participation, business classes & rich peasants'],
        ['Outcome', 'Called off after Chauri Chaura (Feb 1922)', 'Gandhi-Irwin Pact (1931) & Round Table Conference']
      ]
    },
    workedExample: {
      question: {
        en: 'Model 5-Mark Mains Answer Structure: Why did Mahatma Gandhi choose Salt as a powerful symbol to unite the nation?',
        hi: 'मॉडल 5-अंकीय उत्तर संरचना: महात्मा गांधी ने राष्ट्र को एकजुट करने के लिए नमक को एक शक्तिशाली प्रतीक क्यों चुना?'
      },
      solution: {
        en: '1. Universal Essential: Consumed by rich and poor alike.\n2. Exposed Colonial Monopoly: Tax on salt revealed the most oppressive face of British rule.\n3. Non-Violent Mass Appeal: Every villager along the coast could symbolically participate.',
        hi: '1. सार्वभौमिक आवश्यकता: अमीर और गरीब सभी इसका उपयोग करते थे।\n2. औपनिवेशिक एकाधिकार का पर्दाफाश: नमक कर ब्रिटिश शासन के दमनकारी चेहरे का प्रतीक था।\n3. अहिंसक जन-भागीदारी: तटीय क्षेत्रों का प्रत्येक नागरिक इसमें सहभागी बन सका।'
      }
    },
    chartSpec: {
      templateId: 'horizontal-bar-chart',
      params: { val1: 78, val2: 64, val3: 48, val4: 35 },
      caption: { en: 'Historical & Economic Sectoral Analysis Chart', hi: 'ऐतिहासिक एवं आर्थिक तुलनात्मक बार चार्ट' }
    },
    flowchartSpec: {
      templateId: 'process-flowchart-4step',
      params: { processPreset: 1 },
      caption: { en: '4-Step Concept Progression Flowchart', hi: '4-चरणीय अवधारणा प्रवाह आरेख' }
    },
    flashcards: [
      { q: { en: 'When did the Jallianwala Bagh massacre take place?', hi: 'जलियांवाला बाग हत्याकांड कब हुआ था?' }, a: { en: '13 April 1919 (Amritsar, Baisakhi Day).', hi: '13 अप्रैल 1919 (अमृतसर, बैसाखी के दिन)।' } },
      { q: { en: 'Who signed the Poona Pact (1932)?', hi: 'पूना पैक्ट (1932) किनके बीच हुआ था?' }, a: { en: 'Mahatma Gandhi and Dr. B.R. Ambedkar.', hi: 'महात्मा गांधी और डॉ. बी.आर. अंबेडकर के बीच।' } },
      { q: { en: 'Which session adopted Purna Swaraj?', hi: 'पूर्ण स्वराज का प्रस्ताव किस अधिवेशन में पारित हुआ?' }, a: { en: 'Lahore Session, December 1929.', hi: 'लाहौर अधिवेशन, दिसंबर 1929।' } },
      { q: { en: 'Who authored "Hind Swaraj" (1909)?', hi: '"हिंद स्वराज" (1909) पुस्तक किसने लिखी?' }, a: { en: 'Mahatma Gandhi.', hi: 'महात्मा गांधी।' } }
    ],
    mnemonics: [
      { en: 'CAK Sequence (1917–18): Champaran → Ahmedabad → Kheda.', hi: 'CAK क्रम (1917–18): चंपारण → अहमदाबाद → खेड़ा।' },
      { en: 'N-C-Q Mass Movements: 1920 Non-Cooperation → 1930 Civil Disobedience → 1942 Quit India.', hi: 'N-C-Q ट्रिक: 1920 असहयोग → 1930 सविनय अवज्ञा → 1942 भारत छोड़ो।' }
    ]
  }
];

export function generateSmartProBook(topicPrompt) {
  const raw = String(topicPrompt || '').trim();
  const low = raw.toLowerCase();

  if (low.includes('history') || low.includes('nationalism') || low.includes('1857') || low.includes('gandhi') || low.includes('social')) {
    const book = structuredClone(PRO_BOOK_PRESETS[1]);
    if (raw.length > 8) book.title.en = `${raw.toUpperCase()} — PRO STUDY BOOK`;
    return book;
  }

  const book = structuredClone(PRO_BOOK_PRESETS[0]);
  if (low.includes('light') || low.includes('mirror') || low.includes('optics') || low.includes('prism')) {
    book.id = 'book-ai-optics';
    book.chapterNo = 'Chapter 09';
    book.subject = { en: 'Physics — Light (Optics)', hi: 'भौतिक विज्ञान — प्रकाश (परावर्तन एवं अपवर्तन)' };
    book.title = { en: `${raw || 'LIGHT: REFLECTION & REFRACTION'} — PRO BOOK`, hi: 'प्रकाश: परावर्तन एवं अपवर्तन — संपूर्ण प्रो पुस्तक' };
    book.sections[0].diagram = { templateId: 'concave-mirror-ray', params: { objectX: 110, focalLength: 75 }, caption: { en: 'Fig 9.1: Concave Mirror Ray Diagram', hi: 'चित्र 9.1: अवतल दर्पण किरण आरेख' } };
    book.sections[1].diagram = { templateId: 'prism-refraction', params: { prismAngle: 60 }, caption: { en: 'Fig 9.2: Refraction through Glass Prism', hi: 'चित्र 9.2: काँच के प्रिज्म से अपवर्तन' } };
    return book;
  }

  if (low.includes('biology') || low.includes('life') || low.includes('stomata') || low.includes('photosynthesis')) {
    book.id = 'book-ai-biology';
    book.chapterNo = 'Chapter 05';
    book.subject = { en: 'Biology — Life Processes', hi: 'जीव विज्ञान — जैव प्रक्रम' };
    book.title = { en: `${raw || 'LIFE PROCESSES'} — PRO BOOK`, hi: 'जैव प्रक्रम — संपूर्ण प्रो पुस्तक' };
    book.sections[0].diagram = { templateId: 'stomata-biology', params: { poreWidth: 16 }, caption: { en: 'Fig 5.1: Open Stomatal Pore', hi: 'चित्र 5.1: खुला रंध्र छिद्र' } };
    book.flowchartSpec = { templateId: 'process-flowchart-4step', params: { processPreset: 1 }, caption: { en: '4-Step Human Digestive Process', hi: 'मानव पाचन प्रक्रिया के 4 चरण' } };
    return book;
  }

  if (low.includes('math') || low.includes('trig') || low.includes('cylinder') || low.includes('geometry')) {
    book.id = 'book-ai-maths';
    book.chapterNo = 'Chapter 08';
    book.subject = { en: 'Mathematics — Geometry & Trigonometry', hi: 'गणित — ज्यामिति एवं त्रिकोणमिति' };
    book.title = { en: `${raw || 'TRIGONOMETRY & MENSURATION'} — PRO BOOK`, hi: 'त्रिकोणमिति एवं क्षेत्रमिति — संपूर्ण प्रो पुस्तक' };
    book.sections[0].diagram = { templateId: 'right-triangle-trig', params: { base: 8, height: 6 }, caption: { en: 'Fig 8.1: Right Triangle ABC', hi: 'चित्र 8.1: समकोण त्रिभुज ABC' } };
    book.sections[1].diagram = { templateId: 'cylinder-3d', params: { radius: 7, height: 14 }, caption: { en: 'Fig 8.2: Right Circular Cylinder (3D)', hi: 'चित्र 8.2: लंब वृत्तीय बेलन (3D)' } };
    return book;
  }

  if (raw.length > 8) {
    book.title.en = `${raw.toUpperCase()} — COMPLETE PRO BOOK`;
  }
  return book;
}

function renderBookSvg(spec, colorMode, langMode, prefix) {
  if (!spec?.templateId) return '';
  const svg = buildSvgFromTemplate(spec.templateId, spec.params || {}, {
    diagramId: `${prefix}-${spec.templateId}`,
    colorMode,
    langMode
  });
  const cap = langMode === 'en' ? spec.caption?.en : langMode === 'hi' ? spec.caption?.hi : [spec.caption?.en, spec.caption?.hi].filter(Boolean).join(' / ');
  return `<figure class="diagram-figure">${svg}${cap ? `<figcaption class="diagram-caption">${escapeHtml(cap)}</figcaption>` : ''}</figure>`;
}

export function renderProBookHtml(book, opts = {}) {
  const format = opts.format || 'book'; // book | cheatsheet | atlas | flashcards
  const langMode = opts.langMode || 'bilingual'; // bilingual | en | hi
  const colorMode = opts.colorMode || 'textbook-color'; // textbook-color | exam-print
  const numeralMode = opts.numeralMode || 'western';
  const branding = opts.branding || DEFAULT_BRANDING;

  const showEn = langMode !== 'hi';
  const showHi = langMode !== 'en';
  const wm = branding?.watermarkEnabled && branding?.watermarkText ? `<div class="sheet-watermark" aria-hidden="true">${escapeHtml(branding.watermarkText)}</div>` : '';
  const brandBar = branding?.enabled
    ? `<div class="sheet-branding-bar">${branding.showLogo && branding.logoDataUrl ? `<img src="${branding.logoDataUrl}" alt="Logo" class="sheet-brand-logo" />` : ''}<div class="sheet-brand-text"><div class="sheet-brand-name">${escapeHtml(branding.instituteName || '')}</div><div class="sheet-brand-sub">${escapeHtml(branding.subtitle || '')}</div></div></div>`
    : '';

  // === FORMAT 2: 1-PAGE REVISION CHEAT SHEET ===
  if (format === 'cheatsheet') {
    const formulaRows = (book.formulas || [])
      .map((f) => `<tr><td><strong>${escapeHtml(f.name)}</strong></td><td>${renderRichMathHtml(f.expr, 'en', 'western')}</td><td>${renderRichMathHtml(f.unit, 'en', 'western')}</td></tr>`)
      .join('');
    const mnemItems = (book.mnemonics || [])
      .map((m) => `<li>${showEn ? `<span lang="en">${renderRichMathHtml(m.en, 'en', 'western')}</span>` : ''}${showEn && showHi ? '<br>' : ''}${showHi ? `<span lang="hi">${renderRichMathHtml(m.hi, 'hi', numeralMode)}</span>` : ''}</li>`)
      .join('');
    const factsItems = (book.sections || [])
      .map((s) => `<div style="margin-bottom:6px;"><strong>${escapeHtml(s.code)}:</strong> ${showEn ? `<span lang="en">${renderRichMathHtml(s.importantFact?.en, 'en', 'western')}</span>` : ''}${showEn && showHi ? '<br>' : ''}${showHi ? `<span lang="hi" style="color:#475569;">${renderRichMathHtml(s.importantFact?.hi, 'hi', numeralMode)}</span>` : ''}</div>`)
      .join('');

    return `<div class="exam-sheet pro-book-sheet" id="printable-pro-book">
      ${wm}${brandBar}
      <div class="pro-cover-ribbon">
        <div>
          <div style="font-size:9pt;font-weight:700;letter-spacing:0.08em;opacity:0.9;">⚡ 1-PAGE REVISION CHEAT SHEET • ${escapeHtml(book.chapterNo)}</div>
          <div style="font-size:14pt;font-weight:800;margin-top:2px;">${escapeHtml(book.subject?.en)} | <span lang="hi">${escapeHtml(book.subject?.hi)}</span></div>
        </div>
        <div class="pro-cover-pill">${escapeHtml(book.classTag)}</div>
      </div>

      <div class="cheat-grid-2">
        <div>
          <div class="notes-heading-green"><span class="notes-sec-badge">F</span><div>Formula &amp; Fact Vault / सूत्र कोष</div></div>
          <table class="clean-table" style="font-size:8.8pt;">
            <thead><tr><th>Concept</th><th>Formula / Fact</th><th>Unit</th></tr></thead>
            <tbody>${formulaRows}</tbody>
          </table>

          <div class="callout-amber" style="margin-top:10px;">
            <div class="callout-title">🧠 Memory Hacks &amp; Mnemonics / याद रखने की ट्रिक्स</div>
            <ul style="margin:4px 0 0 16px;padding:0;font-size:9pt;">${mnemItems}</ul>
          </div>
        </div>

        <div>
          <div class="notes-heading-green"><span class="notes-sec-badge">★</span><div>High-Yield Board Exam Alerts / महत्वपूर्ण तथ्य</div></div>
          <div style="font-size:9pt;border:1px solid #cbd5e1;border-radius:6px;padding:8px;background:#f8fafc;">${factsItems}</div>
          ${book.sections?.[0]?.diagram ? renderBookSvg(book.sections[0].diagram, colorMode, langMode, 'cheat') : ''}
        </div>
      </div>

      <footer class="sheet-footer">
        <span>Quick Revision Cheat Sheet • ${escapeHtml(book.chapterNo)}</span>
        <span lang="hi">पृष्ठ ${formatNumber(1, numeralMode)} / ${formatNumber(1, numeralMode)}</span>
      </footer>
    </div>`;
  }

  // === FORMAT 3: VISUAL DIAGRAM & CHART ATLAS ===
  if (format === 'atlas') {
    const diagBlocks = (book.sections || [])
      .filter((s) => s.diagram)
      .map((s) => `<div class="notes-topic-card">${renderBookSvg(s.diagram, colorMode, langMode, `atlas-${s.code}`)}</div>`)
      .join('');
    return `<div class="exam-sheet pro-book-sheet" id="printable-pro-book">
      ${wm}${brandBar}
      <div class="pro-cover-ribbon">
        <div>
          <div style="font-size:9pt;font-weight:700;letter-spacing:0.08em;opacity:0.9;">🧠 VISUAL DIAGRAM, FLOWCHART &amp; CHART ATLAS</div>
          <div style="font-size:14pt;font-weight:800;margin-top:2px;">${escapeHtml(book.subject?.en)} — Visual Learning Compendium</div>
        </div>
        <div class="pro-cover-pill">${escapeHtml(book.chapterNo)}</div>
      </div>
      ${diagBlocks}
      <div class="notes-topic-card">${renderBookSvg(book.flowchartSpec, colorMode, langMode, 'atlas-flow')}</div>
      <div class="notes-topic-card">${renderBookSvg(book.chartSpec, colorMode, langMode, 'atlas-chart')}</div>
      <footer class="sheet-footer">
        <span>Visual Diagram &amp; Chart Atlas</span>
        <span lang="hi">पृष्ठ ${formatNumber(1, numeralMode)}</span>
      </footer>
    </div>`;
  }

  // === FORMAT 4: ACTIVE RECALL FLASHCARDS & SELF-TEST ===
  if (format === 'flashcards') {
    const cardsHtml = (book.flashcards || [])
      .map(
        (fc, i) => `<div class="flashcard-box">
          <div class="flashcard-q">
            <span class="badge" style="background:#1d4ed8;color:#fff;">Q${i + 1}</span>
            ${showEn ? `<div lang="en" style="margin-top:4px;font-weight:700;">${renderRichMathHtml(fc.q.en, 'en', 'western')}</div>` : ''}
            ${showHi ? `<div lang="hi" style="color:#334155;">${renderRichMathHtml(fc.q.hi, 'hi', numeralMode)}</div>` : ''}
          </div>
          <div class="flashcard-a">
            <strong style="color:#15803d;">Answer / उत्तर:</strong>
            ${showEn ? `<div lang="en">${renderRichMathHtml(fc.a.en, 'en', 'western')}</div>` : ''}
            ${showHi ? `<div lang="hi" style="color:#334155;">${renderRichMathHtml(fc.a.hi, 'hi', numeralMode)}</div>` : ''}
          </div>
        </div>`
      )
      .join('');

    return `<div class="exam-sheet pro-book-sheet" id="printable-pro-book">
      ${wm}${brandBar}
      <div class="pro-cover-ribbon">
        <div>
          <div style="font-size:9pt;font-weight:700;letter-spacing:0.08em;opacity:0.9;">🗂️ ACTIVE RECALL FLASHCARDS &amp; SELF-TEST</div>
          <div style="font-size:14pt;font-weight:800;margin-top:2px;">${escapeHtml(book.subject?.en)} — Quick Recall Deck</div>
        </div>
        <div class="pro-cover-pill">${(book.flashcards || []).length} Cards</div>
      </div>
      <div class="flashcards-grid">${cardsHtml}</div>
      <footer class="sheet-footer">
        <span>Active Recall Revision Deck • ${escapeHtml(book.chapterNo)}</span>
        <span lang="hi">पृष्ठ ${formatNumber(1, numeralMode)}</span>
      </footer>
    </div>`;
  }

  // === FORMAT 1 (DEFAULT): COMPLETE PRO TEXTBOOK CHAPTER ===
  const objList = (book.objectives || [])
    .map((o) => `<li>${showEn ? `<span lang="en">${renderRichMathHtml(o.en, 'en', 'western')}</span>` : ''}${showEn && showHi ? ' — ' : ''}${showHi ? `<span lang="hi">${renderRichMathHtml(o.hi, 'hi', numeralMode)}</span>` : ''}</li>`)
    .join('');

  const secBlocks = (book.sections || [])
    .map(
      (s) => `<section class="notes-section">
        <div class="notes-heading-green">
          <span class="notes-sec-badge">${escapeHtml(s.code)}</span>
          <div>
            ${showEn ? `<div lang="en">${escapeHtml(s.heading?.en)}</div>` : ''}
            ${showHi ? `<div lang="hi" style="font-size:9.5pt;color:#166534;">${escapeHtml(s.heading?.hi)}</div>` : ''}
          </div>
        </div>
        <div class="notes-topic-card">
          ${showEn ? `<p lang="en" style="margin:0 0 6px;">${renderRichMathHtml(s.body?.en, 'en', 'western')}</p>` : ''}
          ${showHi ? `<p lang="hi" style="margin:0 0 6px;color:#1f2937;">${renderRichMathHtml(s.body?.hi, 'hi', numeralMode)}</p>` : ''}
          ${s.diagram ? renderBookSvg(s.diagram, colorMode, langMode, `book-${s.code}`) : ''}
          ${
            s.importantFact
              ? `<div class="callout-amber">
                  <div class="callout-title">💡 Exam Insight / महत्वपूर्ण तथ्य</div>
                  ${showEn ? `<div lang="en">${renderRichMathHtml(s.importantFact.en, 'en', 'western')}</div>` : ''}
                  ${showHi ? `<div lang="hi">${renderRichMathHtml(s.importantFact.hi, 'hi', numeralMode)}</div>` : ''}
                </div>`
              : ''
          }
        </div>
      </section>`
    )
    .join('');

  const compTable = book.comparisonTable
    ? `<div class="notes-section" style="break-inside:avoid;">
        <div class="notes-heading-green"><span class="notes-sec-badge">TBL</span><div>${escapeHtml(book.comparisonTable.title?.en)} | <span lang="hi">${escapeHtml(book.comparisonTable.title?.hi)}</span></div></div>
        <table class="clean-table">
          <thead><tr>${book.comparisonTable.headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}</tr></thead>
          <tbody>${book.comparisonTable.rows.map((r) => `<tr>${r.map((c) => `<td>${renderRichMathHtml(c, 'en', numeralMode)}</td>`).join('')}</tr>`).join('')}</tbody>
        </table>
      </div>`
    : '';

  const formulaTable = `<div class="notes-section" style="break-inside:avoid;">
    <div class="notes-heading-green"><span class="notes-sec-badge">∑</span><div>Formula &amp; Quick Revision Vault / प्रमुख सूत्र कोष</div></div>
    <table class="clean-table">
      <thead><tr><th>Quantity / Concept</th><th>Formula / Expression</th><th>SI Unit / Scope</th></tr></thead>
      <tbody>${(book.formulas || []).map((f) => `<tr><td><strong>${escapeHtml(f.name)}</strong></td><td>${renderRichMathHtml(f.expr, 'en', 'western')}</td><td>${renderRichMathHtml(f.unit, 'en', 'western')}</td></tr>`).join('')}</tbody>
    </table>
  </div>`;

  const workedBox = book.workedExample
    ? `<div class="worked-example-box">
        <div class="worked-title">✍️ Solved Board Example / हल सहित उदाहरण</div>
        ${showEn ? `<div lang="en" style="font-weight:700;margin-bottom:4px;">Q: ${renderRichMathHtml(book.workedExample.question.en, 'en', 'western')}</div>` : ''}
        ${showHi ? `<div lang="hi" style="color:#334155;margin-bottom:6px;">प्र: ${renderRichMathHtml(book.workedExample.question.hi, 'hi', numeralMode)}</div>` : ''}
        ${showEn ? `<div lang="en" style="margin-bottom:4px;"><strong>Solution:</strong><br>${renderRichMathHtml(book.workedExample.solution.en, 'en', 'western')}</div>` : ''}
        ${showHi ? `<div lang="hi" style="color:#1e293b;"><strong>हल:</strong><br>${renderRichMathHtml(book.workedExample.solution.hi, 'hi', numeralMode)}</div>` : ''}
      </div>`
    : '';

  return `<div class="exam-sheet pro-book-sheet" id="printable-pro-book">
    ${wm}${brandBar}
    <div class="pro-cover-ribbon">
      <div>
        <div style="font-size:9pt;font-weight:700;letter-spacing:0.08em;opacity:0.9;">📖 PRO TEXTBOOK EDITION • ${escapeHtml(book.chapterNo)}</div>
        ${showEn ? `<div style="font-size:13.5pt;font-weight:800;margin-top:2px;">${escapeHtml(book.title?.en)}</div>` : ''}
        ${showHi ? `<div lang="hi" style="font-size:11.5pt;font-weight:600;margin-top:2px;opacity:0.95;">${escapeHtml(book.title?.hi)}</div>` : ''}
      </div>
      <div class="pro-cover-pill">${escapeHtml(book.classTag)}</div>
    </div>

    <div class="instructions-box">
      <strong>🎯 Learning Objectives / अधिगम उद्देश्य:</strong>
      <ul>${objList}</ul>
    </div>

    ${secBlocks}
    ${compTable}
    ${formulaTable}
    ${workedBox}

    <div class="notes-section" style="break-inside:avoid;">
      <div class="notes-heading-green"><span class="notes-sec-badge">📊</span><div>Visual Flowchart &amp; Weightage Chart / प्रवाह आरेख एवं चार्ट</div></div>
      <div class="form-grid-2">
        <div>${renderBookSvg(book.flowchartSpec, colorMode, langMode, 'book-flow')}</div>
        <div>${renderBookSvg(book.chartSpec, colorMode, langMode, 'book-chart')}</div>
      </div>
    </div>

    <footer class="sheet-footer">
      <span>${escapeHtml(book.subject?.en)} • Pro Book Studio</span>
      <span lang="hi">पृष्ठ ${formatNumber(1, numeralMode)}</span>
    </footer>
  </div>`;
}
