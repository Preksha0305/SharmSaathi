import { LanguageCode, PaymentRecord, WorkRecord } from '../types';

export interface RightsTopic {
  id: string;
  lawReference: string;
  title: Record<LanguageCode, string>;
  summary: Record<LanguageCode, string>;
  keyPoints: Record<LanguageCode, string[]>;
}

export const RIGHTS_TOPICS: RightsTopic[] = [
  {
    id: 'minimum-wage',
    lawReference: 'Code on Wages, 2019 / Minimum Wages Act',
    title: {
      en: 'Right to Minimum & Agreed Wages',
      kn: 'ಕನಿಷ್ಠ ಮತ್ತು ಒಪ್ಪಿದ ಕೂಲಿಯ ಹಕ್ಕು',
      hi: 'न्यूनतम और तय मजदूरी का अधिकार',
      ta: 'குறைந்தபட்ச மற்றும் பேசிய கூலி உரிமை',
      te: 'కనీస మరియు ఒప్పుకున్న కూలీ హక్కు',
    },
    summary: {
      en: 'Every worker is entitled to at least the state minimum wage for their skill level, or the higher daily wage agreed with the employer.',
      kn: 'ಪ್ರತಿ ಕಾರ್ಮಿಕರಿಗೂ ರಾಜ್ಯ ಸರ್ಕಾರ ನಿಗದಿಪಡಿಸಿದ ಕನಿಷ್ಠ ಕೂಲಿ ಅಥವಾ ಮಾಲೀಕರೊಂದಿಗೆ ಒಪ್ಪಿಕೊಂಡ ಹೆಚ್ಚಿನ ಕೂಲಿ ಪಡೆಯುವ ಹಕ್ಕಿದೆ.',
      hi: 'हर श्रमिक को कम से कम राज्य द्वारा तय न्यूनतम मजदूरी या मालिक से तय की गई अधिक दिहाड़ी पाने का अधिकार है।',
      ta: 'ஒவ்வொரு தொழிலாளிக்கும் மாநில குறைந்தபட்ச ஊதியம் அல்லது முதலாளியுடன் பேசிய அதிக கூலியைப் பெற உரிமை உண்டு.',
      te: 'ప్రతి కార్మికుడికి రాష్ట్ర కనీస వేతనం లేదా యజమానితో ఒప్పుకున్న ఎక్కువ కూలీ పొందే హక్కు ఉంది.',
    },
    keyPoints: {
      en: [
        'Employers cannot pay less than the notified state minimum wage even if a worker agrees under pressure.',
        'Keep a daily written or voice log of your employer name, date, hours, and agreed rate.',
        'Both cash and digital/bank payments must match the full agreed wage.',
      ],
      kn: [
        'ಒತ್ತಡದಲ್ಲಿ ಒಪ್ಪಿಕೊಂಡಿದ್ದರೂ ಸಹ ಸರ್ಕಾರಿ ಕನಿಷ್ಠ ಕೂಲಿಗಿಂತ ಕಡಿಮೆ ನೀಡುವಂತಿಲ್ಲ.',
        'ಪ್ರತಿದಿನದ ಮಾಲೀಕರ ಹೆಸರು, ದಿನಾಂಕ, ಗಂಟೆ ಮತ್ತು ಕೂಲಿ ದರವನ್ನು ದಾಖಲಿಸಿಟ್ಟುಕೊಳ್ಳಿ.',
        'ನಗದು ಅಥವಾ ಬ್ಯಾಂಕ್ ಪಾವತಿ ಪೂರ್ಣ ಒಪ್ಪಿದ ಕೂಲಿಗೆ ಸಮನಾಗಿರಬೇಕು.',
      ],
      hi: [
        'दबाव में सहमति लेने पर भी मालिक सरकारी न्यूनतम मजदूरी से कम पैसा नहीं दे सकता।',
        'रोज़ ठेकेदार का नाम, तारीख, घंटे और तय दिहाड़ी का रिकॉर्ड रखें।',
        'नकद या बैंक भुगतान पूरी तय मजदूरी के बराबर होना चाहिए।',
      ],
      ta: [
        'நெருக்கடியில் ஒப்புக்கொண்டாலும் அரசின் குறைந்தபட்ச கூலிக்குக் குறைவாகக் கொடுக்க முடியாது.',
        'தினமும் முதலாளி பெயர், தேதி, நேரம் மற்றும் பேசிய கூலியைப் பதிவு செய்யுங்கள்.',
        'ரொக்கம் அல்லது வங்கிப் பணம் முழு பேசிய கூலிக்குச் சமமாக இருக்க வேண்டும்.',
      ],
      te: [
        'ఒత్తిడిలో ఒప్పుకున్నా సరే ప్రభుత్వ కనీస కూలీ కంటే తక్కువ ఇవ్వకూడదు.',
        'ప్రతిరోజూ యజమాని పేరు, తేదీ, గంటలు మరియు ఒప్పుకున్న కూలీ వివరాలు రాసిపెట్టుకోండి.',
        'నగదు లేదా బ్యాంక్ చెల్లింపు పూర్తిగా ఒప్పుకున్న కూలీకి సమానంగా ఉండాలి.',
      ],
    },
  },
  {
    id: 'working-hours-overtime',
    lawReference: 'Factories Act / Minimum Wages Rules',
    title: {
      en: '8-Hour Workday & Overtime Pay',
      kn: '8 ಗಂಟೆಗಳ ಕೆಲಸದ ದಿನ ಮತ್ತು ಓವರ್‌ಟೈಮ್ ಕೂಲಿ',
      hi: '8 घंटे का कार्यदिवस और ओवरटाइम भुगतान',
      ta: '8 மணி நேர வேலை மற்றும் ஓவர்டைம் ஊதியம்',
      te: '8 గంటల పని దినం మరియు ఓవర్‌టైమ్ వేతనం',
    },
    summary: {
      en: 'A normal workday is generally 8 hours with a rest break. Extra hours beyond normal working hours entitle you to overtime pay.',
      kn: 'ಸಾಮಾನ್ಯ ಕೆಲಸದ ದಿನವು 8 ಗಂಟೆಗಳಾಗಿರುತ್ತದೆ (ವಿಶ್ರಾಂತಿ ವಿರಾಮದೊಂದಿಗೆ). ಅದಕ್ಕಿಂತ ಹೆಚ್ಚು ಕೆಲಸ ಮಾಡಿದರೆ ಓವರ್‌ಟೈಮ್ ಕೂಲಿ ಸಿಗಬೇಕು.',
      hi: 'सामान्य कार्यदिवस 8 घंटे का होता है (आराम के समय के साथ)। इससे ज्यादा काम करने पर ओवरटाइम मिलना चाहिए।',
      ta: 'சாதாரண வேலை நாள் 8 மணி நேரம் (ஓய்வு இடைவேளையுடன்). அதற்கு மேல் வேலை செய்தால் ஓவர்டைம் கூலி கிடைக்க வேண்டும்.',
      te: 'సాధారణ పని దినం 8 గంటలు (విశ్రాంతి విరామంతో). అంతకంటే ఎక్కువ పని చేస్తే ఓవర్‌టైమ్ వేతనం రావాలి.',
    },
    keyPoints: {
      en: [
        'Under Indian labour laws, overtime is generally calculated at twice (2x) the ordinary hourly wage rate.',
        'You are entitled to a rest interval (typically 30 minutes) during long shifts and 1 rest day per week.',
        'Always record exact hours worked in your diary to prove overtime.',
      ],
      kn: [
        'ಭಾರತೀಯ ಕಾರ್ಮಿಕ ಕಾನೂನುಗಳ ಪ್ರಕಾರ ಓವರ್‌ಟೈಮ್ ಸಾಮಾನ್ಯವಾಗಿ ಗಂಟೆಯ ದರದ ಎರಡು ಪಟ್ಟು (2x) ಇರಬೇಕು.',
        'ಕೆಲಸದ ನಡುವೆ ವಿಶ್ರಾಂತಿ ವಿರಾಮ ಮತ್ತು ವಾರದಲ್ಲಿ ಒಂದು ರಜಾ ದಿನ ಪಡೆಯುವ ಹಕ್ಕಿದೆ.',
        'ಓವರ್‌ಟೈಮ್ ಸಾಬೀತುಪಡಿಸಲು ಪ್ರತಿದಿನದ ನಿಖರ ಗಂಟೆಗಳನ್ನು ದಾಖಲಿಸಿ.',
      ],
      hi: [
        'भारतीय श्रम कानूनों के तहत ओवरटाइम आम तौर पर सामान्य घंटे की दर का दोगुना (2x) होता है।',
        'काम के बीच आराम का समय और सप्ताह में एक दिन विश्राम का अधिकार है।',
        'ओवरटाइम साबित करने के लिए हमेशा सही घंटे अपनी डायरी में लिखें।',
      ],
      ta: [
        'இந்திய தொழிலாளர் சட்டங்களின்படி ஓவர்டைம் பொதுவாக சாதாரண மணி நேரக் கூலியின் இரண்டு மடங்காக (2x) இருக்க வேண்டும்.',
        'வேலைக்கிடையே ஓய்வு நேரமும் வாரத்தில் ஒரு விடுமுறை நாளும் பெற உரிமை உண்டு.',
        'ஓவர்டைமை நிரூபிக்க எப்போதும் சரியான மணி நேரத்தைப் பதிவு செய்யுங்கள்.',
      ],
      te: [
        'భారతీయ కార్మిక చట్టాల ప్రకారం ఓవర్‌టైమ్ సాధారణంగా గంట రేటుకు రెట్టింపు (2x) ఉండాలి.',
        'పని మధ్యలో విశ్రాంతి విరామం మరియు వారానికి ఒక సెలవు రోజు పొందే హక్కు ఉంది.',
        'ఓవర్‌టైమ్ నిరూపించడానికి ఎప్పుడూ ఖచ్చితమైన పని గంటలను నమోదు చేయండి.',
      ],
    },
  },
  {
    id: 'timely-payment',
    lawReference: 'Payment of Wages / Code on Wages',
    title: {
      en: 'Timely Payment & No Illegal Deductions',
      kn: 'ಸಮಯಕ್ಕೆ ಸರಿಯಾಗಿ ಕೂಲಿ ಮತ್ತು ಅನಧಿಕೃತ ಕಡಿತ ನಿಷೇಧ',
      hi: 'समय पर भुगतान और अवैध कटौती से सुरक्षा',
      ta: 'சரியான நேரத்தில் ஊதியம் & சட்டவிரோத பிடித்தம் தடை',
      te: 'సకాలంలో చెల్లింపు & అక్రమ కోతల నుండి రక్షణ',
    },
    summary: {
      en: 'Daily-wage workers should be paid daily, weekly, or on the agreed schedule without arbitrary fines or hidden deductions.',
      kn: 'ದಿನಗೂಲಿ ಕಾರ್ಮಿಕರಿಗೆ ಪ್ರತಿದಿನ, ವಾರಕ್ಕೊಮ್ಮೆ ಅಥವಾ ಒಪ್ಪಿದ ಸಮಯಕ್ಕೆ ಅನಾವಶ್ಯಕ ಕಡಿತವಿಲ್ಲದೆ ಕೂಲಿ ನೀಡಬೇಕು.',
      hi: 'दैनिक वेतन भोगी श्रमिकों को रोज़, साप्ताहिक या तय समय पर बिना किसी गलत कटौती के पूरा पैसा मिलना चाहिए।',
      ta: 'தினக்கூலித் தொழிலாளர்களுக்கு தினசரி, வாராந்திர அல்லது ஒப்பந்த நேரத்தில் தேவையற்ற பிடித்தமின்றி முழு ஊதியம் வழங்கப்பட வேண்டும்.',
      te: 'రోజువారీ కూలీలకు ప్రతిరోజూ, వారానికి లేదా ఒప్పుకున్న సమయానికి అనవసర కోతలు లేకుండా పూర్తి డబ్బు ఇవ్వాలి.',
    },
    keyPoints: {
      en: [
        'Contractors cannot withhold earned wages indefinitely as a way to force you to keep working.',
        'Only genuine advances you actually received can be adjusted against wages.',
        'Track every advance and partial payment separately so final settlement is transparent.',
      ],
      kn: [
        'ನೀವು ಕೆಲಸ ಮುಂದುವರಿಸುವಂತೆ ಒತ್ತಾಯಿಸಲು ಗುತ್ತಿಗೆದಾರರು ಕೂಲಿಯನ್ನು ತಡೆಹಿಡಿಯುವಂತಿಲ್ಲ.',
        'ನೀವು ನಿಜವಾಗಿ ಪಡೆದ ಮುಂಗಡ ಹಣವನ್ನು ಮಾತ್ರ ಕೂಲಿಯಲ್ಲಿ ಕಳೆಯಬಹುದು.',
        'ಪ್ರತಿ ಮುಂಗಡ ಮತ್ತು ಭಾಗಶಃ ಪಾವತಿಯನ್ನು ಪ್ರತ್ಯೇಕವಾಗಿ ದಾಖಲಿಸಿ.',
      ],
      hi: [
        'ठेकेदार काम जारी रखने का दबाव बनाने के लिए आपकी कमाई हुई मजदूरी रोक नहीं सकते।',
        'केवल वही एडवांस काटा जा सकता है जो आपने वास्तव में लिया है।',
        'हर एडवांस और आंशिक भुगतान को अलग लिखें ताकि हिसाब साफ रहे।',
      ],
      ta: [
        'வேலையைத் தொடரச் சொல்லி கட்டாயப்படுத்த உங்கள் சம்பாதித்த கூலியை ஒப்பந்ததாரர் நிறுத்தி வைக்க முடியாது.',
        'நீங்கள் உண்மையில் பெற்ற முன்பணத்தை மட்டுமே கூலியில் கழிக்க முடியும்.',
        'ஒவ்வொரு முன்பணத்தையும் பகுதிப் பணத்தையும் தனித்தனியாகப் பதிவு செய்யுங்கள்.',
      ],
      te: [
        'పని కొనసాగించాలని ఒత్తిడి చేయడానికి కాంట్రాక్టర్లు మీ కష్టార్జిత కూలీని ఆపివేయకూడదు.',
        'మీరు నిజంగా తీసుకున్న అడ్వాన్స్ మాత్రమే కూలీలో మినహాయించవచ్చు.',
        'ప్రతి అడ్వాన్స్ మరియు పాక్షిక చెల్లింపును విడివిడిగా నమోదు చేయండి.',
      ],
    },
  },
  {
    id: 'equal-pay-safety',
    lawReference: 'Equal Remuneration & Occupational Safety',
    title: {
      en: 'Equal Pay & Safe Workplace',
      kn: 'ಸಮಾನ ಕೂಲಿ ಮತ್ತು ಸುರಕ್ಷಿತ ಕೆಲಸದ ಸ್ಥಳ',
      hi: 'समान वेतन और सुरक्षित कार्यस्थल',
      ta: 'சம ஊதியம் மற்றும் பாதுகாப்பான பணியிடம்',
      te: 'సమాన వేతనం మరియు సురక్షిత పని ప్రదేశం',
    },
    summary: {
      en: 'Men and women doing the same or similar work must receive equal pay. Employers must provide basic safety gear and drinking water.',
      kn: 'ಒಂದೇ ರೀತಿಯ ಕೆಲಸ ಮಾಡುವ ಪುರುಷರು ಮತ್ತು ಮಹಿಳೆಯರಿಗೆ ಸಮಾನ ಕೂಲಿ ಸಿಗಬೇಕು. ಕುಡಿಯುವ ನೀರು ಮತ್ತು ಸುರಕ್ಷತಾ ಸಾಧನಗಳನ್ನು ಒದಗಿಸಬೇಕು.',
      hi: 'एक जैसा काम करने वाले पुरुष और महिला श्रमिकों को बराबर मजदूरी मिलनी चाहिए। कार्यस्थल पर सुरक्षा उपकरण और पीने का पानी जरूरी है।',
      ta: 'ஒரே மாதிரியான வேலை செய்யும் ஆண்களுக்கும் பெண்களுக்கும் சம ஊதியம் வழங்கப்பட வேண்டும். குடிநீர் மற்றும் பாதுகாப்பு சாதனங்கள் வழங்கப்பட வேண்டும்.',
      te: 'ఒకే రకమైన పని చేసే పురుషులు, మహిళలకు సమాన కూలీ ఇవ్వాలి. తాగునీరు మరియు భద్రతా పరికరాలు కల్పించాలి.',
    },
    keyPoints: {
      en: [
        'Pay discrimination based on gender for equal work is prohibited by law.',
        'Construction and heavy-work sites must provide helmets, gloves, harnesses, first aid, and clean drinking water.',
        'If injured on duty, workers may be eligible for medical aid and compensation under the Employees’ Compensation Act.',
      ],
      kn: [
        'ಲಿಂಗದ ಆಧಾರದಲ್ಲಿ ಕೂಲಿ ತಾರತಮ್ಯ ಮಾಡುವುದು ಕಾನೂನುಬಾಹಿರ.',
        'ನಿರ್ಮಾಣ ಸ್ಥಳಗಳಲ್ಲಿ ಹೆಲ್ಮೆಟ್, ಕೈಗವಸು, ಪ್ರಥಮ ಚಿಕಿತ್ಸೆ ಮತ್ತು ಶುದ್ಧ ಕುಡಿಯುವ ನೀರು ಇರಬೇಕು.',
        'ಕೆಲಸದ ಸಮಯದಲ್ಲಿ ಗಾಯವಾದರೆ ಚಿಕಿತ್ಸೆ ಮತ್ತು ಪರಿಹಾರ ಪಡೆಯುವ ಹಕ್ಕು ಇರುತ್ತದೆ.',
      ],
      hi: [
        'एक ही काम के लिए महिला और पुरुष में मजदूरी का भेदभाव कानूनन गलत है।',
        'निर्माण स्थलों पर हेलमेट, दस्ताने, प्राथमिक चिकित्सा और साफ पीने का पानी मिलना चाहिए।',
        'काम के दौरान चोट लगने पर इलाज और मुआवजे का प्रावधान होता है।',
      ],
      ta: [
        'ஒரே வேலைக்கு பாலின அடிப்படையில் கூலி பாகுபாடு காட்டுவது சட்டப்படி தவறு.',
        'கட்டுமான இடங்களில் ஹெல்மெட், கையுறை, முதலுதவி மற்றும் சுத்தமான குடிநீர் இருக்க வேண்டும்.',
        'பணியின்போது காயம் ஏற்பட்டால் மருத்துவ உதவி மற்றும் இழப்பீடு பெறத் தகுதி உண்டு.',
      ],
      te: [
        'ఒకే పనికి లింగ వివక్షతో తక్కువ కూలీ ఇవ్వడం చట్టవిరుద్ధం.',
        'నిర్మాణ స్థలాల్లో హెల్మెట్, గ్లౌజులు, ఫస్ట్ ఎయిడ్ మరియు స్వచ్ఛమైన తాగునీరు ఉండాలి.',
        'పని సమయంలో గాయపడితే వైద్య సహాయం మరియు నష్టపరిహారం పొందే అవకాశం ఉంటుంది.',
      ],
    },
  },
  {
    id: 'eshram-welfare',
    lawReference: 'e-Shram & State BOCW Welfare Boards',
    title: {
      en: 'e-Shram Card, Welfare Benefits & Dispute Help',
      kn: 'ಇ-ಶ್ರಮ್ ಕಾರ್ಡ್, ಕಲ್ಯಾಣ ಸೌಲಭ್ಯಗಳು ಮತ್ತು ದೂರು ಸಹಾಯ',
      hi: 'ई-श्रम कार्ड, कल्याण योजनाएं और शिकायत सहायता',
      ta: 'இ-ஷ்ரம் அட்டை, நலத்திட்டங்கள் & புகார் உதவி',
      te: 'ఇ-శ్రమ్ కార్డ్, సంక్షేమ పథకాలు & ఫిర్యాదు సహాయం',
    },
    summary: {
      en: 'Informal and construction workers can register on e-Shram and State Labour Welfare Boards, and seek free help if wages are withheld.',
      kn: 'ಅಸಂಘಟಿತ ಮತ್ತು ಕಟ್ಟಡ ಕಾರ್ಮಿಕರು ಇ-ಶ್ರಮ್ ಮತ್ತು ರಾಜ್ಯ ಕಾರ್ಮಿಕ ಮಂಡಳಿಯಲ್ಲಿ ನೋಂದಾಯಿಸಿಕೊಳ್ಳಬಹುದು. ಕೂಲಿ ನಿರಾಕರಿಸಿದರೆ ಉಚಿತ ಸಹಾಯ ಪಡೆಯಬಹುದು.',
      hi: 'असंगठित और निर्माण श्रमिक ई-श्रम व राज्य कल्याण बोर्ड में पंजीकरण करा सकते हैं और मजदूरी रोके जाने पर मुफ्त मदद ले सकते हैं।',
      ta: 'அமைப்புசாரா மற்றும் கட்டுமானத் தொழிலாளர்கள் இ-ஷ்ரம் மற்றும் மாநில நல வாரியத்தில் பதிவு செய்து கொள்ளலாம்; கூலி மறுக்கப்பட்டால் இலவச உதவி பெறலாம்.',
      te: 'అసంఘటిత మరియు నిర్మాణ కార్మికులు ఇ-శ్రమ్ మరియు రాష్ట్ర సంక్షేమ బోర్డులో నమోదు చేసుకోవచ్చు; కూలీ ఆపితే ఉచిత సహాయం పొందవచ్చు.',
    },
    keyPoints: {
      en: [
        'Register free on the government e-Shram portal using Aadhaar and bank account details.',
        'For unpaid wages, keep your ShramSaathi work history/CSV export and approach the local Labour Commissioner.',
        'Call 15100 (NALSA) for free legal aid or 14434 for e-Shram / worker helpline support.',
      ],
      kn: [
        'ಆಧಾರ್ ಮತ್ತು ಬ್ಯಾಂಕ್ ಖಾತೆ ವಿವರಗಳೊಂದಿಗೆ ಸರ್ಕಾರಿ ಇ-ಶ್ರಮ್ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಉಚಿತವಾಗಿ ನೋಂದಾಯಿಸಿ.',
        'ಬಾಕಿ ಕೂಲಿಗಾಗಿ ನಿಮ್ಮ ಶ್ರಮಸಾಥಿ ದಾಖಲೆಗಳೊಂದಿಗೆ ಸ್ಥಳೀಯ ಕಾರ್ಮಿಕ ಆಯುಕ್ತರನ್ನು ಸಂಪರ್ಕಿಸಿ.',
        'ಉಚಿತ ಕಾನೂನು ಸಹಾಯಕ್ಕೆ 15100 (NALSA) ಅಥವಾ ಇ-ಶ್ರಮ್ ಸಹಾಯವಾಣಿ 14434 ಗೆ ಕರೆ ಮಾಡಿ.',
      ],
      hi: [
        'आधार और बैंक खाते की मदद से सरकारी ई-श्रम पोर्टल पर मुफ्त पंजीकरण करें।',
        'बकाया मजदूरी के लिए अपने श्रमसाथी रिकॉर्ड के साथ स्थानीय श्रम आयुक्त से संपर्क करें।',
        'मुफ्त कानूनी मदद के लिए 15100 (NALSA) या श्रमिक हेल्पलाइन 14434 पर कॉल करें।',
      ],
      ta: [
        'ஆதார் மற்றும் வங்கி விவரங்களுடன் அரசு இ-ஷ்ரம் இணையதளத்தில் இலவசமாகப் பதிவு செய்யுங்கள்.',
        'நிலுவை கூலிக்கு உங்கள் ஷ்ரம்சாத்தி பதிவுகளுடன் உள்ளூர் தொழிலாளர் ஆணையரை அணுகுங்கள்.',
        'இலவச சட்ட உதவிக்கு 15100 (NALSA) அல்லது தொழிலாளர் உதவி எண் 14434 ஐ அழைக்கவும்.',
      ],
      te: [
        'ఆధార్ మరియు బ్యాంక్ ఖాతా వివరాలతో ప్రభుత్వ ఇ-శ్రమ్ పోర్టల్‌లో ఉచితంగా నమోదు చేసుకోండి.',
        'బాకీ కూలీ కోసం మీ శ్రమసాథి రికార్డులతో స్థానిక లేబర్ కమిషనర్‌ను సంప్రదించండి.',
        'ఉచిత న్యాయ సహాయం కోసం 15100 (NALSA) లేదా హెల్ప్‌లైన్ 14434 కు కాల్ చేయండి.',
      ],
    },
  },
];

export const WORKER_HELPLINES = [
  { name: 'NALSA Free Legal Aid', number: '15100', note: 'Free legal advice & mediation' },
  { name: 'e-Shram / Worker Support', number: '14434', note: 'National unorganised worker helpline' },
  { name: 'Women Helpline', number: '181', note: 'Workplace harassment & safety' },
];

export interface OfficialResource {
  id: string;
  url: string;
  authority: string;
  title: Record<LanguageCode, string>;
  description: Record<LanguageCode, string>;
  steps: Record<LanguageCode, string[]>;
}

export const OFFICIAL_LABOUR_RESOURCES: OfficialResource[] = [
  {
    id: 'samadhan',
    url: 'https://samadhan.labour.gov.in/',
    authority: 'Ministry of Labour & Employment, Govt. of India',
    title: {
      en: 'SAMADHAN Portal (Wage & Dispute Complaints)',
      kn: 'ಸಮಾಧಾನ್ ಪೋರ್ಟಲ್ (ಕೂಲಿ ಮತ್ತು ವಿವಾದ ದೂರು)',
      hi: 'समाधान पोर्टल (मजदूरी व विवाद शिकायत)',
      ta: 'சமாதான் போர்ட்டல் (கூலி & புகார் தளம்)',
      te: 'సమాధాన్ పోర్టల్ (కూలీ & వివాద ఫిర్యాదులు)',
    },
    description: {
      en: 'Official central government portal to file industrial disputes, unpaid wage claims, and track conciliation with the Labour Commissioner.',
      kn: 'ಬಾಕಿ ಕೂಲಿ ಮತ್ತು ಕೆಲಸದ ವಿವಾದಗಳ ಬಗ್ಗೆ ಕಾರ್ಮಿಕ ಆಯುಕ್ತರಿಗೆ ಆನ್‌ಲೈನ್ ಮೂಲಕ ದೂರು ಸಲ್ಲಿಸುವ ಅಧಿಕೃತ ಸರ್ಕಾರಿ ಪೋರ್ಟಲ್.',
      hi: 'बकाया मजदूरी और काम के विवादों की शिकायत श्रम आयुक्त के पास ऑनलाइन दर्ज करने का आधिकारिक सरकारी पोर्टल।',
      ta: 'நிலுவை கூலி மற்றும் தொழிலாளர் பிரச்சனைகளுக்கு தொழிலாளர் ஆணையரிடம் புகார் அளிக்க அதிகாரப்பூர்வ அரசு தளம்.',
      te: 'బాకీ ఉన్న కూలీ మరియు పని వివాదాలపై లేబర్ కమిషనర్ వద్ద ఆన్‌లైన్‌లో ఫిర్యాదు చేయడానికి అధికారిక ప్రభుత్వ పోర్టల్.',
    },
    steps: {
      en: [
        'Keep your ShramSaathi PDF wage receipts and CSV work log ready.',
        'Visit samadhan.labour.gov.in and register with your mobile number.',
        'Submit employer name, work site, and unpaid amount details.',
      ],
      kn: [
        'ನಿಮ್ಮ ಶ್ರಮಸಾಥಿ PDF ಕೂಲಿ ರಸೀದಿ ಮತ್ತು ಕೆಲಸದ ದಾಖಲೆಗಳನ್ನು ಸಿದ್ಧವಾಗಿಡಿ.',
        'samadhan.labour.gov.in ಗೆ ಭೇಟಿ ನೀಡಿ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯೊಂದಿಗೆ ನೋಂದಾಯಿಸಿ.',
        'ಮಾಲೀಕರ ಹೆಸರು, ಸ್ಥಳ ಮತ್ತು ಬಾಕಿ ಮೊತ್ತದ ವಿವರಗಳನ್ನು ಸಲ್ಲಿಸಿ.',
      ],
      hi: [
        'अपनी श्रमसाथी PDF मजदूरी रसीद और काम का रिकॉर्ड तैयार रखें।',
        'samadhan.labour.gov.in पर जाकर मोबाइल नंबर से पंजीकरण करें।',
        'मालिक का नाम, कार्यस्थल और बकाया राशि का विवरण दर्ज करें।',
      ],
      ta: [
        'உங்கள் ஷ்ரம்சாத்தி PDF கூலி ரசீது மற்றும் வேலைப் பதிவுகளைத் தயாராக வைக்கவும்.',
        'samadhan.labour.gov.in தளத்தில் உங்கள் மொபைல் எண்ணுடன் பதிவு செய்யுங்கள்.',
        'முதலாளி பெயர், வேலை இடம் மற்றும் நிலுவை தொகை விவரங்களைச் சமர்ப்பிக்கவும்.',
      ],
      te: [
        'మీ శ్రమసాథి PDF కూలీ రసీదు మరియు పని రికార్డులను సిద్ధంగా ఉంచండి.',
        'samadhan.labour.gov.in లో మీ మొబైల్ నంబర్‌తో నమోదు చేసుకోండి.',
        'యజమాని పేరు, పని ప్రదేశం మరియు బాకీ మొత్తం వివరాలను సమర్పించండి.',
      ],
    },
  },
  {
    id: 'eshram',
    url: 'https://eshram.gov.in/',
    authority: 'Ministry of Labour & Employment · Helpline 14434',
    title: {
      en: 'e-Shram Portal (Unorganised Worker Registration)',
      kn: 'ಇ-ಶ್ರಮ್ ಪೋರ್ಟಲ್ (ಅಸಂಘಟಿತ ಕಾರ್ಮಿಕರ ನೋಂದಣಿ)',
      hi: 'ई-श्रम पोर्टल (असंगठित श्रमिक पंजीकरण)',
      ta: 'இ-ஷ்ரம் போர்ட்டல் (அமைப்புசாரா தொழிலாளர் பதிவு)',
      te: 'ఇ-శ్రమ్ పోర్టల్ (అసంఘటిత కార్మిక నమోదు)',
    },
    description: {
      en: 'Register free for a Universal Account Number (UAN) card to access social security schemes, accidental insurance cover, and welfare benefits.',
      kn: 'ಸಾಮಾಜಿಕ ಭದ್ರತೆ, ಅಪಘಾತ ವಿಮೆ ಮತ್ತು ಕಲ್ಯಾಣ ಯೋಜನೆಗಳನ್ನು ಪಡೆಯಲು ಉಚಿತವಾಗಿ UAN ಕಾರ್ಡ್ ನೋಂದಾಯಿಸಿ.',
      hi: 'सामाजिक सुरक्षा योजनाओं, दुर्घटना बीमा और कल्याणकारी लाभों के लिए मुफ्त UAN कार्ड बनवाएं।',
      ta: 'சமூகப் பாதுகாப்பு திட்டங்கள், விபத்து காப்பீடு மற்றும் நலத்திட்டங்களைப் பெற இலவசமாக UAN அட்டை பதிவு செய்யலாம்.',
      te: 'సామాజిక భద్రతా పథకాలు, ప్రమాద బీమా మరియు సంక్షేమ ప్రయోజనాల కోసం ఉచితంగా UAN కార్డ్ పొందండి.',
    },
    steps: {
      en: [
        'Keep Aadhaar, Aadhaar-linked mobile number, and bank account details.',
        'Register free at eshram.gov.in or through your nearest Common Service Centre (CSC).',
      ],
      kn: [
        'ಆಧಾರ್, ಆಧಾರ್‌ಗೆ ಲಿಂಕ್ ಆದ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಮತ್ತು ಬ್ಯಾಂಕ್ ಖಾತೆ ವಿವರಗಳನ್ನು ಇಟ್ಟುಕೊಳ್ಳಿ.',
        'eshram.gov.in ಅಥವಾ ಹತ್ತಿರದ ಗ್ರಾಮ ಒನ್ / CSC ಕೇಂದ್ರದಲ್ಲಿ ಉಚಿತವಾಗಿ ನೋಂದಾಯಿಸಿ.',
      ],
      hi: [
        'आधार, आधार से जुड़ा मोबाइल नंबर और बैंक खाता पासबुक साथ रखें।',
        'eshram.gov.in पर या नजदीकी जन सेवा केंद्र (CSC) पर मुफ्त पंजीकरण कराएं।',
      ],
      ta: [
        'ஆதார், ஆதாருடன் இணைந்த மொபைல் எண் மற்றும் வங்கி கணக்கு விவரங்களை வைத்திருங்கள்.',
        'eshram.gov.in அல்லது அருகிலுள்ள இ-சேவை / CSC மையத்தில் இலவசமாகப் பதிவு செய்யுங்கள்.',
      ],
      te: [
        'ఆధార్, ఆధార్‌కు లింక్ అయిన మొబైల్ నంబర్ మరియు బ్యాంక్ ఖాతా వివరాలు సిద్ధంగా ఉంచండి.',
        'eshram.gov.in లేదా సమీప మీసేవా / CSC కేంద్రంలో ఉచితంగా నమోదు చేసుకోండి.',
      ],
    },
  },
  {
    id: 'cpgrams',
    url: 'https://pgportal.gov.in/',
    authority: 'Department of Administrative Reforms & Public Grievances',
    title: {
      en: 'CPGRAMS (Official Public Grievance Redressal)',
      kn: 'CPGRAMS (ಅಧಿಕೃತ ಸಾರ್ವಜನಿಕ ದೂರು ಪರಿಹಾರ ಪೋರ್ಟಲ್)',
      hi: 'CPGRAMS (आधिकारिक जन शिकायत निवारण पोर्टल)',
      ta: 'CPGRAMS (அதிகாரப்பூர்வ பொது மக்கள் புகார் தளம்)',
      te: 'CPGRAMS (అధికారిక ప్రజా ఫిర్యాదుల పరిష్కార పోర్టల్)',
    },
    description: {
      en: 'File formal grievances regarding central or state labour departments, delayed welfare benefits, or unresolved workplace complaints.',
      kn: 'ಕಾರ್ಮಿಕ ಇಲಾಖೆ ಸೇವೆಗಳು, ಕಲ್ಯಾಣ ಸೌಲಭ್ಯ ವಿಳಂಬ ಅಥವಾ ಬಗೆಹರಿಯದ ದೂರುಗಳಿಗೆ ಅಧಿಕೃತ ದೂರು ದಾಖಲಿಸಿ.',
      hi: 'श्रम विभाग की सेवाओं, कल्याणकारी लाभ में देरी या अनसुलझी शिकायतों के लिए आधिकारिक शिकायत दर्ज करें।',
      ta: 'தொழிலாளர் நலத்துறை சேவைகள், நலத்திட்ட தாமதம் அல்லது தீர்க்கப்படாத புகார்களுக்கு அதிகாரப்பூர்வ புகார் அளிக்கலாம்.',
      te: 'కార్మిక శాఖ సేవలు, సంక్షేమ ప్రయోజనాల ఆలస్యం లేదా పరిష్కారం కాని ఫిర్యాదులపై అధికారిక ఫిర్యాదు నమోదు చేయండి.',
    },
    steps: {
      en: [
        'Open pgportal.gov.in and select "Ministry of Labour and Employment" or your State Labour Department.',
        'Attach your saved wage receipts or date/employer summary for faster verification.',
      ],
      kn: [
        'pgportal.gov.in ತೆರೆದು ಕಾರ್ಮಿಕ ಇಲಾಖೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
        'ವೇಗವಾದ ಪರಿಶೀಲನೆಗಾಗಿ ನಿಮ್ಮ ಕೂಲಿ ರಸೀದಿ ಮತ್ತು ವಿವರಗಳನ್ನು ಲಗತ್ತಿಸಿ.',
      ],
      hi: [
        'pgportal.gov.in खोलें और श्रम एवं रोजगार मंत्रालय या अपना राज्य चुनें।',
        'तेज़ जांच के लिए अपनी मजदूरी रसीद और विवरण संलग्न करें।',
      ],
      ta: [
        'pgportal.gov.in திறந்து தொழிலாளர் மற்றும் வேலைவாய்ப்புத் துறையைத் தேர்ந்தெடுக்கவும்.',
        'விரைவான சரிபார்ப்புக்கு உங்கள் கூலி ரசீதுகளை இணைக்கவும்.',
      ],
      te: [
        'pgportal.gov.in తెరిచి కార్మిక శాఖ లేదా మీ రాష్ట్ర విభాగాన్ని ఎంచుకోండి.',
        'త్వరిత విచారణ కోసం మీ కూలీ రసీదులు మరియు వివరాలను జతచేయండి.',
      ],
    },
  },
  {
    id: 'nalsa',
    url: 'https://nalsa.gov.in/',
    authority: 'National Legal Services Authority · Helpline 15100',
    title: {
      en: 'NALSA & Lok Adalat (Free Legal Aid for Workers)',
      kn: 'NALSA ಮತ್ತು ಲೋಕ ಅದಾಲತ್ (ಉಚಿತ ಕಾನೂನು ನೆರವು)',
      hi: 'NALSA और लोक अदालत (श्रमिकों के लिए मुफ्त कानूनी मदद)',
      ta: 'NALSA & லோக் அதாலத் (தொழிலாளர்களுக்கு இலவச சட்ட உதவி)',
      te: 'NALSA & లోక్ అదాలత్ (కార్మికులకు ఉచిత న్యాయ సహాయం)',
    },
    description: {
      en: 'Daily-wage and unorganised workers are eligible for free legal consultation, lawyer representation, and Lok Adalat wage dispute mediation.',
      kn: 'ದಿನಗೂಲಿ ಕಾರ್ಮಿಕರಿಗೆ ಉಚಿತ ಕಾನೂನು ಸಲಹೆ, ವಕೀಲರ ನೆರವು ಮತ್ತು ಲೋಕ ಅದಾಲತ್ ಮೂಲಕ ಕೂಲಿ ವಿವಾದ ಪರಿಹಾರ ಸಿಗುತ್ತದೆ.',
      hi: 'दिहाड़ी मजदूरों को मुफ्त कानूनी सलाह, वकील की सहायता और लोक अदालत द्वारा विवाद सुलझाने की सुविधा मिलती है।',
      ta: 'தினக்கூலித் தொழிலாளர்களுக்கு இலவச சட்ட ஆலோசனை, வழக்கறிஞர் உதவி மற்றும் லோக் அதாலத் தீர்வு கிடைக்கும்.',
      te: 'రోజువారీ కూలీలకు ఉచిత న్యాయ సలహా, న్యాయవాది సహాయం మరియు లోక్ అదాలత్ ద్వారా వివాద పరిష్కారం లభిస్తుంది.',
    },
    steps: {
      en: [
        'Call 15100 (toll-free across India) or visit your District Legal Services Authority (DLSA) office.',
        'Show your wage receipts, bank/UPI history, and employer details for mediation support.',
      ],
      kn: [
        '15100 ಗೆ ಉಚಿತವಾಗಿ ಕರೆ ಮಾಡಿ ಅಥವಾ ಜಿಲ್ಲಾ ಕಾನೂನು ಸೇವಾ ಪ್ರಾಧಿಕಾರ (DLSA) ಕಚೇರಿಗೆ ಭೇಟಿ ನೀಡಿ.',
        'ಪರಿಹಾರಕ್ಕಾಗಿ ನಿಮ್ಮ ಕೂಲಿ ರಸೀದಿ ಮತ್ತು ಮಾಲೀಕರ ವಿವರಗಳನ್ನು ತೋರಿಸಿ.',
      ],
      hi: [
        '15100 पर मुफ्त कॉल करें या अपने जिला विधिक सेवा प्राधिकरण (DLSA) कार्यालय जाएं।',
        'मध्यस्थता के लिए अपनी मजदूरी रसीद और मालिक का विवरण दिखाएं।',
      ],
      ta: [
        '15100 என்ற இலவச எண்ணை அழைக்கவும் அல்லது மாவட்ட சட்டப் பணிகள் ஆணைக்குழு (DLSA) அலுவலகம் செல்லவும்.',
        'தீர்வுக்காக உங்கள் கூலி ரசீதுகள் மற்றும் முதலாளி விவரங்களைக் காட்டவும்.',
      ],
      te: [
        '15100 కు ఉచితంగా కాల్ చేయండి లేదా జిల్లా న్యాయ సేవా అధికార సంస్థ (DLSA) కార్యాలయాన్ని సంప్రదించండి.',
        'పరిష్కారం కోసం మీ కూలీ రసీదులు మరియు యజమాని వివరాలు చూపించండి.',
      ],
    },
  },
];

export function createDemoRecords(): { workRecords: WorkRecord[]; payments: PaymentRecord[] } {
  const today = new Date();
  const fmt = (offsetDays: number) => {
    const d = new Date(today);
    d.setDate(d.getDate() - offsetDays);
    return d.toISOString().slice(0, 10);
  };
  const nowIso = new Date().toISOString();

  const workRecords: WorkRecord[] = [
    {
      id: 'demo-work-1',
      employerName: 'Ramesh Contractor',
      workType: 'Masonry & Plastering',
      date: fmt(0),
      hoursWorked: 8,
      agreedDailyWage: 800,
      expectedWage: 800,
      notes: 'Demo sample record — Indiranagar site',
      isDemo: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'demo-work-2',
      employerName: 'Ramesh Contractor',
      workType: 'Masonry & Plastering',
      date: fmt(1),
      hoursWorked: 10,
      agreedDailyWage: 800,
      expectedWage: 1000,
      notes: 'Demo sample record — 2 extra hours worked',
      isDemo: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'demo-work-3',
      employerName: 'Lakshmi Builders',
      workType: 'Material Loading',
      date: fmt(2),
      hoursWorked: 8,
      agreedDailyWage: 700,
      expectedWage: 700,
      notes: 'Demo sample record — Cement unloading',
      isDemo: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];

  const payments: PaymentRecord[] = [
    {
      id: 'demo-pay-1',
      employerName: 'Ramesh Contractor',
      date: fmt(1),
      amount: 500,
      type: 'advance',
      notes: 'Demo sample — Cash advance',
      isDemo: true,
      createdAt: nowIso,
    },
    {
      id: 'demo-pay-2',
      employerName: 'Lakshmi Builders',
      date: fmt(2),
      amount: 700,
      type: 'full',
      notes: 'Demo sample — UPI settled',
      isDemo: true,
      createdAt: nowIso,
    },
  ];

  return { workRecords, payments };
}
