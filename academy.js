// js/academy.js
// SPACE ACADEMY for general users: 5 levels of space knowledge, each one unlocks the next,
// two mini games inspired by real astronaut tasks, and a final reward:
// a certificate, a (simulated) talk with an astronaut, and real NASA pages to take the next step.
// Everything here is bilingual: A('English', 'عربي') picks the language of the interface.
// Honesty: Suha cannot enrol anyone in a NASA test, and the astronaut chat is simulated.

function A(en, ar) { return lang() === 'ar' ? ar : en; }
function AT(o) { return lang() === 'ar' ? o.ar : o.en; }

// ---------- 1. Levels and questions (facts checked against NASA material) ----------
const ACADEMY_LEVELS = [
  { id: 1, icon: '🛰️', color: '#6FE7F2', rank: { en: 'Space Cadet', ar: 'طالب فضاء' }, title: { en: 'Our home in orbit', ar: 'بيتنا في المدار' },
    intro: { en: 'Meet the International Space Station and the first steps of humans in space.', ar: 'تعرّف على محطة الفضاء الدولية وأولى خطوات الإنسان في الفضاء.' },
    questions: [
      { q: { en: 'How long does the International Space Station take to go around Earth once?', ar: 'كم تحتاج محطة الفضاء الدولية لتدور حول الأرض مرة واحدة؟' },
        o: [{ en: 'About 90 minutes', ar: 'حوالي 90 دقيقة' }, { en: '24 hours', ar: '24 ساعة' }, { en: 'One week', ar: 'أسبوع' }, { en: '12 hours', ar: '12 ساعة' }], a: 0,
        f: { en: 'That is why the crew sees about 16 sunrises and 16 sunsets every day!', ar: 'لهذا يرى الطاقم حوالي 16 شروقاً و16 غروباً كل يوم!' } },
      { q: { en: 'About how high above Earth does the station fly?', ar: 'على أي ارتفاع تقريباً تطير المحطة فوق الأرض؟' },
        o: [{ en: '40 km', ar: '40 كم' }, { en: 'About 400 km', ar: 'حوالي 400 كم' }, { en: '4,000 km', ar: '4,000 كم' }, { en: '40,000 km', ar: '40,000 كم' }], a: 1,
        f: { en: 'About 400 km up, moving at roughly 28,000 km per hour.', ar: 'حوالي 400 كم للأعلى، وتتحرك بسرعة تقارب 28,000 كم في الساعة.' } },
      { q: { en: 'Who was the first human to travel to space?', ar: 'من أول إنسان سافر إلى الفضاء؟' },
        o: [{ en: 'Neil Armstrong', ar: 'نيل أرمسترونغ' }, { en: 'Valentina Tereshkova', ar: 'فالنتينا تيريشكوفا' }, { en: 'Yuri Gagarin', ar: 'يوري غاغارين' }, { en: 'Buzz Aldrin', ar: 'باز ألدرين' }], a: 2,
        f: { en: 'Yuri Gagarin flew in 1961. Valentina Tereshkova became the first woman in space in 1963.', ar: 'طار يوري غاغارين عام 1961، وأصبحت فالنتينا تيريشكوفا أول امرأة في الفضاء عام 1963.' } },
      { q: { en: 'In which year did humans first walk on the Moon?', ar: 'في أي عام مشى الإنسان على القمر لأول مرة؟' },
        o: [{ en: '1959', ar: '1959' }, { en: '1969', ar: '1969' }, { en: '1979', ar: '1979' }, { en: '1989', ar: '1989' }], a: 1,
        f: { en: 'In July 1969, two astronauts walked on the Moon for the first time.', ar: 'في يوليو 1969 مشى رائدا فضاء على القمر لأول مرة.' } },
      { q: { en: 'Why do astronauts float inside the space station?', ar: 'لماذا يطفو رواد الفضاء داخل المحطة؟' },
        o: [{ en: 'There is no gravity in space', ar: 'لا توجد جاذبية في الفضاء' }, { en: 'They and the station are falling around Earth together', ar: 'لأنهم والمحطة يسقطون حول الأرض معاً' }, { en: 'The station uses magnets', ar: 'المحطة تستخدم مغناطيس' }, { en: 'Their suits are very light', ar: 'بدلاتهم خفيفة جداً' }], a: 1,
        f: { en: 'Gravity at the station is still about 90% of Earth’s. Everything floats because it is all in free fall together.', ar: 'الجاذبية عند المحطة ما زالت حوالي 90% من جاذبية الأرض. كل شيء يطفو لأن الجميع في سقوط حر معاً.' } }
    ] },
  { id: 2, icon: '🧑‍🚀', color: '#B69CFF', rank: { en: 'Flight Trainee', ar: 'متدرب طيران' }, title: { en: 'The body in microgravity', ar: 'الجسم في انعدام الوزن' },
    intro: { en: 'What happens to bones, muscles, blood and balance when you float for months?', ar: 'ماذا يحدث للعظام والعضلات والدم والتوازن عندما تطفو لشهور؟' },
    questions: [
      { q: { en: 'Without gravity pulling them down, body fluids move…', ar: 'بدون الجاذبية التي تشدّها للأسفل، تتحرك سوائل الجسم…' },
        o: [{ en: 'Toward the feet', ar: 'نحو القدمين' }, { en: 'Toward the head', ar: 'نحو الرأس' }, { en: 'Out of the body', ar: 'إلى خارج الجسم' }, { en: 'Nowhere', ar: 'لا تتحرك' }], a: 1,
        f: { en: 'Astronauts often get a puffy face and thinner legs. Some call it “puffy face, bird legs”.', ar: 'غالباً ما ينتفخ وجه رواد الفضاء وتنحف أرجلهم، ويسمونها «وجه منتفخ وأرجل عصفور».' } },
      { q: { en: 'Why do astronauts on the station exercise about 2 hours every day?', ar: 'لماذا يتمرّن رواد الفضاء على المحطة حوالي ساعتين يومياً؟' },
        o: [{ en: 'To stay warm', ar: 'ليبقوا دافئين' }, { en: 'To make electricity', ar: 'لتوليد الكهرباء' }, { en: 'To protect their bones and muscles', ar: 'لحماية عظامهم وعضلاتهم' }, { en: 'Only for fun', ar: 'للمتعة فقط' }], a: 2,
        f: { en: 'Without exercise, weight-bearing bones can lose about 1% to 1.5% of their mass every month in space.', ar: 'بدون رياضة، قد تفقد العظام الحاملة للوزن حوالي 1% إلى 1.5% من كتلتها كل شهر في الفضاء.' } },
      { q: { en: 'What happens to an astronaut’s height in space?', ar: 'ماذا يحدث لطول رائد الفضاء في الفضاء؟' },
        o: [{ en: 'They get a little taller', ar: 'يزداد طوله قليلاً' }, { en: 'They get shorter', ar: 'يقصر' }, { en: 'Nothing changes', ar: 'لا يتغير شيء' }, { en: 'They shrink by half', ar: 'يقصر للنصف' }], a: 0,
        f: { en: 'The spine stretches out, so astronauts can grow up to about 3% taller. It goes back on Earth.', ar: 'يتمدد العمود الفقري فيطول رائد الفضاء حتى 3% تقريباً، ويعود لطبيعته على الأرض.' } },
      { q: { en: 'Which part of the body helps us balance, and gets confused in space?', ar: 'أي جزء من الجسم يساعدنا على التوازن ويرتبك في الفضاء؟' },
        o: [{ en: 'The nose', ar: 'الأنف' }, { en: 'The heart', ar: 'القلب' }, { en: 'The stomach', ar: 'المعدة' }, { en: 'The inner ear', ar: 'الأذن الداخلية' }], a: 3,
        f: { en: 'Many astronauts feel space motion sickness in their first days until the inner ear adapts.', ar: 'يشعر كثير من رواد الفضاء بدوار الفضاء في الأيام الأولى حتى تتكيف الأذن الداخلية.' } },
      { q: { en: 'Why can food taste blander in space?', ar: 'لماذا قد يبدو طعم الأكل أقل في الفضاء؟' },
        o: [{ en: 'Fluids in the head feel like a stuffy nose', ar: 'السوائل في الرأس تشبه انسداد الأنف' }, { en: 'All food is frozen', ar: 'كل الأكل مجمّد' }, { en: 'Salt is not allowed', ar: 'الملح ممنوع' }, { en: 'Taste buds switch off', ar: 'براعم التذوق تتوقف' }], a: 0,
        f: { en: 'That is why many astronauts love spicy sauces on the station!', ar: 'لهذا يحب كثير من رواد الفضاء الصلصات الحارة على المحطة!' } }
    ] },
  { id: 3, icon: '☢️', color: '#F7C873', rank: { en: 'Mission Specialist', ar: 'أخصائي مهمة' }, title: { en: 'NASA’s five hazards', ar: 'مخاطر ناسا الخمسة' },
    intro: { en: 'NASA’s Human Research Program groups the dangers of spaceflight into five hazards. Suha is built around them.', ar: 'برنامج ناسا لأبحاث الإنسان يجمع مخاطر رحلات الفضاء في خمسة مخاطر، والسُّها مبنية حولها.' },
    questions: [
      { q: { en: 'Which of these is NOT one of NASA’s five hazards of human spaceflight?', ar: 'أيّ مما يلي ليس من مخاطر ناسا الخمسة لرحلات الإنسان إلى الفضاء؟' },
        o: [{ en: 'Radiation', ar: 'الإشعاع' }, { en: 'Isolation and confinement', ar: 'العزلة والحبس' }, { en: 'Slow internet', ar: 'الإنترنت البطيء' }, { en: 'Distance from Earth', ar: 'البعد عن الأرض' }], a: 2,
        f: { en: 'The five are: Radiation, Isolation and confinement, Distance from Earth, Gravity fields, and Hostile/closed environments.', ar: 'الخمسة هي: الإشعاع، العزلة والحبس، البعد عن الأرض، مجالات الجاذبية، والبيئات المغلقة والقاسية.' } },
      { q: { en: 'What word helps remember the five hazards?', ar: 'ما الكلمة التي تساعد على تذكّر المخاطر الخمسة؟' },
        o: [{ en: 'SPACE', ar: 'SPACE' }, { en: 'RIDGE', ar: 'RIDGE' }, { en: 'ORBIT', ar: 'ORBIT' }, { en: 'MARS', ar: 'MARS' }], a: 1,
        f: { en: 'RIDGE = Radiation, Isolation, Distance, Gravity, Environments.', ar: 'RIDGE = الإشعاع، العزلة، البعد، الجاذبية، البيئات.' } },
      { q: { en: 'On Earth, what protects us from much of the radiation coming from space?', ar: 'على الأرض، ما الذي يحمينا من معظم الإشعاع القادم من الفضاء؟' },
        o: [{ en: 'The Moon', ar: 'القمر' }, { en: 'Clouds only', ar: 'الغيوم فقط' }, { en: 'Earth’s magnetic field and atmosphere', ar: 'المجال المغناطيسي للأرض والغلاف الجوي' }, { en: 'The oceans', ar: 'المحيطات' }], a: 2,
        f: { en: 'Beyond that protection, astronauts wear dosimeters. That is what Suha’s radiation card shows (simulated).', ar: 'خارج هذه الحماية يلبس رواد الفضاء مقاييس جرعات، وهذا ما تعرضه بطاقة الإشعاع في السُّها (محاكاة).' } },
      { q: { en: 'A small crew living in a closed space for months can struggle with…', ar: 'طاقم صغير يعيش في مكان مغلق لشهور قد يواجه صعوبة في…' },
        o: [{ en: 'Mood, sleep and teamwork', ar: 'المزاج والنوم والعمل الجماعي' }, { en: 'Growing wings', ar: 'نمو الأجنحة' }, { en: 'Forgetting languages', ar: 'نسيان اللغات' }, { en: 'Seeing colours', ar: 'رؤية الألوان' }], a: 0,
        f: { en: 'That is why Suha has a psychologist as well as a flight surgeon.', ar: 'لهذا يوجد في السُّها طبيبة نفسية إلى جانب طبيب الطيران.' } },
      { q: { en: 'Why is distance from Earth a hazard?', ar: 'لماذا يعتبر البعد عن الأرض خطراً؟' },
        o: [{ en: 'The ship gets heavier', ar: 'المركبة تصبح أثقل' }, { en: 'Help, supplies and messages take longer to arrive', ar: 'المساعدة والإمدادات والرسائل تحتاج وقتاً أطول لتصل' }, { en: 'Stars get too close', ar: 'النجوم تقترب كثيراً' }, { en: 'Food goes bad faster', ar: 'الأكل يفسد أسرع' }], a: 1,
        f: { en: 'The farther the crew, the more they must solve problems by themselves. Try Mars mode in the astronaut demo!', ar: 'كلما ابتعد الطاقم، احتاج أن يحل المشاكل بنفسه أكثر. جرّب وضع المريخ في حساب رائد الفضاء!' } }
    ] },
  { id: 4, icon: '🪐', color: '#FF9EC7', rank: { en: 'Deep Space Navigator', ar: 'ملّاح الفضاء العميق' }, title: { en: 'To the Moon and Mars', ar: 'إلى القمر والمريخ' },
    intro: { en: 'Travel times, message delays and gravity on other worlds.', ar: 'مدة الرحلات، تأخر الرسائل، والجاذبية على العوالم الأخرى.' },
    questions: [
      { q: { en: 'A radio message from the Moon reaches Earth in about…', ar: 'رسالة لاسلكية من القمر تصل الأرض في حوالي…' },
        o: [{ en: '1.3 seconds', ar: '1.3 ثانية' }, { en: '13 minutes', ar: '13 دقيقة' }, { en: '1 hour', ar: 'ساعة' }, { en: '1 day', ar: 'يوم' }], a: 0,
        f: { en: 'Radio travels at the speed of light, and the Moon is about 384,000 km away.', ar: 'الموجات اللاسلكية تسير بسرعة الضوء، والقمر يبعد حوالي 384,000 كم.' } },
      { q: { en: 'From Mars, a one-way message to Earth takes…', ar: 'من المريخ، الرسالة باتجاه واحد إلى الأرض تحتاج…' },
        o: [{ en: 'Less than a second', ar: 'أقل من ثانية' }, { en: 'About 3 to 22 minutes', ar: 'حوالي 3 إلى 22 دقيقة' }, { en: 'Exactly 2 days', ar: 'يومين بالضبط' }, { en: 'One year', ar: 'سنة' }], a: 1,
        f: { en: 'It depends on where Earth and Mars are in their orbits. Suha’s Mars mode simulates this delay.', ar: 'يعتمد ذلك على موقع الأرض والمريخ في مداريهما، ووضع المريخ في السُّها يحاكي هذا التأخير.' } },
      { q: { en: 'Gravity on Mars is about how much of Earth’s gravity?', ar: 'الجاذبية على المريخ تساوي تقريباً كم من جاذبية الأرض؟' },
        o: [{ en: '5%', ar: '5%' }, { en: 'About 38%', ar: 'حوالي 38%' }, { en: '100%', ar: '100%' }, { en: '200%', ar: '200%' }], a: 1,
        f: { en: 'A 50 kg backpack on Earth would feel like about 19 kg on Mars.', ar: 'حقيبة وزنها 50 كغ على الأرض ستبدو حوالي 19 كغ على المريخ.' } },
      { q: { en: 'Gravity on the Moon is about…', ar: 'الجاذبية على القمر تقريباً…' },
        o: [{ en: 'Twice Earth’s', ar: 'ضعف جاذبية الأرض' }, { en: 'The same as Earth’s', ar: 'مثل جاذبية الأرض' }, { en: 'Half of Earth’s', ar: 'نصف جاذبية الأرض' }, { en: 'One sixth of Earth’s', ar: 'سدس جاذبية الأرض' }], a: 3,
        f: { en: 'That is why astronauts on the Moon could bounce and hop.', ar: 'لهذا كان رواد الفضاء على القمر يقفزون ويرتدّون.' } },
      { q: { en: 'A trip from Earth to Mars takes about…', ar: 'رحلة من الأرض إلى المريخ تستغرق حوالي…' },
        o: [{ en: '3 days', ar: '3 أيام' }, { en: '2 weeks', ar: 'أسبوعين' }, { en: '6 to 9 months', ar: '6 إلى 9 أشهر' }, { en: '10 years', ar: '10 سنوات' }], a: 2,
        f: { en: 'Months of travel means the crew must look after their own health. That is the problem Suha works on.', ar: 'أشهر من السفر تعني أن الطاقم يجب أن يعتني بصحته بنفسه، وهذه هي المشكلة التي تعمل عليها السُّها.' } }
    ] },
  { id: 5, icon: '🚀', color: '#53E3A6', rank: { en: 'Astronaut Candidate', ar: 'مرشح رائد فضاء' }, title: { en: 'Astronaut ready', ar: 'جاهز لتكون رائد فضاء' },
    intro: { en: 'The final test. Pass it to unlock your certificate, a talk with an astronaut, and your real next steps.', ar: 'الاختبار الأخير. اجتزه لتفتح شهادتك، وحديثاً مع رائد فضاء، وخطواتك الحقيقية التالية.' },
    questions: [
      { q: { en: 'What does EVA mean?', ar: 'ماذا يعني EVA؟' },
        o: [{ en: 'Emergency vehicle alarm', ar: 'إنذار مركبة طوارئ' }, { en: 'Extravehicular activity (a spacewalk)', ar: 'نشاط خارج المركبة (سير في الفضاء)' }, { en: 'Earth visit adventure', ar: 'مغامرة زيارة الأرض' }, { en: 'Electric volt amplifier', ar: 'مضخّم فولت كهربائي' }], a: 1,
        f: { en: 'During a spacewalk, the astronaut is tethered to the station. Suha’s crew tracker watches their beacon.', ar: 'أثناء السير في الفضاء يكون رائد الفضاء مربوطاً بالمحطة، ومتتبّع الطاقم في السُّها يراقب منارته.' } },
      { q: { en: 'How much of its water does the space station recycle, including sweat and urine?', ar: 'كم تعيد المحطة تدوير مائها، بما في ذلك العرق والبول؟' },
        o: [{ en: 'About 10%', ar: 'حوالي 10%' }, { en: 'About 50%', ar: 'حوالي 50%' }, { en: 'About 98%', ar: 'حوالي 98%' }, { en: 'None', ar: 'لا شيء' }], a: 2,
        f: { en: 'In 2023 NASA reported reaching about 98% water recovery on the station.', ar: 'في عام 2023 أعلنت ناسا الوصول إلى استعادة حوالي 98% من الماء على المحطة.' } },
      { q: { en: 'How do astronauts sleep on the space station?', ar: 'كيف ينام رواد الفضاء على المحطة؟' },
        o: [{ en: 'In normal beds', ar: 'في أسرّة عادية' }, { en: 'Floating anywhere, untied', ar: 'يطفون في أي مكان دون ربط' }, { en: 'In sleeping bags fixed to a wall', ar: 'في أكياس نوم مثبتة على الجدار' }, { en: 'They do not sleep', ar: 'لا ينامون' }], a: 2,
        f: { en: 'Noise, light and 16 sunrises a day make sleep hard. Suha tracks sleep for this reason.', ar: 'الضجيج والضوء و16 شروقاً يومياً تجعل النوم صعباً، ولهذا تتابع السُّها النوم.' } },
      { q: { en: 'What does a spacesuit give the astronaut?', ar: 'ماذا تعطي بدلة الفضاء لرائد الفضاء؟' },
        o: [{ en: 'Pressure, oxygen and temperature control', ar: 'الضغط والأكسجين والتحكم بالحرارة' }, { en: 'Only good looks', ar: 'المظهر الجميل فقط' }, { en: 'Extra gravity', ar: 'جاذبية إضافية' }, { en: 'Faster speed', ar: 'سرعة أكبر' }], a: 0,
        f: { en: 'A spacesuit is like a small personal spacecraft.', ar: 'بدلة الفضاء مثل مركبة فضاء شخصية صغيرة.' } },
      { q: { en: 'Where does the name “Suha” come from?', ar: 'من أين جاء اسم «السُّها»؟' },
        o: [{ en: 'A NASA rocket', ar: 'صاروخ من ناسا' }, { en: 'A faint star in the Big Dipper, used as an eyesight test', ar: 'نجمة خافتة في الدب الأكبر، كانت تُستخدم لاختبار النظر' }, { en: 'A planet', ar: 'كوكب' }, { en: 'A city', ar: 'مدينة' }], a: 1,
        f: { en: 'Whoever could see Suha had sharp eyes. Now you have sharp space knowledge too!', ar: 'من كان يرى السُّها كان نظره حاداً، والآن أصبحت معرفتك بالفضاء حادة أيضاً!' } }
    ] }
];
const PASS_SCORE = 4; // out of 5

// ---------- 2. Progress ----------
function acad() { return Object.assign({ passed: {}, xp: 0, games: {} }, store.get('academy', {})); }
function saveAcad(a) { store.set('academy', a); }
function levelUnlocked(id) { return id === 1 || !!acad().passed[id - 1]; }
function academyDone() { return !!acad().passed[ACADEMY_LEVELS.length]; }
function currentRank() {
  const a = acad();
  const done = ACADEMY_LEVELS.filter((l) => a.passed[l.id]);
  return done.length ? AT(done[done.length - 1].rank) : A('Space visitor', 'زائر فضائي');
}
function starsFor(score) { return score >= 5 ? 3 : score >= 4 ? 2 : score >= 3 ? 1 : 0; }
function starRow(n) { return '<span class="stars-row" aria-label="' + n + ' / 3">' + [1, 2, 3].map((i) => '<span class="' + (i <= n ? 'on' : '') + '">★</span>').join('') + '</span>'; }

// ---------- 3. Academy map ----------
function academyCard() {
  const a = acad();
  const done = Object.keys(a.passed).length;
  return '<section class="card academy-promo"><div class="promo-text"><div class="eyebrow">' + A('Space Academy', 'أكاديمية الفضاء') + '</div>' +
    '<h2>' + A('Can you become an astronaut candidate?', 'هل تستطيع أن تصبح مرشح رائد فضاء؟') + '</h2>' +
    '<p class="small">' + A('5 levels of space knowledge, mini games inspired by real astronaut tasks, and a final reward.', '5 مراحل من معلومات الفضاء، وألعاب مستوحاة من مهام رواد الفضاء الحقيقية، وجائزة في النهاية.') + '</p>' +
    '<div class="xp-bar"><span style="width:' + (done / ACADEMY_LEVELS.length * 100) + '%"></span></div><p class="muted">' + done + ' / ' + ACADEMY_LEVELS.length + ' ' + A('levels', 'مراحل') + ' · ' + a.xp + ' XP · ' + currentRank() + '</p>' +
    '<div class="quick"><a class="btn btn-gold" href="#/general/academy">' + (done ? A('Continue', 'تابع') : A('Start the academy', 'ابدأ الأكاديمية')) + '</a><a class="btn btn-ghost" href="#/general/games">' + A('Play space games', 'العب ألعاب الفضاء') + '</a></div></div>' +
    '<div class="promo-art">🚀</div></section>';
}

function viewAcademy() {
  const a = acad();
  const nodes = ACADEMY_LEVELS.map((l, i) => {
    const open = levelUnlocked(l.id);
    const score = a.passed[l.id];
    const state = score ? 'done' : open ? 'open' : 'locked';
    return '<div class="lvl lvl-' + state + (i % 2 ? ' right' : ' left') + '" style="--c:' + l.color + ';--i:' + i + '">' +
      '<div class="lvl-planet">' + (state === 'locked' ? '🔒' : l.icon) + '</div>' +
      '<div class="lvl-card"><div class="muted">' + A('Level', 'المرحلة') + ' ' + l.id + ' · ' + AT(l.rank) + '</div><h3>' + AT(l.title) + '</h3><p class="small">' + AT(l.intro) + '</p>' +
      (score ? starRow(starsFor(score)) + ' <span class="muted">' + score + '/5</span>' : '') +
      (state === 'locked' ? '<p class="muted">' + A('Pass level ' + (l.id - 1) + ' to unlock', 'اجتز المرحلة ' + (l.id - 1) + ' لتفتحها') + '</p>'
        : '<a class="btn btn-small ' + (score ? 'btn-ghost' : 'btn-primary') + '" href="#/general/level/' + l.id + '">' + (score ? A('Play again', 'العب مجدداً') : A('Start level', 'ابدأ المرحلة')) + '</a>') +
      '</div></div>';
  }).join('');
  const done = academyDone();
  const reward = '<div class="lvl lvl-reward ' + (done ? 'lvl-done' : 'lvl-locked') + '"><div class="lvl-planet">' + (done ? '🏆' : '🔒') + '</div><div class="lvl-card"><h3>' + A('Final reward', 'الجائزة النهائية') + '</h3>' +
    '<p class="small">' + A('Your certificate, a talk with an astronaut, and real NASA pages for your next step.', 'شهادتك، وحديث مع رائد فضاء، وصفحات ناسا الحقيقية لخطوتك التالية.') + '</p>' +
    (done ? '<div class="quick"><a class="btn btn-small btn-gold" href="#/general/reward">' + A('Open your reward', 'افتح جائزتك') + '</a></div>' : '<p class="muted">' + A('Pass all 5 levels to unlock', 'اجتز المراحل الخمس لتفتحها') + '</p>') + '</div></div>';
  return hero({ theme: 'float', eyebrow: A('Space Academy', 'أكاديمية الفضاء'), title: A('Your path to the stars', 'طريقك إلى النجوم'),
    lead: A('Answer at least 4 of 5 questions to pass a level and unlock the next one. Every answer teaches a real fact.', 'أجب عن 4 من 5 أسئلة على الأقل لتجتاز المرحلة وتفتح التالية. كل إجابة تعلّمك معلومة حقيقية.'),
    art: artFloat(), extra: '<div class="rank-chip">🎖️ ' + currentRank() + ' · ' + a.xp + ' XP</div>' }) +
    '<div class="lvl-path">' + nodes + reward + '</div>' +
    '<section class="card"><h2>' + A('Train with games', 'تدرّب بالألعاب') + '</h2><p class="small">' + A('Two mini games inspired by real astronaut tasks. They add XP to your profile.', 'لعبتان صغيرتان مستوحاتان من مهام رواد الفضاء الحقيقية، وتضيفان نقاط خبرة لملفك.') + '</p><a class="btn btn-ghost" href="#/general/games" style="align-self:flex-start">' + A('Open space games', 'افتح ألعاب الفضاء') + '</a></section>';
}

// ---------- 4. Quiz ----------
const QUIZ = { level: 0, idx: 0, score: 0, picked: null, finished: false };
function startQuiz(id) { Object.assign(QUIZ, { level: id, idx: 0, score: 0, picked: null, finished: false }); }

function viewLevel(id) {
  id = Number(id);
  const l = ACADEMY_LEVELS.find((x) => x.id === id);
  if (!l) return '<p>' + A('Level not found.', 'المرحلة غير موجودة.') + '</p>';
  if (!levelUnlocked(id)) return '<section class="card"><h2>🔒 ' + A('This level is locked', 'هذه المرحلة مقفلة') + '</h2><p class="small">' + A('Pass the level before it first.', 'اجتز المرحلة التي قبلها أولاً.') + '</p><a class="btn btn-primary" href="#/general/academy" style="align-self:flex-start">' + A('Back to the academy', 'العودة للأكاديمية') + '</a></section>';
  if (QUIZ.level !== id) startQuiz(id);
  const head = '<div class="page-head"><div><a href="#/general/academy" class="small">' + A('← Space Academy', '→ أكاديمية الفضاء') + '</a><h1 style="margin-top:6px">' + l.icon + ' ' + AT(l.title) + '</h1><p class="lead">' + A('Level', 'المرحلة') + ' ' + id + ' · ' + AT(l.rank) + '</p></div></div>';
  if (QUIZ.finished) {
    const passed = QUIZ.score >= PASS_SCORE;
    const last = id === ACADEMY_LEVELS.length;
    return head + '<section class="card quiz-end ' + (passed ? 'win' : 'lose') + '">' + (passed ? confetti() : '') +
      '<div class="big-emoji">' + (passed ? (last ? '🏆' : '🎉') : '💫') + '</div>' +
      '<h2>' + (passed ? A('Level passed!', 'اجتزت المرحلة!') : A('Almost there!', 'اقتربت كثيراً!')) + '</h2>' +
      '<p class="lead">' + A('You got ', 'حصلت على ') + QUIZ.score + ' / 5 ' + starRow(starsFor(QUIZ.score)) + '</p>' +
      '<p class="small">' + (passed ? (last ? A('You are now an Astronaut Candidate. Your final reward is unlocked!', 'أصبحت الآن مرشح رائد فضاء، وجائزتك النهائية مفتوحة!') : A('New rank: ', 'رتبة جديدة: ') + AT(l.rank) + '. ' + A('The next level is unlocked.', 'المرحلة التالية مفتوحة الآن.'))
        : A('You need at least 4 correct answers. Every try teaches you something new.', 'تحتاج 4 إجابات صحيحة على الأقل. كل محاولة تعلّمك شيئاً جديداً.')) + '</p>' +
      '<div class="quick">' + (passed ? (last ? '<a class="btn btn-gold" href="#/general/reward">' + A('Open your reward', 'افتح جائزتك') + '</a>' : '<a class="btn btn-gold" href="#/general/level/' + (id + 1) + '">' + A('Next level', 'المرحلة التالية') + '</a>') : '<button type="button" class="btn btn-gold" data-action="quiz-retry" data-value="' + id + '">' + A('Try again', 'حاول مجدداً') + '</button>') +
      '<a class="btn btn-ghost" href="#/general/academy">' + A('Academy map', 'خريطة الأكاديمية') + '</a></div></section>';
  }
  const q = l.questions[QUIZ.idx];
  const answered = QUIZ.picked !== null;
  const opts = q.o.map((o, i) => {
    let cls = '';
    if (answered) cls = i === q.a ? ' correct' : i === QUIZ.picked ? ' wrong' : ' dim';
    return '<button type="button" class="quiz-opt' + cls + '" data-action="quiz-pick" data-value="' + i + '"' + (answered ? ' disabled' : '') + '><span class="opt-letter">' + 'ABCD'[i] + '</span><span>' + AT(o) + '</span></button>';
  }).join('');
  return head + '<section class="card quiz" style="--c:' + l.color + '">' +
    '<div class="quiz-top"><span class="muted">' + A('Question', 'السؤال') + ' ' + (QUIZ.idx + 1) + ' / 5</span><span class="muted">✅ ' + QUIZ.score + '</span></div>' +
    '<div class="xp-bar"><span style="width:' + (QUIZ.idx / 5 * 100) + '%"></span></div>' +
    '<h2 class="quiz-q">' + AT(q.q) + '</h2><div class="quiz-opts">' + opts + '</div>' +
    (answered ? '<div class="quiz-fact ' + (QUIZ.picked === q.a ? 'ok' : 'no') + '"><strong>' + (QUIZ.picked === q.a ? A('Correct! ', 'صحيح! ') : A('Not quite. ', 'ليس تماماً. ')) + '</strong>' + AT(q.f) + '</div>' +
      '<button type="button" class="btn btn-primary" data-action="quiz-next" style="align-self:flex-start">' + (QUIZ.idx === 4 ? A('See my result', 'شاهد نتيجتي') : A('Next question', 'السؤال التالي')) + '</button>' : '') +
    '</section>';
}
function confetti() {
  const colors = ['#F7C873', '#6FE7F2', '#B69CFF', '#FF9EC7', '#53E3A6'];
  let s = '<div class="confetti" aria-hidden="true">';
  for (let i = 0; i < 40; i++) s += '<i style="left:' + (i * 2.5) + '%;background:' + colors[i % 5] + ';animation-delay:' + ((i % 10) * 0.08).toFixed(2) + 's;--r:' + (i * 37 % 360) + 'deg"></i>';
  return s + '</div>';
}
function quizAction(action, value) {
  const l = ACADEMY_LEVELS.find((x) => x.id === QUIZ.level);
  ui.keepScroll = true;
  if (action === 'quiz-pick' && QUIZ.picked === null) {
    QUIZ.picked = Number(value);
    if (QUIZ.picked === l.questions[QUIZ.idx].a) QUIZ.score++;
    render();
  } else if (action === 'quiz-next') {
    if (QUIZ.idx < 4) { QUIZ.idx++; QUIZ.picked = null; }
    else {
      QUIZ.finished = true;
      if (QUIZ.score >= PASS_SCORE) {
        const a = acad();
        const before = a.passed[l.id] || 0;
        if (QUIZ.score > before) { a.xp += (QUIZ.score - before) * 20 + (before ? 0 : 50); a.passed[l.id] = QUIZ.score; }
        saveAcad(a);
      }
    }
    render();
  } else if (action === 'quiz-retry') { startQuiz(Number(value)); render(); }
}

// ---------- 5. Final reward ----------
const NASA_NEXT_STEPS = [
  { title: { en: 'NASA STEM learning resources', ar: 'موارد ناسا التعليمية (STEM)' }, url: 'https://www.nasa.gov/learning-resources/', d: { en: 'Activities, lessons and challenges for students of all ages.', ar: 'أنشطة ودروس وتحديات لطلاب من كل الأعمار.' } },
  { title: { en: 'NASA internship programs', ar: 'برامج التدريب في ناسا' }, url: 'https://www.nasa.gov/learning-resources/internship-programs/', d: { en: 'Real internships. Check the eligibility rules: many require specific citizenship.', ar: 'تدريب حقيقي. راجع شروط الأهلية، فكثير منها يتطلب جنسية معينة.' } },
  { title: { en: 'NASA Science: learner opportunities', ar: 'علوم ناسا: فرص للمتعلّمين' }, url: 'https://science.nasa.gov/learn/learner-opportunities/', d: { en: 'Citizen science projects anyone can join from home.', ar: 'مشاريع علوم المواطن التي يمكن لأي شخص المشاركة فيها من البيت.' } },
  { title: { en: 'How NASA selects astronauts', ar: 'كيف تختار ناسا رواد الفضاء' }, url: 'https://www.nasa.gov/feature/astronaut-selection', d: { en: 'The real requirements and selection process.', ar: 'الشروط الحقيقية وطريقة الاختيار.' } },
  { title: { en: 'NASA Space Apps Challenge', ar: 'تحدي ناسا لتطبيقات الفضاء' }, url: 'https://www.spaceappschallenge.org/', d: { en: 'The global hackathon this app was built for. Join a local event near you!', ar: 'الهاكاثون العالمي الذي بُني له هذا التطبيق. شارك في فعالية قريبة منك!' } }
];
function viewReward(session) {
  if (!academyDone()) return '<section class="card"><h2>🔒 ' + A('Reward locked', 'الجائزة مقفلة') + '</h2><p class="small">' + A('Pass all 5 levels of the Space Academy first.', 'اجتز المراحل الخمس في أكاديمية الفضاء أولاً.') + '</p><a class="btn btn-primary" href="#/general/academy" style="align-self:flex-start">' + A('Go to the academy', 'اذهب للأكاديمية') + '</a></section>';
  const a = acad();
  const name = lang() === 'ar' ? nameAr(session.name) : session.name;
  return '<div class="page-head no-print"><div><div class="eyebrow">' + A('Final reward', 'الجائزة النهائية') + '</div><h1>🏆 ' + A('Congratulations, Astronaut Candidate!', 'مبروك يا مرشح رائد الفضاء!') + '</h1></div>' +
    '<button type="button" class="btn btn-gold" data-action="print">🖨️ ' + A('Print certificate', 'اطبع الشهادة') + '</button></div>' +
    '<article class="card certificate report">' + confetti() + '<div class="cert-star">✦</div><div class="eyebrow">' + A('Suha Space Academy', 'أكاديمية السُّها للفضاء') + '</div>' +
    '<h2 class="cert-title">' + A('Certificate of Achievement', 'شهادة إنجاز') + '</h2><p class="small">' + A('This certifies that', 'نشهد بأن') + '</p><div class="cert-name">' + escapeHtml(name) + '</div>' +
    '<p class="small">' + A('completed all 5 levels and earned the rank of', 'أكمل المراحل الخمس ونال رتبة') + ' <strong>' + A('Astronaut Candidate', 'مرشح رائد فضاء') + '</strong> · ' + a.xp + ' XP</p>' +
    '<p class="muted">' + new Date().toISOString().slice(0, 10) + ' · ' + A('A learning certificate from the Suha app, not an official NASA certificate.', 'شهادة تعليمية من تطبيق السُّها، وليست شهادة رسمية من ناسا.') + '</p></article>' +
    '<div class="row no-print"><section class="card glow"><h2>🧑‍🚀 ' + A('Talk with an astronaut', 'تحدّث مع رائد فضاء') + '</h2><p class="small">' + A('You unlocked a conversation with Cmdr. Nova, Suha’s fictional astronaut. Ask about food, sleep, training or how to become an astronaut.', 'فتحت محادثة مع القائدة نوفا، رائدة الفضاء الخيالية في السُّها. اسألها عن الأكل والنوم والتدريب وكيف تصبح رائد فضاء.') + '</p>' +
    '<p class="muted">' + A('Simulated in this demo. Future plan: real live Q&A sessions with astronauts through outreach partners.', 'محاكاة في هذا العرض. الخطة المستقبلية: جلسات أسئلة مباشرة حقيقية مع رواد فضاء عبر شركاء التوعية.') + '</p>' +
    '<a class="btn btn-primary" href="#/general/astronaut" style="align-self:flex-start">' + A('Start the conversation', 'ابدأ المحادثة') + '</a></section>' +
    '<section class="card"><h2>🎯 ' + A('Your real next step with NASA', 'خطوتك الحقيقية التالية مع ناسا') + '</h2><p class="small">' + A('Suha cannot enrol you in a NASA test, but these real NASA pages are where future astronauts and scientists start.', 'السُّها لا تستطيع تسجيلك في اختبار من ناسا، لكن صفحات ناسا الحقيقية هذه هي حيث يبدأ رواد الفضاء والعلماء المستقبليون.') + '</p><ul class="list">' +
    NASA_NEXT_STEPS.map((s) => '<li>' + ICONS.info + '<span class="small"><a href="' + s.url + '" target="_blank" rel="noopener">' + AT(s.title) + '</a><br><span class="muted">' + AT(s.d) + '</span></span></li>').join('') + '</ul></section></div>';
}

// ---------- 6. Simulated astronaut chat ----------
const ASTRO_CHAT = { log: [] };
function astronautAnswer(text) {
  const q = (text || '').toLowerCase();
  const ar = isArabic(text) || lang() === 'ar';
  const has = (w) => w.some((x) => q.indexOf(x) !== -1);
  const L2 = (en, a) => (ar ? a : en);
  if (has(['eat', 'food', 'أكل', 'اكل', 'طعام', 'تاكل', 'تأكل'])) return L2('Our food comes in pouches and cans. We add water to some of it. My favourite is anything spicy, because food tastes milder up here!', 'أكلنا يأتي في أكياس وعلب، ونضيف الماء لبعضه. أحب أي شيء حار، لأن الطعم يكون أخف هنا في الأعلى!');
  if (has(['sleep', 'نوم', 'تنام', 'تنامي'])) return L2('I sleep in a sleeping bag tied to the wall of a tiny cabin. With 16 sunrises a day, an eye mask helps a lot.', 'أنام في كيس نوم مربوط بجدار غرفة صغيرة. مع 16 شروقاً يومياً، قناع العين يساعد كثيراً.');
  if (has(['become', 'how can i', 'study', 'job', 'أصير', 'اصير', 'أصبح', 'اصبح', 'أدرس', 'ادرس', 'كيف أكون'])) return L2('Study what you love: science, engineering, medicine or maths. Stay healthy, learn languages, work in a team, and never stop being curious. Check the real NASA pages in your reward!', 'ادرس ما تحب: العلوم أو الهندسة أو الطب أو الرياضيات. حافظ على صحتك، تعلّم اللغات، اعمل ضمن فريق، ولا تتوقف عن الفضول. راجع صفحات ناسا الحقيقية في جائزتك!');
  if (has(['earth', 'view', 'window', 'الأرض', 'الارض', 'منظر', 'شباك', 'نافذة'])) return L2('Earth from up here is breathtaking. At night you can see cities shining like jewels, and the thin blue line of the atmosphere.', 'الأرض من هنا مذهلة. في الليل ترى المدن تلمع كالجواهر، والخط الأزرق الرفيع للغلاف الجوي.');
  if (has(['scared', 'afraid', 'fear', 'خايف', 'خائف', 'خوف', 'تخاف', 'تخافي'])) return L2('Launch day is exciting and a little scary. Training helps: we practise every step so many times that we feel ready.', 'يوم الإطلاق مثير ومخيف قليلاً. التدريب يساعد، فنحن نتدرب على كل خطوة مرات كثيرة حتى نشعر بالجاهزية.');
  if (has(['toilet', 'bathroom', 'حمام', 'تواليت'])) return L2('Our toilet uses air flow instead of water, a bit like a gentle vacuum. And yes, the water is recycled!', 'الحمام عندنا يستخدم تيار هواء بدل الماء، يشبه مكنسة لطيفة. ونعم، الماء يُعاد تدويره!');
  if (has(['exercise', 'gym', 'sport', 'رياضة', 'تمرين', 'تتمرن'])) return L2('I exercise about two hours every day on a treadmill, a bike and a special weight machine, to keep my bones and muscles strong.', 'أتمرّن حوالي ساعتين كل يوم على جهاز مشي ودراجة وجهاز أوزان خاص، لأحافظ على قوة عظامي وعضلاتي.');
  if (has(['family', 'miss', 'lonely', 'أهل', 'اهل', 'عائلة', 'اشتقت', 'وحيد'])) return L2('I miss my family, so we have video calls. Our psychologist checks on us too, and the crew feels like a second family.', 'أشتاق لعائلتي، لذلك نجري مكالمات فيديو. وطبيبتنا النفسية تطمئن علينا أيضاً، والطاقم أصبح مثل عائلة ثانية.');
  if (has(['float', 'gravity', 'جاذبية', 'تطفو', 'طفو'])) return L2('Floating is the best part! But you have to tie everything down, or your spoon will drift away during lunch.', 'الطفو أجمل شيء! لكن يجب أن تربط كل شيء، وإلا ستطير ملعقتك وقت الغداء.');
  if (has(['mars', 'moon', 'المريخ', 'القمر'])) return L2('I would love to go to the Moon or Mars one day. Messages from Mars take minutes to reach Earth, so the crew must handle problems themselves. That is why apps like Suha matter.', 'أتمنى الذهاب إلى القمر أو المريخ يوماً ما. الرسائل من المريخ تحتاج دقائق لتصل الأرض، فيجب أن يتعامل الطاقم مع المشاكل بنفسه، ولهذا تطبيقات مثل السُّها مهمة.');
  if (has(['hello', 'hi', 'hey', 'مرحبا', 'هلا', 'السلام', 'أهلا', 'اهلا'])) return L2('Hello from orbit! Congratulations on finishing the academy. What would you like to ask me?', 'مرحباً من المدار! مبروك على إنهاء الأكاديمية. ماذا تحب أن تسألني؟');
  return L2('Great question! Up here, every day is different: experiments, exercise, maintenance and looking after each other’s health. Ask me about food, sleep, training or Earth.', 'سؤال رائع! هنا كل يوم مختلف: تجارب، رياضة، صيانة، واهتمام بصحة بعضنا. اسألني عن الأكل أو النوم أو التدريب أو الأرض.');
}
function viewAstronautChat() {
  if (!academyDone()) return '<section class="card"><h2>🔒 ' + A('Locked', 'مقفلة') + '</h2><p class="small">' + A('Finish all 5 academy levels to talk with an astronaut.', 'أنهِ مراحل الأكاديمية الخمس لتتحدث مع رائد فضاء.') + '</p><a class="btn btn-primary" href="#/general/academy" style="align-self:flex-start">' + A('Go to the academy', 'اذهب للأكاديمية') + '</a></section>';
  if (!ASTRO_CHAT.log.length) ASTRO_CHAT.log.push({ from: 'astro', text: astronautAnswer(lang() === 'ar' ? 'مرحبا' : 'hello') });
  const chips = lang() === 'ar' ? ['ماذا تأكلون؟', 'كيف تنامين؟', 'كيف أصبح رائد فضاء؟', 'كيف تبدو الأرض؟', 'هل تخافين؟'] : ['What do you eat?', 'How do you sleep?', 'How can I become an astronaut?', 'What does Earth look like?', 'Are you ever scared?'];
  return '<div class="page-head"><div><a href="#/general/reward" class="small">' + A('← Your reward', '→ جائزتك') + '</a><h1 style="margin-top:6px">🧑‍🚀 ' + A('Talk with an astronaut', 'تحدّث مع رائد فضاء') + '</h1><p class="lead">' + A('Cmdr. Nova · fictional astronaut · simulated answers', 'القائدة نوفا · رائدة فضاء خيالية · إجابات محاكاة') + '</p></div></div>' +
    '<section class="card astro-chat"><div class="hello">' + mascot('happy', 72) + '<p class="small">' + A('Ask anything! In a real version, these would be live sessions with real astronauts through outreach partners.', 'اسأل أي شيء! في النسخة الحقيقية ستكون جلسات مباشرة مع رواد فضاء حقيقيين عبر شركاء التوعية.') + '</p></div>' +
    '<div class="thread" id="thread-astro">' + ASTRO_CHAT.log.map((m) => '<div class="msg' + (m.from === 'me' ? ' mine' : '') + '" data-notr="1"><div class="msg-meta">' + (m.from === 'me' ? A('You', 'أنت') : A('Cmdr. Nova (simulated)', 'القائدة نوفا (محاكاة)')) + '</div><div dir="auto">' + escapeHtml(m.text) + '</div></div>').join('') + '</div>' +
    '<div class="agent-chips">' + chips.map((c) => '<button type="button" class="chip chip-neutral agent-chip" data-action="astro-ask" data-value="' + escapeHtml(c) + '" dir="auto">' + escapeHtml(c) + '</button>').join('') + '</div>' +
    '<form class="send" id="astro-form"><label for="astro-text" class="visually-hidden">' + A('Your question', 'سؤالك') + '</label><input class="input" id="astro-text" name="text" maxlength="200" dir="auto" placeholder="' + A('Ask the astronaut…', 'اسأل رائدة الفضاء…') + '" autocomplete="off"><button type="submit" class="btn btn-primary">' + A('Send', 'إرسال') + '</button></form></section>';
}
function astroAsk(text) {
  if (!text.trim()) return;
  ASTRO_CHAT.log.push({ from: 'me', text: text.trim() });
  ASTRO_CHAT.log.push({ from: 'astro', text: astronautAnswer(text) });
  const a = acad(); a.xp += 5; saveAcad(a);
  ui.keepScroll = true; render();
  const i = document.getElementById('astro-text'); if (i) i.focus();
}

// ---------- 7. Games hub ----------
const GAMES = [
  { id: 'docking', icon: '🛰️', title: { en: 'Dock with the station', ar: 'التحم بالمحطة' },
    d: { en: 'Fly your capsule into the docking port, slowly! In microgravity nothing slows you down: every push keeps you moving until you push back.', ar: 'وجّه كبسولتك إلى منفذ الالتحام ببطء! في انعدام الوزن لا شيء يبطئك: كل دفعة تبقيك متحركاً حتى تدفع بالاتجاه المعاكس.' } },
  { id: 'debris', icon: '☄️', title: { en: 'Spacewalk: dodge the debris', ar: 'سير في الفضاء: تجنّب الحطام' },
    d: { en: 'You are on a spacewalk. Dodge pieces of space debris and collect oxygen tanks. Real agencies track thousands of debris pieces in orbit.', ar: 'أنت في سير بالفضاء. تجنّب قطع الحطام الفضائي واجمع خزانات الأكسجين. وكالات الفضاء الحقيقية تتتبع آلاف قطع الحطام في المدار.' } }
];
function viewGames() {
  const a = acad();
  return hero({ theme: 'beacon', eyebrow: A('Space games', 'ألعاب الفضاء'), title: A('Train like an astronaut', 'تدرّب مثل رائد فضاء'),
    lead: A('Mini games inspired by real astronaut tasks. Each game teaches one idea about space.', 'ألعاب صغيرة مستوحاة من مهام رواد الفضاء الحقيقية، وكل لعبة تعلّمك فكرة عن الفضاء.'), art: artBeacon() }) +
    '<div class="row">' + GAMES.map((g) => '<section class="card game-card"><div class="game-icon">' + g.icon + '</div><h2>' + AT(g.title) + '</h2><p class="small">' + AT(g.d) + '</p>' +
      '<p class="muted">' + A('Best score', 'أفضل نتيجة') + ': ' + (a.games[g.id] || 0) + '</p><a class="btn btn-primary" href="#/general/game/' + g.id + '" style="align-self:flex-start">' + A('Play', 'العب') + '</a></section>').join('') + '</div>' +
    '<section class="card">' + academyCard().replace('<section class="card academy-promo">', '<div class="academy-promo inner">').replace(/<\/section>$/, '</div>') + '</section>';
}

// ---------- 8. Game engine (canvas) ----------
const GAME = { raf: 0, keys: {}, state: null, id: '' };
function stopGame() { if (GAME.raf) cancelAnimationFrame(GAME.raf); GAME.raf = 0; GAME.state = null; GAME.keys = {}; }
function viewGame(id) {
  const g = GAMES.find((x) => x.id === id);
  if (!g) return '<p>' + A('Game not found.', 'اللعبة غير موجودة.') + '</p>';
  const pad = id === 'docking'
    ? '<div class="pad"><button type="button" data-thrust="up" aria-label="' + A('Thrust up', 'دفع للأعلى') + '">▲</button><div><button type="button" data-thrust="left" aria-label="' + A('Thrust back', 'دفع للخلف') + '">◀</button><button type="button" data-thrust="right" aria-label="' + A('Thrust forward', 'دفع للأمام') + '">▶</button></div><button type="button" data-thrust="down" aria-label="' + A('Thrust down', 'دفع للأسفل') + '">▼</button></div>'
    : '<div class="pad"><button type="button" data-thrust="up" aria-label="' + A('Move up', 'تحرك للأعلى') + '">▲</button><div><button type="button" data-thrust="left" aria-label="' + A('Move left', 'تحرك لليسار') + '">◀</button><button type="button" data-thrust="right" aria-label="' + A('Move right', 'تحرك لليمين') + '">▶</button></div><button type="button" data-thrust="down" aria-label="' + A('Move down', 'تحرك للأسفل') + '">▼</button></div>';
  return '<div class="page-head"><div><a href="#/general/games" class="small">' + A('← Space games', '→ ألعاب الفضاء') + '</a><h1 style="margin-top:6px">' + g.icon + ' ' + AT(g.title) + '</h1><p class="lead">' + AT(g.d) + '</p></div></div>' +
    '<section class="card game-wrap"><div class="game-stage" dir="ltr"><canvas id="game-canvas" width="720" height="400" aria-label="' + AT(g.title) + '"></canvas>' +
    '<div class="game-overlay" id="game-overlay"></div></div><div class="game-hud" id="game-hud"></div>' + pad +
    '<p class="muted">' + A('Keyboard: arrow keys or W A S D. On a phone: use the buttons.', 'لوحة المفاتيح: الأسهم أو W A S D. على الهاتف: استخدم الأزرار.') + '</p></section>';
}
function gameOverlay(html) { const o = document.getElementById('game-overlay'); if (o) { o.innerHTML = html; o.style.display = html ? 'flex' : 'none'; } }
function gameHud(html) { const h = document.getElementById('game-hud'); if (h) h.innerHTML = html; }
function startOverlay(id) {
  gameOverlay('<div><h2>' + (id === 'docking' ? A('Ready to dock?', 'جاهز للالتحام؟') : A('Ready for the spacewalk?', 'جاهز للسير في الفضاء؟')) + '</h2><p class="small">' +
    (id === 'docking' ? A('Reach the glowing port at speed under 0.6. You have limited fuel.', 'صل إلى المنفذ المضيء بسرعة أقل من 0.6. الوقود محدود.') : A('Survive as long as you can. 3 lives. Oxygen tanks give bonus points.', 'ابقَ أطول وقت ممكن. لديك 3 أرواح، وخزانات الأكسجين تعطيك نقاطاً إضافية.')) +
    '</p><button type="button" class="btn btn-gold" data-action="game-start">' + A('Start', 'ابدأ') + '</button></div>');
}
function saveGameScore(id, score) {
  const a = acad();
  const best = a.games[id] || 0;
  a.xp += Math.min(30, Math.round(score / 10));
  if (score > best) a.games[id] = score;
  saveAcad(a);
  return score > best;
}

function initDocking() {
  const s = { x: 70, y: 80 + Math.random() * 240, vx: 0, vy: 0, fuel: 100, t: 0, done: false, stars: [] };
  for (let i = 0; i < 70; i++) s.stars.push([Math.random() * 720, Math.random() * 400, Math.random() * 1.6 + 0.3]);
  return s;
}
function stepDocking(ctx, s) {
  const k = GAME.keys, acc = 0.035;
  if (!s.done) {
    s.t += 1 / 60;
    if (s.fuel > 0) {
      if (k.up) { s.vy -= acc; s.fuel -= 0.12; } if (k.down) { s.vy += acc; s.fuel -= 0.12; }
      if (k.left) { s.vx -= acc; s.fuel -= 0.12; } if (k.right) { s.vx += acc; s.fuel -= 0.12; }
      s.fuel = Math.max(0, s.fuel);
    }
    s.x += s.vx; s.y += s.vy; // no friction: this is microgravity
    const portX = 610, portY = 200;
    const speed = Math.hypot(s.vx, s.vy);
    if (s.x + 34 >= portX) {
      if (Math.abs(s.y - portY) < 16 && speed < 0.6) { s.done = 'win'; }
      else { s.done = 'crash'; }
    }
    if (s.x < 0 || s.y < 10 || s.y > 390) s.done = 'lost';
    if (s.done) {
      if (s.done === 'win') {
        const score = Math.round(500 + s.fuel * 5 - s.t * 4);
        const rec = saveGameScore('docking', Math.max(score, 50));
        gameOverlay('<div>' + confetti() + '<h2>🎉 ' + A('Docked successfully!', 'تم الالتحام بنجاح!') + '</h2><p class="small">' + A('Score', 'النتيجة') + ': ' + Math.max(score, 50) + (rec ? ' · ' + A('New best!', 'رقم قياسي جديد!') : '') + '</p><p class="small">' + A('Real crews dock at a few centimetres per second.', 'الطواقم الحقيقية تلتحم بسرعة بضعة سنتيمترات في الثانية.') + '</p><button type="button" class="btn btn-gold" data-action="game-start">' + A('Play again', 'العب مجدداً') + '</button></div>');
      } else {
        gameOverlay('<div><h2>💥 ' + (s.done === 'crash' ? A('Too fast or off target!', 'سريع جداً أو خارج الهدف!') : A('You drifted away!', 'انجرفت بعيداً!')) + '</h2><p class="small">' + A('Tip: push, then push back to slow down. Nothing stops you in space.', 'نصيحة: ادفع ثم ادفع بالعكس لتبطئ. لا شيء يوقفك في الفضاء.') + '</p><button type="button" class="btn btn-gold" data-action="game-start">' + A('Try again', 'حاول مجدداً') + '</button></div>');
      }
    }
  }
  // draw
  ctx.fillStyle = '#0B0826'; ctx.fillRect(0, 0, 720, 400);
  s.stars.forEach((st) => { ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fillRect(st[0], st[1], st[2], st[2]); });
  // station
  ctx.fillStyle = '#3B3380'; ctx.fillRect(640, 120, 70, 160);
  ctx.fillStyle = '#5B8DEF'; ctx.fillRect(650, 40, 14, 70); ctx.fillRect(686, 40, 14, 70); ctx.fillRect(650, 290, 14, 70); ctx.fillRect(686, 290, 14, 70);
  ctx.fillStyle = '#DCD6F7'; ctx.fillRect(610, 182, 30, 36);
  ctx.strokeStyle = 'rgba(83,227,166,' + (0.5 + 0.5 * Math.sin(Date.now() / 200)) + ')'; ctx.lineWidth = 3; ctx.strokeRect(606, 184, 8, 32);
  // guide line
  ctx.setLineDash([6, 8]); ctx.strokeStyle = 'rgba(111,231,242,.25)'; ctx.beginPath(); ctx.moveTo(0, 200); ctx.lineTo(606, 200); ctx.stroke(); ctx.setLineDash([]);
  // capsule
  ctx.save(); ctx.translate(s.x, s.y);
  ctx.fillStyle = '#F4F1FF'; ctx.beginPath(); ctx.moveTo(-26, -16); ctx.lineTo(20, -10); ctx.lineTo(34, 0); ctx.lineTo(20, 10); ctx.lineTo(-26, 16); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5B8DEF'; ctx.fillRect(2, -5, 10, 10);
  const k2 = GAME.keys;
  ctx.fillStyle = '#F7C873';
  if (s.fuel > 0 && !s.done) { if (k2.right) ctx.fillRect(-36, -4, 10, 8); if (k2.left) ctx.fillRect(34, -3, 8, 6); if (k2.up) ctx.fillRect(-6, 16, 6, 9); if (k2.down) ctx.fillRect(-6, -25, 6, 9); }
  ctx.restore();
  const speed = Math.hypot(s.vx, s.vy);
  gameHud('<span>⛽ ' + A('Fuel', 'الوقود') + ' <b>' + Math.round(s.fuel) + '%</b></span><span>🧭 ' + A('Speed', 'السرعة') + ' <b class="' + (speed < 0.6 ? 'ok' : 'bad') + '">' + speed.toFixed(2) + '</b></span><span>🎯 ' + A('Height gap', 'فرق الارتفاع') + ' <b>' + Math.round(Math.abs(s.y - 200)) + '</b></span><span>⏱ ' + s.t.toFixed(1) + 's</span>');
}

function initDebris() {
  const s = { x: 120, y: 200, lives: 3, t: 0, score: 0, rocks: [], tanks: [], hit: 0, done: false, stars: [] };
  for (let i = 0; i < 80; i++) s.stars.push([Math.random() * 720, Math.random() * 400, Math.random() * 1.5 + 0.3]);
  return s;
}
function stepDebris(ctx, s) {
  const k = GAME.keys, sp = 4;
  if (!s.done) {
    s.t += 1 / 60;
    if (k.up) s.y -= sp; if (k.down) s.y += sp; if (k.left) s.x -= sp; if (k.right) s.x += sp;
    s.x = Math.max(20, Math.min(700, s.x)); s.y = Math.max(20, Math.min(380, s.y));
    const level = 1 + s.t / 15;
    if (Math.random() < 0.025 * level) s.rocks.push({ x: 740, y: Math.random() * 380 + 10, r: 8 + Math.random() * 14, v: 2.5 + Math.random() * 2 * level, a: Math.random() * 6 });
    if (Math.random() < 0.008) s.tanks.push({ x: 740, y: Math.random() * 360 + 20, v: 2.5 });
    s.rocks.forEach((r) => { r.x -= r.v; r.a += 0.05; });
    s.tanks.forEach((t) => { t.x -= t.v; });
    s.rocks = s.rocks.filter((r) => {
      if (Math.hypot(r.x - s.x, r.y - s.y) < r.r + 16 && s.hit <= 0) { s.lives--; s.hit = 60; return false; }
      return r.x > -30;
    });
    s.tanks = s.tanks.filter((t) => { if (Math.hypot(t.x - s.x, t.y - s.y) < 26) { s.score += 50; return false; } return t.x > -20; });
    s.hit--;
    s.score += 1 / 6;
    if (s.lives <= 0) {
      s.done = true;
      const score = Math.round(s.score);
      const rec = saveGameScore('debris', score);
      gameOverlay('<div><h2>🧑‍🚀 ' + A('Spacewalk over', 'انتهى السير في الفضاء') + '</h2><p class="small">' + A('Score', 'النتيجة') + ': ' + score + (rec ? ' · ' + A('New best!', 'رقم قياسي جديد!') : '') + ' · ' + s.t.toFixed(0) + 's</p><p class="small">' + A('Even a tiny fleck of paint can hit like a bullet at orbital speed. That is why debris is tracked.', 'حتى قطعة طلاء صغيرة قد تضرب كالرصاصة بسرعة المدار، ولهذا يتم تتبع الحطام.') + '</p><button type="button" class="btn btn-gold" data-action="game-start">' + A('Play again', 'العب مجدداً') + '</button></div>');
    }
  }
  ctx.fillStyle = '#0B0826'; ctx.fillRect(0, 0, 720, 400);
  s.stars.forEach((st) => { st[0] -= st[2] * 0.6; if (st[0] < 0) st[0] = 720; ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillRect(st[0], st[1], st[2], st[2]); });
  // Earth glow at the bottom
  const grd = ctx.createRadialGradient(360, 900, 400, 360, 900, 560); grd.addColorStop(0, '#2B6CB0'); grd.addColorStop(1, 'rgba(43,108,176,0)'); ctx.fillStyle = grd; ctx.fillRect(0, 300, 720, 100);
  s.tanks.forEach((t) => { ctx.fillStyle = '#53E3A6'; ctx.fillRect(t.x - 7, t.y - 12, 14, 24); ctx.fillStyle = '#0B0826'; ctx.font = 'bold 11px sans-serif'; ctx.fillText('O2', t.x - 7, t.y + 4); });
  s.rocks.forEach((r) => { ctx.save(); ctx.translate(r.x, r.y); ctx.rotate(r.a); ctx.fillStyle = '#8E86B5'; ctx.beginPath(); ctx.moveTo(-r.r, 0); ctx.lineTo(-r.r * 0.3, -r.r); ctx.lineTo(r.r, -r.r * 0.4); ctx.lineTo(r.r * 0.7, r.r * 0.8); ctx.lineTo(-r.r * 0.4, r.r); ctx.closePath(); ctx.fill(); ctx.restore(); });
  // astronaut
  if (!(s.hit > 0 && Math.floor(s.hit / 6) % 2)) {
    ctx.save(); ctx.translate(s.x, s.y);
    ctx.fillStyle = '#F4F1FF'; ctx.beginPath(); ctx.arc(0, -8, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5B8DEF'; ctx.beginPath(); ctx.ellipse(2, -8, 7, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#F4F1FF'; ctx.fillRect(-9, 2, 18, 16); ctx.fillRect(-14, 4, 5, 12); ctx.fillRect(9, 4, 5, 12);
    ctx.fillStyle = '#DCD6F7'; ctx.fillRect(-8, 18, 6, 8); ctx.fillRect(2, 18, 6, 8);
    ctx.restore();
  }
  gameHud('<span>❤️ ' + A('Lives', 'الأرواح') + ' <b>' + Math.max(0, s.lives) + '</b></span><span>⭐ ' + A('Score', 'النتيجة') + ' <b>' + Math.round(s.score) + '</b></span><span>⏱ ' + s.t.toFixed(0) + 's</span>');
}

function runGame() {
  const c = document.getElementById('game-canvas');
  if (!c || !GAME.state) { stopGame(); return; }
  const ctx = c.getContext('2d');
  (GAME.id === 'docking' ? stepDocking : stepDebris)(ctx, GAME.state);
  GAME.raf = requestAnimationFrame(runGame);
}
function gameStart() {
  if (GAME.raf) cancelAnimationFrame(GAME.raf);
  GAME.state = GAME.id === 'docking' ? initDocking() : initDebris();
  gameOverlay('');
  GAME.raf = requestAnimationFrame(runGame);
}
// Called by render() after every page is drawn
function academyAfterRender(area, page, parts) {
  stopGame();
  if (area === 'general' && page === 'game') {
    GAME.id = parts[2] === 'debris' ? 'debris' : 'docking';
    const c = document.getElementById('game-canvas');
    if (c) { GAME.state = GAME.id === 'docking' ? initDocking() : initDebris(); GAME.state.done = true; (GAME.id === 'docking' ? stepDocking : stepDebris)(c.getContext('2d'), GAME.state); GAME.state = null; startOverlay(GAME.id); }
    document.querySelectorAll('[data-thrust]').forEach((b) => {
      const dir = b.dataset.thrust;
      const on = (e) => { e.preventDefault(); GAME.keys[dir] = true; };
      const off = () => { GAME.keys[dir] = false; };
      b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off);
    });
  }
}
const KEYMAP = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right', W: 'up', S: 'down', A: 'left', D: 'right' };
document.addEventListener('keydown', (e) => { if (!document.getElementById('game-canvas') || e.target.tagName === 'INPUT') return; const d = KEYMAP[e.key]; if (d) { GAME.keys[d] = true; e.preventDefault(); } });
document.addEventListener('keyup', (e) => { const d = KEYMAP[e.key]; if (d) GAME.keys[d] = false; });
