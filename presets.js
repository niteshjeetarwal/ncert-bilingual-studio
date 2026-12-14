/**
 * Original NCERT/CBSE-Aligned Bilingual Exam Paper Presets
 * Illustrative sample templates — every paper reconciles marks & valuePoints exactly.
 */

export const PAPER_PRESETS = [
  {
    id: 'cbse-class10-science-sample',
    label: 'Class 10 Science (Bilingual Mini-Board — 20 Marks)',
    settings: {
      layoutMode: 'stacked', // stacked | two-column-parallel | single-en | single-hi
      paperSize: 'A4', // A4 | Legal
      numeralMode: 'western', // western | devanagari
      diagramColorMode: 'exam-print', // exam-print | textbook-color
      diagramLangMode: 'bilingual', // bilingual | en | hi
      showPtoFooter: true
    },
    metadata: {
      board: 'CBSE / NCERT Pattern (Illustrative Sample)',
      classLevel: 'Class X / कक्षा 10',
      subject: { en: 'Science', hi: 'विज्ञान' },
      subjectCode: '086',
      setCode: 'SET-1',
      academicSession: '2026–27',
      maxMarks: 20,
      durationMinutes: 60,
      title: {
        en: 'PRE-BOARD SAMPLE QUESTION PAPER',
        hi: 'प्री-बोर्ड आदर्श प्रश्न पत्र'
      },
      instructions: [
        {
          en: 'All questions are compulsory. However, an internal choice is provided in Section C.',
          hi: 'सभी प्रश्न अनिवार्य हैं। तथापि, खण्ड ग में एक आंतरिक विकल्प दिया गया है।'
        },
        {
          en: 'Draw neat, labelled vector diagrams wherever necessary.',
          hi: 'जहाँ आवश्यक हो, स्वच्छ एवं नामांकित चित्र बनाएँ।'
        }
      ]
    },
    sections: [
      {
        id: 'A',
        title: { en: 'Section A — Objective & Assertion-Reason', hi: 'खण्ड अ — वस्तुनिष्ठ एवं अभिकथन-कारण' },
        questionType: 'MCQ',
        totalMarks: 4,
        questions: [
          {
            id: 'q-secA-01',
            type: 'MCQ',
            marks: 1,
            ncertChapterRef: 'Ch. 1: Chemical Reactions',
            bloomLevel: 'Understanding',
            stem: {
              en: 'Which of the following represents a balanced chemical equation for the thermal decomposition of ferrous sulphate?',
              hi: 'निम्नलिखित में से कौन-सा समीकरण फेरस सल्फेट के ऊष्मीय वियोजन के लिए संतुलित रासायनिक समीकरण है?'
            },
            options: [
              { key: 'A', text: { en: '$\\ce{FeSO4 -> Fe2O3 + SO2 + SO3}$', hi: '$\\ce{FeSO4 -> Fe2O3 + SO2 + SO3}$' } },
              { key: 'B', text: { en: '$\\ce{2FeSO4(s) ->[Heat] Fe2O3(s) + SO2(g) + SO3(g)}$', hi: '$\\ce{2FeSO4(s) ->[ऊष्मा] Fe2O3(s) + SO2(g) + SO3(g)}$' } },
              { key: 'C', text: { en: '$\\ce{2FeSO4 -> FeO + 2SO2}$', hi: '$\\ce{2FeSO4 -> FeO + 2SO2}$' } },
              { key: 'D', text: { en: '$\\ce{FeSO4 + O2 -> Fe2O3 + SO3}$', hi: '$\\ce{FeSO4 + O2 -> Fe2O3 + SO3}$' } }
            ],
            diagrams: [],
            markingScheme: {
              answer: { en: 'Option (B)', hi: 'विकल्प (B)' },
              valuePoints: [
                { point: { en: 'Correct balanced equation with 2 moles of FeSO4 yielding Fe2O3, SO2, and SO3.', hi: 'सही संतुलित समीकरण (2FeSO4 → Fe2O3 + SO2 + SO3)।' }, marks: 1 }
              ]
            }
          },
          {
            id: 'q-secA-02',
            type: 'MCQ',
            marks: 1,
            ncertChapterRef: 'Ch. 11: Electricity',
            bloomLevel: 'Applying',
            stem: {
              en: 'If a potential difference of $12\\,\\text{V}$ is applied across a resistor of $6\\,\\Omega$, the electric current flowing through it is:',
              hi: 'यदि $6\\,\\Omega$ के प्रतिरोधक के सिरों के बीच $12\\,\\text{V}$ का विभवांतर लगाया जाए, तो उसमें प्रवाहित विद्युत धारा होगी:'
            },
            options: [
              { key: 'A', text: { en: '$0.5\\,\\text{A}$', hi: '$0.5\\,\\text{A}$' } },
              { key: 'B', text: { en: '$2\\,\\text{A}$', hi: '$2\\,\\text{A}$' } },
              { key: 'C', text: { en: '$6\\,\\text{A}$', hi: '$6\\,\\text{A}$' } },
              { key: 'D', text: { en: '$72\\,\\text{A}$', hi: '$72\\,\\text{A}$' } }
            ],
            diagrams: [],
            markingScheme: {
              answer: { en: 'Option (B) $2\\,\\text{A}$', hi: 'विकल्प (B) $2\\,\\text{A}$' },
              valuePoints: [
                { point: { en: 'Applying $I = V/R = 12/6 = 2\\,\\text{A}$.', hi: 'सूत्र $I = V/R = 12/6 = 2\\,\\text{A}$ के अनुसार।' }, marks: 1 }
              ]
            }
          },
          {
            id: 'q-secA-03',
            type: 'MCQ',
            marks: 1,
            ncertChapterRef: 'Ch. 4: Carbon & Its Compounds',
            bloomLevel: 'Remembering',
            stem: {
              en: 'How many covalent bonds are present in a molecule of benzene ($\\ce{C6H6}$) shown in the structural representation?',
              hi: 'बेंजीन ($\\ce{C6H6}$) के एक अणु में कुल कितने सहसंयोजक आबंध उपस्थित होते हैं?'
            },
            options: [
              { key: 'A', text: { en: '12 single and 3 double bonds', hi: '12 एकल एवं 3 द्वि-आबंध' } },
              { key: 'B', text: { en: '9 single and 3 double bonds', hi: '9 एकल एवं 3 द्वि-आबंध' } },
              { key: 'C', text: { en: '6 single and 6 double bonds', hi: '6 एकल एवं 6 द्वि-आबंध' } },
              { key: 'D', text: { en: '15 single bonds only', hi: 'केवल 15 एकल आबंध' } }
            ],
            diagrams: [
              {
                diagramId: 'diag-chem-benzene',
                templateId: 'benzene-ring',
                params: { showCircle: 0 },
                caption: { en: 'Fig 1: Benzene Ring', hi: 'चित्र 1: बेंजीन वलय' }
              }
            ],
            markingScheme: {
              answer: { en: 'Option (B) 9 single and 3 double bonds', hi: 'विकल्प (B) 9 एकल एवं 3 द्वि-आबंध' },
              valuePoints: [
                { point: { en: '6 C–H single bonds + 3 C–C single bonds + 3 C=C double bonds.', hi: '6 C–H एकल आबंध + 3 C–C एकल आबंध + 3 C=C द्वि-आबंध।' }, marks: 1 }
              ]
            }
          },
          {
            id: 'q-secA-04',
            type: 'AssertionReason',
            marks: 1,
            ncertChapterRef: 'Ch. 5: Life Processes',
            bloomLevel: 'Analyzing',
            stem: {
              en: 'Assertion (A): Guard cells swell when water flows into them, causing the stomatal pore to open.\nReason (R): Opening of stomata facilitates gaseous exchange during photosynthesis.',
              hi: 'अभिकथन (A): जब द्वार कोशिकाओं में जल प्रवेश करता है तो वे फूल जाती हैं, जिससे रंध्र का छिद्र खुल जाता है।\nकारण (R): रंध्र के खुलने से प्रकाश-संश्लेषण के दौरान गैसों का आदान-प्रदान सुगम होता है।'
            },
            options: [
              { key: 'A', text: { en: 'Both A and R are true, and R is the correct explanation of A.', hi: 'A और R दोनों सत्य हैं, तथा R, A की सही व्याख्या है।' } },
              { key: 'B', text: { en: 'Both A and R are true, but R is not the correct explanation of A.', hi: 'A और R दोनों सत्य हैं, परंतु R, A की सही व्याख्या नहीं है।' } },
              { key: 'C', text: { en: 'A is true, but R is false.', hi: 'A सत्य है, परंतु R असत्य है।' } },
              { key: 'D', text: { en: 'A is false, but R is true.', hi: 'A असत्य है, परंतु R सत्य है।' } }
            ],
            diagrams: [],
            markingScheme: {
              answer: { en: 'Option (B)', hi: 'विकल्प (B)' },
              valuePoints: [
                { point: { en: 'Both statements are individually true, but R states the function rather than the osmotic mechanism.', hi: 'दोनों कथन सत्य हैं, परंतु R कार्य बताता है, परासरण क्रियाविधि नहीं।' }, marks: 1 }
              ]
            }
          }
        ]
      },
      {
        id: 'B',
        title: { en: 'Section B — Very Short Answer', hi: 'खण्ड ब — अति लघु उत्तरीय प्रश्न' },
        questionType: 'VSA',
        totalMarks: 4,
        questions: [
          {
            id: 'q-secB-05',
            type: 'VSA',
            marks: 2,
            ncertChapterRef: 'Ch. 11: Electricity',
            bloomLevel: 'Understanding',
            stem: {
              en: 'Observe the given Ohm’s Law circuit diagram. State how the Ammeter (A) and Voltmeter (V) are connected and calculate the current $I$ when $V = 12\\,\\text{V}$ and $R = 6\\,\\Omega$.',
              hi: 'दिए गए ओम के नियम के परिपथ आरेख का अवलोकन कीजिए। बताइए कि ऐमीटर (A) और वोल्टमीटर (V) किस क्रम में जुड़े हैं तथा $V = 12\\,\\text{V}$ और $R = 6\\,\\Omega$ के लिए धारा $I$ की गणना कीजिए।'
            },
            diagrams: [
              {
                diagramId: 'diag-phy-ohm',
                templateId: 'ohms-law-circuit',
                params: { voltage: 12, resistance: 6 },
                caption: { en: "Fig 2: Ohm's Law Circuit", hi: 'चित्र 2: ओम के नियम का परिपथ' }
              }
            ],
            markingScheme: {
              answer: { en: 'Ammeter in series, Voltmeter in parallel; $I = 2\\,\\text{A}$.', hi: 'ऐमीटर श्रेणीक्रम में, वोल्टमीटर पार्श्वक्रम में; $I = 2\\,\\text{A}$।' },
              valuePoints: [
                { point: { en: 'Ammeter connected in series; Voltmeter connected in parallel across R.', hi: 'ऐमीटर श्रेणीक्रम में तथा वोल्टमीटर प्रतिरोधक R के पार्श्वक्रम में जुड़ा है।' }, marks: 1 },
                { point: { en: 'Calculation: $I = V / R = 12 / 6 = 2\\,\\text{A}$.', hi: 'गणना: $I = V / R = 12 / 6 = 2\\,\\text{A}$।' }, marks: 1 }
              ]
            }
          },
          {
            id: 'q-secB-06',
            type: 'VSA',
            marks: 2,
            ncertChapterRef: 'Ch. 10: Human Eye & Colourful World',
            bloomLevel: 'Understanding',
            stem: {
              en: 'Define the angle of deviation ($\\delta$) for a ray of light passing through a triangular glass prism. Why does violet light deviate more than red light?',
              hi: 'त्रिकोणीय काँच के प्रिज्म से गुजरने वाली प्रकाश किरण के लिए विचलन कोण ($\\delta$) को परिभाषित कीजिए। बैंगनी प्रकाश लाल प्रकाश की तुलना में अधिक क्यों विचलित होता है?'
            },
            diagrams: [
              {
                diagramId: 'diag-phy-prism',
                templateId: 'prism-refraction',
                params: { prismAngle: 60 },
                caption: { en: 'Fig 3: Refraction through Glass Prism', hi: 'चित्र 3: काँच के प्रिज्म से अपवर्तन' }
              }
            ],
            markingScheme: {
              answer: { en: 'Angle between extended incident and emergent rays; shorter wavelength of violet.', hi: 'आपतित और निर्गत किरण के बीच का कोण; बैंगनी प्रकाश की कम तरंगदैर्घ्य।' },
              valuePoints: [
                { point: { en: 'Definition of angle of deviation ($\\delta$).', hi: 'विचलन कोण ($\\delta$) की सही परिभाषा।' }, marks: 1 },
                { point: { en: 'Violet has shorter wavelength and higher refractive index in glass, hence bends more.', hi: 'बैंगनी प्रकाश की तरंगदैर्घ्य कम व अपवर्तनांक अधिक होने से अधिक विचलन होता है।' }, marks: 1 }
              ]
            }
          }
        ]
      },
      {
        id: 'C',
        title: { en: 'Section C — Short Answer (with Internal Choice)', hi: 'खण्ड ग — लघु उत्तरीय प्रश्न (आंतरिक विकल्प सहित)' },
        questionType: 'SA',
        totalMarks: 3,
        questions: [
          {
            id: 'q-secC-07',
            type: 'SA',
            marks: 3,
            ncertChapterRef: 'Ch. 9: Light — Reflection & Refraction',
            bloomLevel: 'Applying',
            stem: {
              en: 'An object of height $4\\,\\text{cm}$ is placed at a distance of $30\\,\\text{cm}$ in front of a concave mirror of focal length $15\\,\\text{cm}$. Find the position, nature, and size of the image formed.',
              hi: '$4\\,\\text{cm}$ ऊँचाई की एक वस्तु $15\\,\\text{cm}$ फोकस दूरी वाले अवतल दर्पण के सामने $30\\,\\text{cm}$ की दूरी पर रखी है। बने प्रतिबिंब की स्थिति, प्रकृति और आकार ज्ञात कीजिए।'
            },
            diagrams: [
              {
                diagramId: 'diag-phy-mirror',
                templateId: 'concave-mirror-ray',
                params: { objectX: 110, focalLength: 75 },
                caption: { en: 'Fig 4: Concave Mirror Ray Diagram', hi: 'चित्र 4: अवतल दर्पण किरण आरेख' }
              }
            ],
            internalChoice: {
              id: 'q-secC-07-or',
              marks: 3,
              stem: {
                en: 'State the two laws of reflection of light. Why is a concave mirror preferred by dentists to examine teeth?',
                hi: 'प्रकाश के परावर्तन के दोनों नियम लिखिए। दंत चिकित्सक दाँतों की जाँच के लिए अवतल दर्पण का उपयोग क्यों करते हैं?'
              }
            },
            markingScheme: {
              answer: { en: '$v = -30\\,\\text{cm}$, real & inverted, $h\' = -4\\,\\text{cm}$.', hi: '$v = -30\\,\\text{cm}$, वास्तविक व उल्टा, $h\' = -4\\,\\text{cm}$।' },
              valuePoints: [
                { point: { en: 'Mirror formula $\\frac{1}{f} = \\frac{1}{v} + \\frac{1}{u}$ with sign convention ($u = -30\\,\\text{cm}, f = -15\\,\\text{cm}$).', hi: 'दर्पण सूत्र व चिह्न परिपाटी ($u = -30\\,\\text{cm}, f = -15\\,\\text{cm}$)।' }, marks: 1 },
                { point: { en: 'Solving gives $v = -30\\,\\text{cm}$ (at centre of curvature C).', hi: 'हल करने पर $v = -30\\,\\text{cm}$ (वक्रता केंद्र C पर)।' }, marks: 1 },
                { point: { en: 'Nature: real and inverted; Size: $h\' = -4\\,\\text{cm}$ (same size).', hi: 'प्रकृति: वास्तविक व उल्टा; आकार: $h\' = -4\\,\\text{cm}$ (समान आकार)।' }, marks: 1 }
              ]
            }
          }
        ]
      },
      {
        id: 'D',
        title: { en: 'Section D — Long Answer', hi: 'खण्ड घ — दीर्घ उत्तरीय प्रश्न' },
        questionType: 'LA',
        totalMarks: 5,
        questions: [
          {
            id: 'q-secD-08',
            type: 'LA',
            marks: 5,
            ncertChapterRef: 'Ch. 5: Life Processes',
            bloomLevel: 'Evaluating',
            stem: {
              en: '(a) Study the labelled diagram of an open stomatal pore and explain the role of guard cells in regulating transpiration.\n(b) Write the balanced chemical equation for photosynthesis and list the three main events that occur during this process.',
              hi: '(a) खुले रंध्र छिद्र के नामांकित चित्र का अध्ययन कीजिए तथा वाष्पोत्सर्जन को नियंत्रित करने में द्वार कोशिकाओं की भूमिका स्पष्ट कीजिए।\n(b) प्रकाश-संश्लेषण का संतुलित रासायनिक समीकरण लिखिए तथा इस प्रक्रिया में होने वाली तीन प्रमुख घटनाओं की सूची बनाइए।'
            },
            diagrams: [
              {
                diagramId: 'diag-bio-stomata',
                templateId: 'stomata-biology',
                params: { poreWidth: 16 },
                caption: { en: 'Fig 5: Open Stomatal Pore', hi: 'चित्र 5: खुला रंध्र छिद्र' }
              }
            ],
            markingScheme: {
              answer: { en: 'Guard cell turgidity mechanism + balanced photosynthesis equation + 3 steps.', hi: 'द्वार कोशिका स्फीति क्रियाविधि + संतुलित समीकरण + 3 प्रमुख चरण।' },
              valuePoints: [
                { point: { en: 'Role of guard cells (water entry → swelling → pore opens; water loss → shrinks → closes).', hi: 'द्वार कोशिकाओं की भूमिका (जल प्रवेश से फूलना व छिद्र खुलना; जल हानि से बंद होना)।' }, marks: 2 },
                { point: { en: 'Balanced equation: $\\ce{6CO2 + 12H2O ->[Sunlight][Chlorophyll] C6H12O6 + 6O2 + 6H2O}$.', hi: 'संतुलित समीकरण: $\\ce{6CO2 + 12H2O ->[सूर्य का प्रकाश][क्लोरोफिल] C6H12O6 + 6O2 + 6H2O}$।' }, marks: 1 },
                { point: { en: 'Three events: light absorption, water splitting/chemical energy conversion, and $\\ce{CO2}$ reduction to carbohydrates.', hi: 'तीन चरण: प्रकाश अवशोषण, जल का अपघटन/रासायनिक ऊर्जा में रूपांतरण, एवं $\\ce{CO2}$ का कार्बोहाइड्रेट में अपचयन।' }, marks: 2 }
              ]
            }
          }
        ]
      },
      {
        id: 'E',
        title: { en: 'Section E — Case-Based Study', hi: 'खण्ड ङ — प्रकरण-आधारित प्रश्न' },
        questionType: 'CaseBased',
        totalMarks: 4,
        questions: [
          {
            id: 'q-secE-09',
            type: 'CaseBased',
            marks: 4,
            ncertChapterRef: 'Ch. 11: Electricity',
            bloomLevel: 'Analyzing',
            stem: {
              en: 'In a school laboratory, students connected two resistors $R_1 = 4\\,\\Omega$ and $R_2 = 12\\,\\Omega$ in parallel across a $12\\,\\text{V}$ battery.\n(i) Calculate the equivalent resistance $R_p$. (1 mark)\n(ii) Find the total current drawn from the battery. (1 mark)\n(iii) Calculate the total electric power dissipated in the circuit. (2 marks)',
              hi: 'विद्यालय की प्रयोगशाला में विद्यार्थियों ने $R_1 = 4\\,\\Omega$ और $R_2 = 12\\,\\Omega$ के दो प्रतिरोधकों को $12\\,\\text{V}$ की बैटरी के साथ पार्श्वक्रम में जोड़ा।\n(i) तुल्य प्रतिरोध $R_p$ ज्ञात कीजिए। (1 अंक)\n(ii) बैटरी से प्रवाहित कुल विद्युत धारा ज्ञात कीजिए। (1 अंक)\n(iii) परिपथ में व्यय कुल विद्युत शक्ति की गणना कीजिए। (2 अंक)'
            },
            diagrams: [],
            markingScheme: {
              answer: { en: '$R_p = 3\\,\\Omega$, $I = 4\\,\\text{A}$, $P = 48\\,\\text{W}$.', hi: '$R_p = 3\\,\\Omega$, $I = 4\\,\\text{A}$, $P = 48\\,\\text{W}$।' },
              valuePoints: [
                { point: { en: '$\\frac{1}{R_p} = \\frac{1}{4} + \\frac{1}{12} = \\frac{4}{12} \\Rightarrow R_p = 3\\,\\Omega$.', hi: '$R_p = 3\\,\\Omega$।' }, marks: 1 },
                { point: { en: '$I = V / R_p = 12 / 3 = 4\\,\\text{A}$.', hi: '$I = 12 / 3 = 4\\,\\text{A}$।' }, marks: 1 },
                { point: { en: '$P = V \\times I = 12 \\times 4 = 48\\,\\text{W}$.', hi: '$P = V \\times I = 12 \\times 4 = 48\\,\\text{W}$।' }, marks: 2 }
              ]
            }
          }
        ]
      }
    ]
  },
  {
    id: 'ncert-class10-maths-unit',
    label: 'Class 10 Mathematics (Geometry & Mensuration — 12 Marks)',
    settings: {
      layoutMode: 'two-column-parallel',
      paperSize: 'A4',
      numeralMode: 'western',
      diagramColorMode: 'exam-print',
      diagramLangMode: 'bilingual',
      showPtoFooter: true
    },
    metadata: {
      board: 'NCERT / CBSE Pattern (Illustrative Sample)',
      classLevel: 'Class X / कक्षा 10',
      subject: { en: 'Mathematics (Standard)', hi: 'गणित (मानक)' },
      subjectCode: '041',
      setCode: 'SET-A',
      academicSession: '2026–27',
      maxMarks: 12,
      durationMinutes: 45,
      title: {
        en: 'UNIT TEST — TRIGONOMETRY, CIRCLES & MENSURATION',
        hi: 'इकाई परीक्षा — त्रिकोणमिति, वृत्त एवं क्षेत्रमिति'
      },
      instructions: [
        { en: 'Use $\\pi = \\frac{22}{7}$ unless stated otherwise.', hi: 'जब तक अन्यथा न कहा जाए, $\\pi = \\frac{22}{7}$ का प्रयोग कीजिए।' }
      ]
    },
    sections: [
      {
        id: 'A',
        title: { en: 'Section A — Short Answer Problems', hi: 'खण्ड अ — लघु उत्तरीय प्रश्न' },
        questionType: 'SA',
        totalMarks: 6,
        questions: [
          {
            id: 'q-math-01',
            type: 'SA',
            marks: 3,
            ncertChapterRef: 'Ch. 8: Introduction to Trigonometry',
            bloomLevel: 'Applying',
            stem: {
              en: 'In right-angled triangle $\\triangle ABC$ right-angled at $B$, $AB = 6\\,\\text{cm}$ and $BC = 8\\,\\text{cm}$. Find $AC$, $\\sin\\theta$, and $\\cos\\theta$.',
              hi: 'समकोण त्रिभुज $\\triangle ABC$ में जिसका कोण $B$ समकोण है, $AB = 6\\,\\text{cm}$ और $BC = 8\\,\\text{cm}$ है। $AC$, $\\sin\\theta$ तथा $\\cos\\theta$ के मान ज्ञात कीजिए।'
            },
            diagrams: [
              {
                diagramId: 'diag-math-tri',
                templateId: 'right-triangle-trig',
                params: { base: 8, height: 6 },
                caption: { en: 'Fig 1: Right Triangle ABC', hi: 'चित्र 1: समकोण त्रिभुज ABC' }
              }
            ],
            markingScheme: {
              answer: { en: '$AC = 10\\,\\text{cm}$, $\\sin\\theta = 3/5$, $\\cos\\theta = 4/5$.', hi: '$AC = 10\\,\\text{cm}$, $\\sin\\theta = 3/5$, $\\cos\\theta = 4/5$।' },
              valuePoints: [
                { point: { en: 'By Pythagoras theorem, $AC = \\sqrt{6^2 + 8^2} = 10\\,\\text{cm}$.', hi: 'पाइथागोरस प्रमेय से $AC = 10\\,\\text{cm}$।' }, marks: 1 },
                { point: { en: '$\\sin\\theta = AB/AC = 6/10 = 3/5$.', hi: '$\\sin\\theta = 3/5$।' }, marks: 1 },
                { point: { en: '$\\cos\\theta = BC/AC = 8/10 = 4/5$.', hi: '$\\cos\\theta = 4/5$।' }, marks: 1 }
              ]
            }
          },
          {
            id: 'q-math-02',
            type: 'SA',
            marks: 3,
            ncertChapterRef: 'Ch. 10: Circles',
            bloomLevel: 'Analyzing',
            stem: {
              en: 'Prove that the lengths of tangents $PA$ and $PB$ drawn from an external point $P$ to a circle with centre $O$ are equal.',
              hi: 'सिद्ध कीजिए कि बाह्य बिंदु $P$ से केंद्र $O$ वाले वृत्त पर खींची गई स्पर्श रेखाओं $PA$ और $PB$ की लंबाइयाँ बराबर होती हैं।'
            },
            diagrams: [
              {
                diagramId: 'diag-math-circle',
                templateId: 'circle-tangent-chord',
                params: { radius: 62 },
                caption: { en: 'Fig 2: Tangents PA and PB', hi: 'चित्र 2: स्पर्श रेखाएँ PA और PB' }
              }
            ],
            markingScheme: {
              answer: { en: 'RHS Congruence of $\\triangle OAP \\cong \\triangle OBP \\Rightarrow PA = PB$.', hi: 'RHS सर्वांगसमता से $\\triangle OAP \\cong \\triangle OBP \\Rightarrow PA = PB$।' },
              valuePoints: [
                { point: { en: '$\\angle OAP = \\angle OBP = 90^\\circ$ (radius perpendicular to tangent).', hi: '$\\angle OAP = \\angle OBP = 90^\\circ$।' }, marks: 1 },
                { point: { en: '$OA = OB$ (radii) and $OP = OP$ (common hypotenuse).', hi: '$OA = OB$ (त्रिज्याएँ) और $OP$ उभयनिष्ठ।' }, marks: 1 },
                { point: { en: 'By RHS congruence, $\\triangle OAP \\cong \\triangle OBP$, hence $PA = PB$ (CPCT).', hi: 'RHS सर्वांगसमता से $PA = PB$ (CPCT)।' }, marks: 1 }
              ]
            }
          }
        ]
      },
      {
        id: 'B',
        title: { en: 'Section B — Mensuration & Graphs', hi: 'खण्ड ब — क्षेत्रमिति एवं आलेख' },
        questionType: 'LA',
        totalMarks: 6,
        questions: [
          {
            id: 'q-math-03',
            type: 'SA',
            marks: 3,
            ncertChapterRef: 'Ch. 12: Surface Areas & Volumes',
            bloomLevel: 'Applying',
            stem: {
              en: 'Find the curved surface area and volume of a right circular cylinder whose base radius is $r = 7\\,\\text{cm}$ and height is $h = 14\\,\\text{cm}$.',
              hi: 'एक लंब वृत्तीय बेलन का वक्र पृष्ठीय क्षेत्रफल और आयतन ज्ञात कीजिए जिसकी आधार त्रिज्या $r = 7\\,\\text{cm}$ और ऊँचाई $h = 14\\,\\text{cm}$ है।'
            },
            diagrams: [
              {
                diagramId: 'diag-math-cyl',
                templateId: 'cylinder-3d',
                params: { radius: 7, height: 14 },
                caption: { en: 'Fig 3: Right Circular Cylinder', hi: 'चित्र 3: लंब वृत्तीय बेलन' }
              }
            ],
            markingScheme: {
              answer: { en: '$\\text{CSA} = 616\\,\\text{cm}^2$, $V = 2156\\,\\text{cm}^3$.', hi: 'वक्र पृष्ठ $= 616\\,\\text{cm}^2$, आयतन $= 2156\\,\\text{cm}^3$।' },
              valuePoints: [
                { point: { en: '$\\text{CSA} = 2\\pi r h = 2 \\times \\frac{22}{7} \\times 7 \\times 14 = 616\\,\\text{cm}^2$.', hi: 'वक्र पृष्ठीय क्षेत्रफल $= 616\\,\\text{cm}^2$।' }, marks: 1.5 },
                { point: { en: '$V = \\pi r^2 h = \\frac{22}{7} \\times 7^2 \\times 14 = 2156\\,\\text{cm}^3$.', hi: 'आयतन $= 2156\\,\\text{cm}^3$।' }, marks: 1.5 }
              ]
            }
          },
          {
            id: 'q-math-04',
            type: 'SA',
            marks: 3,
            ncertChapterRef: 'Ch. 2: Polynomials',
            bloomLevel: 'Understanding',
            stem: {
              en: 'Identify the vertex and direction of opening for the quadratic graph $y = (x - 1)^2 - 2$ shown below. Also state the number of real zeroes.',
              hi: 'नीचे दर्शाए गए द्विघात बहुपद ग्राफ $y = (x - 1)^2 - 2$ का शीर्ष और खुलने की दिशा बताइए। इसके वास्तविक शून्यकों की संख्या भी लिखिए।'
            },
            diagrams: [
              {
                diagramId: 'diag-math-para',
                templateId: 'cartesian-parabola',
                params: { a: 1, shiftX: 1, shiftY: -2 },
                caption: { en: 'Fig 4: Parabola Graph', hi: 'चित्र 4: परवलय आलेख' }
              }
            ],
            markingScheme: {
              answer: { en: 'Vertex $(1, -2)$, opens upward, 2 real zeroes.', hi: 'शीर्ष $(1, -2)$, ऊपर की ओर खुलता है, 2 वास्तविक शून्यक।' },
              valuePoints: [
                { point: { en: 'Vertex at $(1, -2)$.', hi: 'शीर्ष $(1, -2)$।' }, marks: 1 },
                { point: { en: 'Opens upward since $a = 1 > 0$.', hi: '$a > 0$ होने से ऊपर की ओर खुलता है।' }, marks: 1 },
                { point: { en: 'Intersects X-axis at 2 distinct points → 2 real zeroes.', hi: 'X-अक्ष को 2 बिंदुओं पर काटता है → 2 वास्तविक शून्यक।' }, marks: 1 }
              ]
            }
          }
        ]
      }
    ]
  }
];
