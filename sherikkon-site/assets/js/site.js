/* Sherikkon — поведение всех страниц: три языка, биографии команды, телефоны, которые копируются мышью, заявка. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const store = { get(k){ try { return localStorage.getItem(k); } catch(e){ return null; } }, set(k,v){ try { localStorage.setItem(k,v); } catch(e){} } };
const DESK = matchMedia('(hover: hover) and (pointer: fine)');   // мышь: телефон копируется; на тач-экране — обычный звонок
const NARROW = matchMedia('(max-width: 900px)');
const COPY = () => DESK.matches && !NARROW.matches;   // копируем только на широком экране с мышью; в телефонной вёрстке номер всегда открывает звонилку (решение клиента 11 декабря 2026)
const PHONE = matchMedia('(max-width: 900px)').matches;   // телефон: фон статичный (размытый знак на синем, рисует CSS), живые картины не строятся (решение клиента 11 декабря 2026)

/* ================= тексты на трёх языках (тексты клиента, без изменений) ================= */
const I18N = {
ru: {
  _title:'Консалтинг и Тренинги для Бизнеса | Sherikkon Consulting',
  _desc:'Профессиональные услуги консалтинга, корпоративные тренинги и разработку бизнес-стратегий для бизнеса. Работаем на узб, рус, тадж, анг языках',
  skip:'Перейти к содержимому', 'nav.menu':'Меню', 'bio.close':'Закрыть',
  'nav.home':'Главная','nav.about':'О нас','nav.services':'Услуги','nav.projects':'Проекты','nav.contacts':'Контакты','nav.apply':'Заявка','nav.lead':'Оставить заявку','sv.h1':'Услуги для роста вашего бизнеса','sv.intro':'Мы предлагаем консультации и разработку бизнес-стратегий, корпоративные тренинги, а также помощь в управлении и оптимизации бизнес-процессов для достижения максимальной эффективности и роста.','ui.allsvc':'Все услуги','ui.moreprj':'Посмотреть больше проектов','ui.readmore':'Узнать подробнее','pr.1u':'https://sherikkon.uz/%d0%b2%d0%be%d1%81%d0%bf%d0%b8%d1%82%d0%b0%d0%bd%d0%b8%d0%b5-%d0%bf%d0%be%d0%ba%d0%be%d0%bb%d0%b5%d0%bd%d0%b8%d1%8f-%d0%b0%d0%bb%d1%8c%d1%84%d0%b0-%d0%bf%d0%be%d0%bd%d0%b8%d0%bc%d0%b0%d0%bd%d0%b8/','pr.2u':'https://sherikkon.uz/%d1%86%d0%b5%d0%bd%d0%bd%d0%be%d1%81%d1%82%d0%b8-%d0%bd%d0%b0-%d1%80%d0%b0%d0%b1%d0%be%d1%87%d0%b5%d0%bc-%d0%bc%d0%b5%d1%81%d1%82%d0%b5/','pr.3u':'https://sherikkon.uz/sherikkon-consulting-%d0%bf%d1%80%d0%be%d0%b2%d0%b5%d0%bb%d0%b0-%d1%82%d1%80%d0%b5%d0%bd%d0%b8%d0%bd%d0%b3%d0%b8-%d0%bf%d0%be-%d1%81%d0%be%d0%b7%d0%b4%d0%b0%d0%bd%d0%b8%d1%8e-%d0%be%d0%b2%d0%b8%d0%ba/','pr.4u':'https://sherikkon.uz/%d0%b2-%d1%80%d0%b0%d0%bc%d0%ba%d0%b0%d1%85-%d0%bf%d1%80%d0%be%d0%b5%d0%ba%d1%82%d0%b0-%d0%bf%d1%80%d0%be%d0%be%d0%bd-sherikkon-consulting-%d0%b2-%d1%81%d0%b5%d0%bd%d1%82%d1%8f%d0%b1%d1%80%d0%b5/','pr.5u':'https://sherikkon.uz/%d1%82%d1%80%d0%b5%d0%bd%d0%b8%d0%bd%d0%b3-%d0%b4%d0%bb%d1%8f-%d0%bf%d1%80%d0%b5%d0%b4%d1%81%d1%82%d0%b0%d0%b2%d0%b8%d1%82%d0%b5%d0%bb%d0%b5%d0%b9-%d0%b1%d0%b8%d0%b7%d0%bd%d0%b5%d1%81-%d0%b0%d1%81/','pr.6u':'https://sherikkon.uz/%d1%82%d1%80%d0%b5%d0%bd%d0%b8%d0%bd%d0%b3-%d0%b4%d0%bb%d1%8f-%d0%bf%d1%80%d0%b5%d0%b4%d1%81%d1%82%d0%b0%d0%b2%d0%b8%d1%82%d0%b5%d0%bb%d0%b5%d0%b9-%d1%81%d0%b5%d0%ba%d1%82%d0%be%d1%80%d0%b0-%d1%82/','pr.7u':'https://sherikkon.uz/%d1%82%d1%80%d0%b5%d0%bd%d0%b8%d0%bd%d0%b3-%d0%bf%d0%be-%d0%bf%d1%80%d0%be%d1%84%d0%b5%d1%81%d1%81%d0%b8%d0%be%d0%bd%d0%b0%d0%bb%d1%8c%d0%bd%d0%be%d0%bc%d1%83-%d1%80%d0%b0%d0%b7%d0%b2%d0%b8%d1%82/','tel.copy':'Скопировать','tel.copied':'Номер скопирован','ui.more':'Подробнее','ui.less':'Свернуть',
  'h.t1':'10+ лет опыта работы с малым и средним бизнесом','h.s1':'Обеспечьте стабильный рост и эффективность вашего бизнеса благодаря нашему опыту и профессионализму',
  'h.t4':'Начните развитие вашего бизнеса с бесплатной консультации','h.cta':'Получить бесплатную консультацию',
  'p.h':'Стремитесь вывести бизнес на новый уровень, но не знаете с чего начать?','p.lede':'Если у вас нет четкого плана, это может привести к серьёзным проблемам:',
  'p.1':'Доходы остаются на месте или начинают падать.','p.2':'Вы теряете драгоценное время, пробуя стратегии, которые не дают результата.','p.3':'Вместо оптимизации бизнес-процессов, вы погружаетесь в хаос и неуверенность.',
  'p.foot':'Это ведет к бессонным ночам, стрессу и чувству подавленности. Мы понимаем, что вы не хотите этого для себя.',
  'x.h':'Наше решение','x.p':'Sherikkon Consulting уже помог более 50 бизнесам найти четкий план для роста и стабильности доходов. Этот план сработает и для вас.',
  'x.b1':'Индивидуальный анализ ваших бизнес-процессов','x.b2':'Разработка стратегии роста, адаптированной под ваши цели','x.b3':'Практическая поддержка на каждом этапе внедрения',
  'x.rh':'Результаты, которые вы получите','x.hrs':'ч',
  'x.r1':'Увеличение доходов на 25% в первые 6 месяцев сотрудничества','x.r2':'Оптимизация бизнес-процессов, что сэкономит вам до 20 часов в неделю','x.r3':'Повышение эффективности команды через специализированные тренинги','x.r4':'Снижение уровня стресса и улучшение качества жизни владельца бизнеса',
  'cs.h':'Бесплатная консультация от экспертов','cs.sub':'Ваша выгода:','cs.1':'Комплексный анализ бизнеса','cs.2':'Разработка стратегии роста','cs.3':'Поддержка в реализации планов',
  'cs.call':'Позвоните или оставьте номер телефона и мы с вами свяжемся',
  'sv.h':'Партнёрство для вашего успеха','sv.p':'Мы предлагаем проверенные инструменты и богатый опыт, чтобы сопровождать ваш бизнес на пути к успеху.',
  'sv.1t':'Тренинги','sv.1s':'Развивайте ваш бизнес с нашей помощью. Мы разрабатываем стратегические программы и обучаем персонал важным soft skills для повышения эффективности.',
  'sv.1d':'Мы предоставляем открытые и закрытые (корпоративные) тренинги для представителей малого и среднего бизнеса. Если Вы хотите повысить эффективность работы вашей компании, выстроить бизнес стратегию и процессы, обучить персонал мягким навыкам (soft skills), мы поможем Вам в этом. Мы можем разработать под Вас тренинги с практическим методом обучения, чтобы Вы, как предприниматель, стали более успешным.',
  'sv.1g':'Формирование команды|Деловое общение|Навыки управления (делегирование, проведение совещаний, «мягкие» навыки)|Управление временем и эффективность|Постановка целей и разработка стратегии|Бизнес, ориентированный на результат|Корпоративная культура, видение, миссия,|Развитие личности|Английский деловой язык|Работа и путешествия на международном уровне (кросс-культура, ожидания, лучшие практики)',
  'sv.2t':'Коучинг','sv.2s':'Индивидуальная поддержка: от постановки целей до их достижения. Консультации и ресурсы для роста.',
  'sv.2d':'Мы можем консультировать вас в тех областях, в которых вы чувствуете, что «застряли» в своём продвижении. Поможем разработать для вас шаги по улучшению бизнеса и познакомить вас с ресурсами для корпоративного развития и личностного роста. Мы также поможем вам построить долгосрочные цели для вашей компании и вашей команды.',
  'sv.2g':'Индивидуальные и групповые или командные|Ретриты|План личного развития',
  'sv.3t':'Оценка бизнеса','sv.3s':'Комплексный анализ вашего бизнеса с разработкой планов по улучшению ключевых показателей.',
  'sv.3d':'Мы изучим все бизнес-процессы вашей компании и оценим сегодняшнюю ситуацию. Мы предложим вам стратегию развития вашей компании, т.е. из старого к новому. Поможем улучшить те области вашего бизнеса, которые наиболее критичны. На данном этапе мы задаём много вопросов и собираем информацию с помощью специальных инструментов.',
  'sv.3g':'Производительность|Технико-экономические обоснования|Удовлетворенность сотрудников|Отношения с клиентами',
  'sv.4t':'Спикеры и презентации','sv.4s':'Профессиональные презентации и семинары с разнообразными темами и форматами для вашего бизнеса.',
  'sv.4d':'Мы предлагаем презентации и семинары, проводимые экспертами-инструкторами. Тематически они могут быть разнообразными и проводиться на открытых форумах или в частном порядке, по приглашениям. Многие наши тренинги также могут быть представлены в виде обучающего курса по наделению участниками тренинга навыков, тематического обзора бизнес-проблемы, презентаций, докладов или разбора кейсов.',
  'sv.4g':'Bootstrap и Start-up|Решение проблем и принятие решений|Делегирование полномочий и организационная структура|Разрешение конфликтов|Эмоциональный интеллект|Формирование команды|Создание сетей и взаимоотношения с клиентами|Деловой английский и международное развитие',
  'sv.rh':'Результаты','sv.r':'Слышали ли вы поговорку «результаты могут быть разными»? Возможно, она звучит неутешительно, но в зависимости от контекста может быть очень полезной. Большинство из нас в какой-то момент пытались найти идеальное решение в той или иной ситуации. Очень редко «идеальное» решение приводило к тем результатам, которые мы ожидали, но оно помогало нам двигаться в правильном направлении. Вместе с вами мы поможем вам сориентироваться и внести коррективы, чтобы не отвлекаться от поставленных целей.',
  'ab.h':'Консалтинг для малого и среднего бизнеса','ab.p':'Наша команда предлагает поддержку вашему бизнесу, используя мультикультурный подход и богатый опыт работы с международными проектами. Мы объединяем лучшие практики Запада и Востока, адаптируя их под потребности вашего бизнеса. Мы говорим на узбекском, русском, таджикском и английском языках, что позволяет нам эффективно взаимодействовать с клиентами из разных стран и культур.',
  'tm.h':'Сила в единстве: наша команда','tm.p':'Люди, вдохновленные врагами и мудрецами, работающие вместе ради вашего успеха.',
  'bio.e':'Опыт','bio.ed':'Образование','bio.p':'Страсть',
  't.1n':'Фархад Джаббаров','t.1r':'Директор','t.1m':'Узнать больше о Фархаде',
  't.1e':'Получив степень MBA в Лейпцигском университете в 2014 году, Фархад вернулся в Узбекистан, чтобы работать в сфере развития малого и среднего бизнеса. Он выполнял консалтинговые проекты и тренинги для ПРООН, ЕБРР, ВБ, а также для различных МСП. Его специализация — бизнес-стратегия, инновации и развитие.',
  't.1ed':'BSc Economics, M.B.A.','t.1p':'Я страстно желаю привнести инновации, изменения и подъем в бизнес компании и ее руководство. Когда я вижу, как растет потенциал бизнеса, мне хочется сделать еще больше.',
  't.2n':'Даниил Одендаал','t.2r':'Управляющий партнер','t.2m':'Узнать больше о Данииле',
  't.2e':'Родом из США, Дэни живет и работает в Узбекистане с 2005 года. Он участвовал в различных проектах по развитию, тренингах для организаций и консультационных услугах. С 2012 года он помог открыть три бизнеса в сфере услуг.',
  't.2ed':'B.A. Psychology, M.A. Clinical Psychology','t.2p':'Я страстно желаю видеть, как бизнес становится успешным, но невозможно управлять бизнесом без людей. Поэтому больше всего меня мотивирует видеть, как люди растут, как индивидуально, так и в сообществе.',
  't.3n':'Алишер Хамракулов','t.3r':'Финансовый консультант','t.3m':'Узнать больше о Алишере',
  't.3e':'У него большой опыт работы в банковской сфере, производстве и финансовом менеджменте. Алишер оказывает услуги по управлению финансами, повышению финансовой грамотности и финансовому моделированию для детского бизнеса. Проводит финансовую оценку и управленческий учет.',
  't.3ed':'Изучал финансовое управление в Самаркандском Кооперативном Институте. В магистратуре Ташкентской Банковско-Финансовой Академии среднего банковского дела.','t.3p':'Служение обществу посредством управления финансовым порядком для малых и средних предприятий (МСП).',
  't.4n':'Мастура Тагаева','t.4r':'Бухгалтер','t.4m':'Узнать больше о Мастуре',
  't.4e':'Имеет обширный опыт работы в различных проектах с акцентом на международный бизнес, международный маркетинг, женское предпринимательство и моделирование управления проектами. Разрабатывала стратегии маркетинга и продаж для местных малых и средних предприятий (например, бренд Lalaku). Кроме того, она организовала несколько B2B-встреч местных предпринимателей с представителями малого и среднего бизнеса в Германии.',
  't.4ed':'С отличием окончила Ташкентский Государственный Университет Востоковедения. На магистратуре училась в Ташкентском Экономическом Университете (программа М.В.А.).','t.4p':'Обучение предпринимателей и повышение их потенциала через проактивный подход к созданию деловых возможностей и их реализации.',
  'dr.h':'Наша направленность','dr.p':'Наша цель, наше видение и наши принципы, формирующие основу нашей работы и роста.',
  'dr.1t':'Видение','dr.1d':'Работая как команда профессионалов, мы предлагаем услуги юридическим и физическим лицам, стремясь занять лидирующие позиции на рынке Узбекистана и за рубежом, помогая в этом другим.',
  'dr.2t':'Миссия','dr.2d':'Шаг за шагом, благодаря профессионализму, ответственности и стремлению сделать все возможное, мы стараемся найти оптимальные решения для каждого бизнеса и вывести его на новый уровень.',
  'dr.3t':'Ценности','dr.3d':'Открытость в отношениях с клиентами; профессионализм; постоянное желание совершенствоваться и делиться опытом с членами команды; готовность проявлять ответственность во всех действиях; соблюдение этических норм и стандартов; понимание того, что вместе мы сильнее.',
  'rs.h':'3 причины','rs.p':'По которым мы увлечены консалтингом',
  'rs.1':'Конечно, мы тоже хотим иметь успешный бизнес и зарабатывать на жизнь, но подумайте о нас как о врачах, которые занимаются медициной не из-за денег, которые они могут заработать, а из-за удовлетворения, которое они получают, видя, как их пациенты живут полной жизнью. Точно так же, как мы должны жить полной жизнью, наша карьера и бизнес должны быть здоровыми и процветающими.',
  'rs.2':'Вторая причина заключается в том, что нам нравится решать сложные задачи. Кому-то нравятся головоломки, кто-то чинит электронику или занимается садоводством. Нам же нравится помогать компаниям и частным лицам делать шаги к большему успеху.',
  'rs.3':'В-третьих, когда бизнес хорошо работает в наших сообществах, мы все выигрываем. Предприятия — это как вены, по которым течет жизнь в наших городах. Эта жизнь повышает наш уровень жизни, уровень занятости и потенциал роста. Именно поэтому мы не считаем зарабатывание денег главным приоритетом бизнеса. Напротив, мы стремимся к улучшению наших сообществ и качества жизни, чтобы оставить наследие для будущих поколений.',
  'pr.h':'Проекты компании','pr.p':'Мы успешно реализовали проекты, направленные на повышение эффективности бизнеса, проведение корпоративных тренингов и улучшение управления бизнесом для компаний малого и среднего сектора.',
  'pr.1':'Воспитание поколения Альфа: Понимание психологических и социальных потребностей наших учеников».','pr.2':'Ценности на рабочем месте','pr.3':'Sherikkon Consulting провела тренинги по созданию ОВиК-бизнеса для женщин-предпринимательниц Узбекистана',
  'pr.4':'Тренинги для предпринимателей в области ОВиК в рамках проекта ПРООН','pr.5':'Тренинг для представителей бизнес-ассоциаций в рамках проекта ЕС DCFTA','pr.6':'Тренинг для представителей сектора туризма в рамках проекта ICHF ЕБРР','pr.7':'Тренинг по профессиональному развитию учителей и сотрудников школ',
  'ct.h':'Ваш уникальный путь к успеху','ct.p':'Давайте вместе создадим стратегию, чтобы достичь ваших целей. Нажмите, чтобы связаться с нами сейчас!',
  'f.name':'ФИО *','f.phone':'Номер телефона *','f.email':'Email *','f.send':'Отправить',
  'ci.h':'Давайте обсудим, как вывести ваш бизнес на новый уровень!','ci.p':'Свяжитесь с нами для получения профессиональной поддержки, консультаций и тренингов. Мы готовы помочь вам расти и развиваться.',
  'ci.addrH':'Адрес','ci.addr':'Ташкент, Чиланзарский район, массив Чиланзар, квартал Ц, 28А','ci.map':'Посмотреть на карте',
  'ci.telH':'Телефон','ci.mob':'Мобильный','ci.tel1':'+998 99 805 3420','ci.tel2':'+998 90 175 3420',
  'ci.hoursH':'График работы','ci.d1':'Понедельник- Пятница','ci.h1':'09:00 — 18:00','ci.d2':'Суббота — Воскресенье','ci.h2':'Выходной',
  'ci.emailH':'Email','ci.office':'Главный офис',
  'ft.copy':'© 2020-2024 | Дизайн сделан Sherikkon Consulting'
},
en: {
  _title:'Consulting and Training for Business | Sherikkon Consulting',
  _desc:'Professional consulting services, corporate trainings and development of business strategies for business. We work in Uz, Rus, Tajik and Eng',
  skip:'Skip to content', 'nav.menu':'Menu', 'bio.close':'Close',
  'nav.home':'Home','nav.about':'About us','nav.services':'Services','nav.projects':'Projects','nav.contacts':'Contacts','nav.apply':'Request','nav.lead':'Leave a request','sv.h1':'Services to grow your business','sv.intro':'We offer consulting and business strategy development, corporate training, and assistance in managing and optimizing business processes to maximize efficiency and growth.','ui.allsvc':'All services','ui.moreprj':'View more projects','ui.readmore':'Read more','pr.1u':'https://sherikkon.uz/en/posts_en/educating-the-alpha-generation-understanding-the-psychological-and-social-needs-of-our-students/','pr.2u':'https://sherikkon.uz/en/posts_en/values-in-the-workplace/','pr.3u':'https://sherikkon.uz/en/posts_en/sherikkon-consulting-conducted-trainings-on-creating-hvac-business-for-women-entrepreneurs-in-uzbekistan/','pr.4u':'https://sherikkon.uz/en/posts_en/within-the-framework-of-the-undp-project-sherikkon-consulting-conducted-a-series-of-trainings-in-september-october-2024/','pr.5u':'https://sherikkon.uz/en/posts_en/training-for-representatives-of-business-associations-within-the-framework-of-the-eu-dcfta-project/','pr.6u':'https://sherikkon.uz/en/posts_en/training-on-professional-development-of-teachers-and-school-staff-2/','pr.7u':'https://sherikkon.uz/en/posts_en/training-on-professional-development-of-teachers-and-school-staff/','tel.copy':'Copy','tel.copied':'Number copied','ui.more':'Read more','ui.less':'Show less',
  'h.t1':'10+ years of experience working with small and medium-sized businesses','h.s1':'Ensure stable growth and efficiency for your business with our experience and professionalism.',
  'h.t4':'Start developing your business with a free consultation','h.cta':'Start',
  'p.h':'Struggling to take your business to the next level but don’t know where to start?','p.lede':'Without a clear plan, this can quickly turn into a real challenge:',
  'p.1':'Your revenues stay flat or, even worse, start to decline.','p.2':'You waste valuable time chasing strategies that don’t deliver results.','p.3':'Instead of optimizing business processes, you find yourself overwhelmed and lost.',
  'p.foot':'This leads to sleepless nights, stress, and a constant feeling of frustration. We know that’s not what you want for yourself.',
  'x.h':'Our Solution','x.p':'Sherikkon Consulting has already helped over 50 businesses find a clear plan for growth and income stability. This plan will work for you too.',
  'x.b1':'Individual analysis of your business processes','x.b2':'Development of a growth strategy tailored to your goals','x.b3':'Practical support at every stage of implementation',
  'x.rh':'Results You Will Achieve','x.hrs':'h',
  'x.r1':'Increase in revenue by 25% in the first 6 months of cooperation','x.r2':'Optimization of business processes, saving you up to 20 hours per week','x.r3':'Improvement of team efficiency through specialized training','x.r4':'Reduction of stress levels and improvement in the quality of life for the business owner',
  'cs.h':'Free Consultation from Experts','cs.sub':'Your Benefits:','cs.1':'Comprehensive business analysis','cs.2':'Development of a growth strategy','cs.3':'Support in implementing plans',
  'cs.call':'Call us or leave your phone number, and we will get in touch with you.',
  'sv.h':'Partnerships for your success','sv.p':'We offer proven tools and a wealth of experience to accompany your business on the road to success.',
  'sv.1t':'Training','sv.1s':'Grow your business with our help. We develop strategic programs and train staff in important soft skills to improve efficiency.',
  'sv.1d':'We offer open and closed (corporate) training sessions for small and medium-sized business representatives. If you want to enhance your company’s efficiency, develop business strategies and processes, and train your staff in soft skills, we can assist you. We can tailor training sessions with practical learning methods to help you, as an entrepreneur, become more successful.',
  'sv.1g':'Team Building|Business Communication|Management Skills (Delegation, Meeting Facilitation, Soft Skills)|Time Management and Efficiency|Goal Setting and Strategy Development|Results-Oriented Business|Corporate Culture, Vision, Mission|Personal Development|Business English Language|International Work and Travel (Cross-Cultural, Expectations, Best Practices)',
  'sv.2t':'Coaching','sv.2s':'Individualized support: from setting goals to achieving them. Advice and resources for growth.',
  'sv.2d':'We can provide consultation in areas where you feel stuck in your progress. We’ll assist in developing steps to improve your business and introduce you to resources for corporate development and personal growth. Additionally, we can help you establish long-term goals for your company and your team.',
  'sv.2g':'Individual and group or team|Retreats|Personal development plan',
  'sv.3t':'Business Assessment','sv.3s':'A comprehensive analysis of your business with the development of plans to improve key metrics.',
  'sv.3d':'We will study all your company’s business processes and assess the current situation. We will offer you a strategy for the development of your company, i.e. from old to new. We will help you improve the areas of your business that are most critical. At this stage, we ask a lot of questions and gather information using special tools.',
  'sv.3g':'Performance|Feasibility studies|Employee satisfaction|Customer relations',
  'sv.4t':'Speakers and Presentations','sv.4s':'Professional presentations and seminars with a variety of topics and formats for your business.',
  'sv.4d':'We offer presentations and seminars by expert trainers. These can be thematically diverse and can be held in public forums or privately, by invitation. Many of our trainings can also be presented as a skills training course, a topical overview of a business problem, presentations, reports or case studies.',
  'sv.4g':'Bootstrap and Start-up|Problem solving and decision making|Delegation of Authority and Organizational Structure|Conflict Resolution|Emotional Intelligence|Team Building|Networking and Customer Relationships|Business English and International Development',
  'sv.rh':'Results','sv.r':'Have you heard the saying “results can vary”? It may sound disappointing, but depending on the context it can be very useful. Most of us have at some point tried to find the perfect solution to a situation. Very rarely has the “perfect” solution led to the results we expected, but it has helped us move in the right direction. Together with you, we can help you navigate and make adjustments to stay focused on your goals.',
  'ab.h':'Consulting for small and medium-sized businesses','ab.p':'Our team offers support to your business using a multicultural approach and a wealth of experience with international projects. We combine the best practices of the West and the East, adapting them to your business needs. We speak Uzbek, Russian, Tajik and English, which allows us to interact effectively with clients from different countries and cultures.',
  'tm.h':'Strength in Unity: Our Team','tm.p':'People inspired by foes and sages, working together for your success.',
  'bio.e':'Experience','bio.ed':'Education','bio.p':'Passion',
  't.1n':'Farkhad Djabbarov','t.1r':'Director','t.1m':'To learn more about Farkhad',
  't.1e':'After obtaining an MBA degree from Leipzig University in 2014, Farkhad returned to Uzbekistan to work in the field of small and medium-sized business development. He carried out consulting projects and training for UNDP, EBRD, WB, as well as various SMEs. His expertise lies in business strategy, innovation, and development.',
  't.1ed':'BSc Economics, M.B.A.','t.1p':'I am passionately driven to bring innovation, change, and growth to a company’s business and its leadership. When I see the potential of a business grow, I am motivated to do even more.',
  't.2n':'Daniel Odendaal','t.2r':'Managing Partner','t.2m':'To learn more about Daniel',
  't.2e':'Originally from the USA, Daniel has been living and working in Uzbekistan since 2005. He has been involved in various development projects, organizational training, and consulting services. Since 2012, he has helped to open three businesses in the service sector.',
  't.2ed':'B.A. Psychology, M.A. Clinical Psychology','t.2p':'I am passionately driven to see businesses succeed, but managing a business is impossible without people. Therefore, what motivates me most is seeing people grow, both individually and as a community.',
  't.3n':'Alisher Khamrakulov','t.3r':'Financial Consultant','t.3m':'To learn more about Alisher',
  't.3e':'Alisher has extensive experience in the banking sector, manufacturing, and financial management. He provides services in financial management, financial literacy improvement, and financial modeling for children’s businesses. He conducts financial assessment and managerial accounting.',
  't.3ed':'Studied financial management at Samarkand Cooperative Institute. In the master’s program of the Tashkent Banking and Finance Academy, he studied middle banking affairs.','t.3p':'Serving society through managing financial order for small and medium-sized enterprises (SMEs).',
  't.4n':'Mastura Tagayeva','t.4r':'Marketing Consultant','t.4m':'To learn more about Mastura',
  't.4e':'She has extensive experience working on various projects with a focus on international business, international marketing, female entrepreneurship, and project management modeling. She developed marketing and sales strategies for local small and medium-sized enterprises (e.g., Lalaku brand). Additionally, she organized several B2B meetings for local entrepreneurs with representatives of small and medium-sized businesses in Germany.',
  't.4ed':'Graduated with honors from Tashkent State University of Oriental Studies. She pursued her master’s degree at the Tashkent University of Economics (M.B.A. program).','t.4p':'Training entrepreneurs and enhancing their potential through a proactive approach to creating and implementing business opportunities.',
  'dr.h':'Our Direction','dr.p':'Our goal, vision, and principles form the basis of our work and growth.',
  'dr.1t':'Vision','dr.1d':'As a team of professionals, we aim to provide services to both legal entities and individuals, striving to take leading positions in the market of Uzbekistan and abroad, while assisting others in doing so.',
  'dr.2t':'Mission','dr.2d':'Step by step, through professionalism, responsibility, and the desire to do our best, we endeavor to find optimal solutions for every business and take it to the next level.',
  'dr.3t':'Values','dr.3d':'Openness in client relationships; professionalism; continuous desire for improvement and sharing experience with team members; willingness to demonstrate responsibility in all actions; adherence to ethical norms and standards; understanding that together we are stronger.',
  'rs.h':'3 Reasons','rs.p':'We’re Enthusiastic About Consulting',
  'rs.1':'Of course, we also want to have a successful business and earn a living, but think of us as doctors who practice medicine not for the money they can make, but for the satisfaction they get from seeing their patients live full lives. Just as we must live fulfilling lives, our careers and businesses must be healthy and thriving.',
  'rs.2':'The second reason is that we enjoy solving complex problems. Some people like puzzles, some fix electronics, or engage in gardening. We, on the other hand, enjoy helping companies and individuals take steps towards greater success.',
  'rs.3':'Thirdly, when businesses thrive in our communities, we all win. Enterprises are like veins through which life flows in our cities. This life improves our standard of living, employment levels, and growth potential. That’s why we don’t consider making money the main priority of business. On the contrary, we strive to improve our communities and quality of life to leave a legacy for future generations.',
  'pr.h':'Company Projects','pr.p':'We have successfully implemented projects aimed at increasing business efficiency, conducting corporate trainings and improving business management for small and medium-sized companies.',
  'pr.1':'Educating the Alpha Generation: Understanding the psychological and social needs of our students.','pr.2':'Values in the Workplace','pr.3':'Sherikkon Consulting Conducted Trainings on Creating HVAC Business for Women Entrepreneurs in Uzbekistan',
  'pr.4':'Trainings for entrepreneurs in the HVAC sector within the framework of the UNDP project','pr.5':'Training for representatives of business associations within the framework of the EU DCFTA project','pr.6':'Training on professional development of teachers and school staff','pr.7':'Training for tourism sector representatives within the framework of the EBRD ICHF project',
  'ct.h':'Your Unique Path to Success','ct.p':'Let’s create a strategy together to achieve your goals. Click to contact us now!',
  'f.name':'Name *','f.phone':'Phone number *','f.email':'Email *','f.send':'Subscribe',
  'ci.h':'Let’s discuss how to take your business to the next level!','ci.p':'Contact us for professional support, advice and training. We are ready to help you grow and develop.',
  'ci.addrH':'Address','ci.addr':'Tashkent, Chilanzar district, Chilanzar massif, block C, 28A','ci.map':'View map',
  'ci.telH':'Telephone','ci.mob':'Mobile','ci.tel1':'+998 99 805 3420','ci.tel2':'+998 90 175 34 20',
  'ci.hoursH':'Office Hours','ci.d1':'Monday – Friday','ci.h1':'10:00 – 18:00','ci.d2':'Satturday – Sunday','ci.h2':'Weekend',
  'ci.emailH':'Email','ci.office':'Office',
  'ft.copy':'© 2020-2026 | Website create with love Sherikkon Consulting'
},
uz: {
  _title:'Biznes uchun konsalting va treninglar / Sherikkon konsalting',
  _desc:'Professional konsalting xizmatlari, korporativ treninglar va biznes uchun biznes strategiyasini ishlab chiqish. Biz o\'zbek, rus, toj, ang tillarida ishlaymiz',
  skip:'Asosiy qismga oʻtish', 'nav.menu':'Menyu', 'bio.close':'Yopish',
  'nav.home':'Asosiy','nav.about':'Biz','nav.services':'Xizmatlar','nav.projects':'Loyihalar','nav.contacts':'Kontaktlar','nav.apply':'Ariza','nav.lead':'Ariza qoldirish','sv.h1':'Biznesingizni rivojlantirish uchun xizmatlar','sv.intro':'Biz maslahat va biznes strategiyasini ishlab chiqish, korporativ treninglar va maksimal samaradorlik va o’sishga erishish uchun biznes jarayonlarini boshqarish va optimallashtirishda yordam berishni taklif qilamiz.','ui.allsvc':'Barcha xizmatlar','ui.moreprj':'Ko’proq proktlarni ko’ring','ui.readmore':'Batafsil ma’lumot','pr.1u':'https://sherikkon.uz/uz/posts_uz/alfa-avlodini-tarbiyalash-talabalarimizning-psixologik-va-ijtimoiy-ehtiyojlarini-tushunish/','pr.2u':'https://sherikkon.uz/uz/posts_uz/ish-joyidagi-qadriyatlar/','pr.3u':'https://sherikkon.uz/uz/posts_uz/sherikkon-consulting-o%ca%bbzbekiston-ayol-tadbirkorlari-uchun-ovoq-biznesini-yaratish-boyicha-treninglar-o%ca%bbtkazdi/','pr.4u':'https://sherikkon.uz/uz/posts_uz/bmttd-sharikon-consulting-loyihasi-doirasida-2024-yil-sentyabr-oktabr-oylarida-bir-qator-treninglar-otkazdi/','pr.5u':'https://sherikkon.uz/uz/posts_uz/oqituvchilar-va-maktab-xodimlarining-malakasini-oshirish-boyicha-trening/','pr.6u':'https://sherikkon.uz/uz/posts_uz/yettb-ichf-loyihasi-doirasida-turizm-sohasi-vakillari-uchun-trening/','pr.7u':'https://sherikkon.uz/uz/posts_uz/evropa-ittifoqining-dcfta-loyihasi-doirasida-biznes-birlashmalari-vakillari-uchun-trening/','tel.copy':'Nusxalash','tel.copied':'Raqam nusxalandi','ui.more':'Batafsil','ui.less':'Yig’ish',
  'h.t1':'10+ yillik kichik va o‘rta biznes bilan ishlash tajribasi','h.s1':'Biznesingiz uchun barqaror o‘sish va samaradorlikni bizning tajribamiz va professionallik orqali ta’minlang',
  'h.t4':'Biznesingizni rivojlantirishni bepul konsultatsiya bilan boshlang','h.cta':'Bepul maslahat oling',
  'p.h':'Biznesingizni yangi bosqichga olib chiqmoqchimisiz, ammo qayerdan boshlashni bilmayapsizmi?','p.lede':'Agar sizda aniq reja bo‘lmasa, bu tezda jiddiy muammoga aylanishi mumkin:',
  'p.1':'Daromadlar o‘z o‘rnida qoladi yoki undan ham yomoni, kamayadi.','p.2':'Siz qimmatli vaqtingizni natija bermaydigan strategiyalarni sinab ko‘rishga sarflaysiz.','p.3':'Biznes jarayonlarini optimallashtirish o‘rniga, o‘zingizni yo‘qotib qo‘yasiz.',
  'p.foot':'Bu esa uyqusiz tunlar, stress va doimiy tushkunlik hissiga olib keladi. Biz siz uchun bunday holatni istamaymiz.',
  'x.h':'Bizning Yeçimimiz','x.p':'Sherikkon Consulting allaqachon 50 dan ortiq bizneslarga o‘sish va daromad barqarorligini ta’minlash uchun aniq reja topishda yordam berdi. Ushbu reja siz uchun ham samarali bo‘ladi.',
  'x.b1':'Biznes jarayonlaringizni individual tahlil qilish','x.b2':'Maqsadingizga moslashtirilgan o‘sish strategiyasini ishlab chiqish','x.b3':'Joriy etishning har bir bosqichida amaliy qo‘llab-quvvatlash',
  'x.rh':'Siz Olgan Natijalar','x.hrs':'soat',
  'x.r1':'Hamkorlikning birinchi 6 oyi ichida daromadni 25% ga oshirish','x.r2':'Biznes jarayonlarini optimallashtirish, bu sizga haftasiga 20 soatgacha vaqt tejaydi','x.r3':'Maxsus treninglar orqali jamoa samaradorligini oshirish','x.r4':'Stress darajasini kamaytirish va biznes egasining hayot sifatini yaxshilash',
  'cs.h':'Mutaxassislarimizdan Bepul Konsultatsiya','cs.sub':'Sizning Foydangiz:','cs.1':'Biznesingizni kompleks tahlil qilish','cs.2':'O‘sish strategiyasini ishlab chiqish','cs.3':'Rejalarni amalga oshirishda qo‘llab-quvvatlash',
  'cs.call':'Bizga qo‘ng‘iroq qiling yoki telefon raqamingizni qoldiring, biz siz bilan bog‘lanamiz.',
  'sv.h':'Muvaffaqiyatingiz uchun hamkorlik','sv.p':'Biz sizning biznesingizni muvaffaqiyatga erishish yo’lida kuzatib borish uchun tasdiqlangan vositalar va boy tajribalarni taklif etamiz.',
  'sv.1t':'Treninglar','sv.1s':'Bizning yordamimiz bilan biznesingizni rivojlantiring. Biz strategik dasturlarni ishlab chiqamiz va xodimlarni samaradorlikni oshirish uchun muhim soft skills-ga o’rgatamiz.',
  'sv.1d':'Biz kichik va o’rta biznes vakillari uchun ochiq va yopiq (korporativ) treninglar o’tkazamiz. Agar siz kompaniyangiz samaradorligini oshirishni, biznes strategiyasi va jarayonlarini qurishni, xodimlarni yumshoq ko’nikmalarga (yumshoq ko’nikmalarga) o’rgatishni istasangiz, biz sizga bu borada yordam beramiz. Biz siz uchun amaliy o’qitish usullari bilan treninglar ishlab chiqishimiz mumkin, shunda siz tadbirkor sifatida yanada muvaffaqiyatli bo’lasiz.',
  'sv.1g':'Jamoani shakllantirish|Biznes aloqasi|Boshqaruv ko’nikmalari (delegatsiya, uchrashuvlar o’tkazish, «yumshoq» ko’nikmalar)|Vaqtni boshqarish va samaradorlik|Maqsadlarni belgilash va strategiyani ishlab chiqish|Natijalarga yo’naltirilgan biznes|Korporativ madaniyat, ko’rish, missiya|Shaxsiyatni rivojlantirish|Ingliz biznes tili|Xalqaro miqyosda ishlash va sayohat qilish (o’zaro madaniyat, umidlar, eng yaxshi amaliyotlar)',
  'sv.2t':'Murabbiylik','sv.2s':'Shaxsiy qo’llab-quvvatlash: maqsadlarni belgilashdan ularga erishishgacha. O’sish uchun maslahat va manbalar.',
  'sv.2d':'Biz sizga o’zingizni reklama qilishda «tiqilib qolgan» kabi his qiladigan sohalarda maslahat berishimiz mumkin. Biz sizga biznesni yaxshilash bo’yicha qadamlarni ishlab chiqishda yordam beramiz va sizni korporativ rivojlanish va shaxsiy o’sish uchun resurslar bilan tanishtiramiz. Shuningdek, biz sizga kompaniyangiz va jamoangiz uchun uzoq muddatli maqsadlarni yaratishda yordam beramiz.',
  'sv.2g':'Shaxsiy va guruh yoki jamoaviy|Ritmlar|Shaxsiy rivojlanish rejasi',
  'sv.3t':'Biznesni baholash','sv.3s':'Asosiy ko’rsatkichlarni yaxshilash rejalarini ishlab chiqish bilan biznesingizni har tomonlama tahlil qilish.',
  'sv.3d':'Biz sizning kompaniyangizning barcha biznes jarayonlarini ko’rib chiqamiz va bugungi vaziyatni baholaymiz. Biz sizga kompaniyangizni rivojlantirish strategiyasini taklif qilamiz, ya’ni.eskisidan yangisiga. Biz sizning biznesingizning eng muhim sohalarini yaxshilashga yordam beramiz. Ushbu bosqichda biz ko’plab savollar beramiz va maxsus vositalar yordamida ma’lumot to’playmiz.',
  'sv.3g':'Ishlash|Texnik-iqtisodiy asoslar|Xodimlarning qoniqishi|Mijozlar bilan munosabatlar',
  'sv.4t':'Ma’ruzachilar va taqdimotlar','sv.4s':'Sizning biznesingiz uchun turli mavzular va formatlarga ega professional taqdimotlar va seminarlar.',
  'sv.4d':'Biz mutaxassis o’qituvchilar tomonidan taqdim etilgan taqdimotlar va seminarlarni taklif qilamiz. Tematik jihatdan ular xilma-xil bo’lishi mumkin va ochiq forumlarda yoki taklifnomalarda xususiy ravishda o’tkazilishi mumkin. Bizning ko’plab treninglarimiz, shuningdek, trening ishtirokchilariga ko’nikmalarni berish, biznes muammolarini tematik ko’rib chiqish, taqdimotlar, ma’ruzalar yoki ishlarni tahlil qilish bo’yicha o’quv kursi shaklida taqdim etilishi mumkin.',
  'sv.4g':'Bootstrap-ni ishga tushirish|Muammolarni hal qilish va qaror qabul qilish|Vakolatlarni topshirish va tashkiliy tuzilma|Mojarolarni hal qilish|Hissiy aql|Jamoani shakllantirish|Tarmoq va mijozlar bilan munosabatlar|Biznes ingliz tili va xalqaro rivojlanish',
  'sv.rh':'Natijalar','sv.r':'«Natijalar boshqacha bo’lishi mumkin»degan so’zni eshitganmisiz? Ehtimol, bu umidsizlikka o’xshaydi, lekin kontekstga qarab juda foydali bo’lishi mumkin. Ko’pchiligimiz bir nuqtada u yoki bu vaziyatda mukammal yechim topishga harakat qildik. Juda kamdan-kam hollarda «mukammal» yechim biz kutgan natijalarga olib keldi, ammo bu bizga to’g’ri yo’nalishda harakat qilishimizga yordam berdi. Siz bilan biz sizni maqsadlaringizdan chalg’itmaslik uchun o’zingizni yo’naltirishga va tuzatishlar kiritishga yordam beramiz.',
  'ab.h':'Kichik va o’rta biznes uchun konsalting','ab.p':'Bizning jamoamiz ko’p madaniyatli yondashuv va xalqaro loyihalar bilan boy tajribadan foydalangan holda biznesingizni qo’llab-quvvatlaydi. Biz G’arb va Sharqning eng yaxshi amaliyotlarini birlashtiramiz, ularni sizning biznesingiz ehtiyojlariga moslashtiramiz. Biz o’zbek, rus, tojik va ingliz tillarida gaplashamiz, bu bizga turli mamlakatlar va madaniyatlardan kelgan mijozlar bilan samarali muloqot qilish imkonini beradi.',
  'tm.h':'Birlikdagi kuch: bizning jamoamiz','tm.p':'Sizning muvaffaqiyatingiz uchun birgalikda ishlaydigan dushmanlar va donishmandlardan ilhomlangan odamlar.',
  'bio.e':'Tajriba','bio.ed':'Ta’lim','bio.p':'Ehtiros',
  't.1n':'Farhod Jabbarov','t.1r':'Direktor','t.1m':'Farhod haqida ko’proq bilib oling',
  't.1e':'2014-yilda Leypsig universitetida MBA darajasini olganidan so’ng, Farhod O’zbekistonga kichik va o’rta biznesni rivojlantirish sohasida ishlash uchun qaytib keldi. U BMTTD, YETTB, JB, shuningdek, turli ko’b uchun konsalting loyihalari va treninglarni bajargan. Uning ixtisosligi biznes strategiyasi, innovatsiya va rivojlanishdir.',
  't.1ed':'BSC Economics, M. B. A.','t.1p':'men kompaniyaning biznesiga va uning rahbariyatiga yangilik, o’zgarish va yuksalish olib kelishni juda xohlayman. Biznes salohiyati o’sib borayotganini ko’rganimda, men bundan ham ko’proq narsani qilishni xohlayman.',
  't.2n':'Doniyor Odendal','t.2r':'Boshqaruvchi sherik','t.2m':'Doniyor haqida ko’proq bilib oling',
  't.2e':'asli AQShdan bo’lgan Dani 2005 yildan beri O’zbekistonda yashaydi va ishlaydi. U turli xil rivojlanish loyihalarida, tashkilotlar uchun treninglarda va maslahat xizmatlarida qatnashgan. 2012 yildan beri u uchta xizmat ko’rsatish biznesini ochishga yordam berdi.',
  't.2ed':'B. A. Psixologiya, M. A. Klinik Psixologiya','t.2p':'men biznesning muvaffaqiyatli bo’lishini ko’rishni juda xohlayman, lekin odamlarsiz biznesni boshqarish mumkin emas. Shuning uchun, meni eng ko’p rag’batlantiradigan narsa, odamlarning ham individual, ham jamiyatda o’sishini ko’rishdir.',
  't.3n':'Alisher Xamrakulov','t.3r':'Moliyaviy maslahatchi','t.3m':'Alisher haqida ko’proq bilib oling',
  't.3e':'u bank, ishlab chiqarish va moliyaviy menejment bo’yicha katta tajribaga ega. Alisher bolalar biznesi uchun moliyaviy menejment, moliyaviy savodxonlikni oshirish va moliyaviy modellashtirish xizmatlarini taqdim etadi. Moliyaviy baholash va boshqaruv hisobini olib boradi.',
  't.3ed':'Samarqand kooperativ institutida moliyaviy boshqaruvni o’rgangan. Toshkent O’rta bank ishi bank-Moliya Akademiyasi magistraturasida.','t.3p':'kichik va o’rta korxonalar (ko’b) uchun moliyaviy tartibni boshqarish orqali jamiyatga xizmat qilish.',
  't.4n':'Mastura Tagaeva','t.4r':'Marketing bo’yicha maslahatchi','t.4m':'Mastura haqida ko’proq bilib oling',
  't.4e':'xalqaro biznes, xalqaro marketing, ayollar tadbirkorligi va loyihalarni boshqarishni modellashtirishga qaratilgan turli loyihalarda katta tajribaga ega. Mahalliy kichik va o’rta korxonalar uchun marketing va sotish strategiyasini ishlab chiqdi (masalan, lalaku brendi). Bundan tashqari, u Germaniyada kichik va o’rta biznes vakillari bilan mahalliy tadbirkorlarning bir nechta B2B uchrashuvlarini tashkil etdi.',
  't.4ed':'Toshkent Davlat Sharqshunoslik Universitetini a’lo baholar bilan tugatgan. Magistraturada Toshkent Iqtisodiyot universitetida (MBA dasturi) o’qigan.).','t.4p':'biznes imkoniyatlarini yaratish va ularni amalga oshirishga proaktiv yondashuv orqali tadbirkorlarni o’qitish va ularning salohiyatini oshirish.',
  'dr.h':'Bizning e’tiborimiz','dr.p':'Bizning maqsadimiz, qarashlarimiz va ishimiz va o’sishimizning asosini tashkil etuvchi printsiplarimiz.',
  'dr.1t':'Vizyon','dr.1d':'Professionallar jamoasi sifatida faoliyat yuritib, biz yuridik va jismoniy shaxslarga O’zbekiston bozorida va xorijda yetakchi o’rinlarni egallashga intilib, boshqalarga yordam berish orqali xizmatlarni taklif etamiz.',
  'dr.2t':'Missiya','dr.2d':'Bosqichma-bosqich, professionallik, mas’uliyat va qo’limizdan kelganini qilishga intilish orqali biz har bir biznes uchun maqbul echimlarni topishga va uni keyingi bosqichga olib chiqishga harakat qilamiz.',
  'dr.3t':'Qiymat','dr.3d':'Mijozlar bilan munosabatlarda ochiqlik; professionallik; takomillashtirish va jamoa a’zolari bilan tajriba almashish uchun doimiy istak; barcha harakatlarda javobgarlikni ko’rsatishga tayyorlik; axloqiy me’yorlar va standartlarga rioya qilish; birgalikda kuchliroq ekanligimizni anglash.',
  'rs.h':'3 sabablari','rs.p':'Biz konsalting bilan shug’ullanamiz',
  'rs.1':'Albatta, biz ham muvaffaqiyatli biznesga ega bo’lishni va tirikchilik qilishni xohlaymiz, lekin bizni tibbiyot bilan shug’ullanadigan shifokorlar sifatida o’ylab ko’ring, ular pul topishlari mumkin emas, balki ularning bemorlari to’liq hayot kechirayotganini ko’rishdan qoniqish hosil qiladi. Biz to’liq hayot kechirishimiz kerak bo’lganidek, bizning martaba va biznesimiz ham sog’lom va farovon bo’lishi kerak.',
  'rs.2':'Ikkinchi sabab shundaki, biz qiyin muammolarni hal qilishni yaxshi ko’ramiz. Kimdir jumboqlarni yaxshi ko’radi, kimdir elektronikani tuzatadi yoki bog’dorchilik bilan shug’ullanadi. Biz kompaniyalar va jismoniy shaxslarga katta muvaffaqiyat sari qadam tashlashda yordam berishni yaxshi ko’ramiz.',
  'rs.3':'Uchinchidan, biznes bizning jamoalarimizda yaxshi ishlasa, biz hammamiz g’alaba qozonamiz. Korxonalar bizning shaharlarimizda hayot oqadigan tomirlarga o’xshaydi. Bu hayot bizning turmush darajamizni, bandlik darajamizni va o’sish potentsialimizni oshiradi. Shuning uchun biz pul ishlashni biznesning ustuvor yo’nalishi deb hisoblamaymiz. Aksincha, biz kelajak avlodlar uchun meros qoldirish uchun jamoalarimiz va hayot sifatimizni yaxshilashga intilamiz.',
  'pr.h':'Kompaniya loyihalari','pr.p':'Biz kichik va o’rta sektor kompaniyalari uchun biznes samaradorligini oshirish, korporativ treninglar o’tkazish va biznesni boshqarishni yaxshilashga qaratilgan loyihalarni muvaffaqiyatli amalga oshirdik.',
  'pr.1':'Alfa avlodini tarbiyalash: talabalarimizning psixologik va ijtimoiy ehtiyojlarini tushunish.','pr.2':'Ish joyidagi qadriyatlar','pr.3':'Sherikkon Consulting Oʻzbekiston ayol tadbirkorlari uchun OVOQ biznesini yaratish bo‘yicha treninglar oʻtkazdi',
  'pr.4':'BMTTD loyihasi doirasida HVAC sohasidagi tadbirkorlar uchun treninglar','pr.5':'O’qituvchilar va maktab xodimlarining malakasini oshirish bo’yicha trening','pr.6':'YETTB ICHF loyihasi doirasida turizm sohasi vakillari uchun trening','pr.7':'Evropa Ittifoqining DCFTA loyihasi doirasida biznes birlashmalari vakillari uchun trening',
  'ct.h':'Sizning noyobingiz muvaffaqiyat yo’li','ct.p':'Maqsadlaringizga erishish uchun birgalikda strategiya tuzaylik. Hozir biz bilan bog’lanish uchun bosing!',
  'f.name':'Name *','f.phone':'Phone number *','f.email':'Email *','f.send':'Subscribe',
  'ci.h':'Keling, biznesingizni keyingi bosqichga qanday olib chiqishni muhokama qilaylik!','ci.p':'Professional yordam, maslahat va treninglar uchun biz bilan bog’laning. Biz sizning o’sishingiz va rivojlanishingizga yordam berishga tayyormiz.',
  'ci.addrH':'Manzil','ci.addr':'Toshkent shahri, Chilonzor tumani, Chilonzor dahasi, C blok, 28A','ci.map':'Xaritaga qarang',
  'ci.telH':'Telefon','ci.mob':'Mobil','ci.tel1':'+998 99 805 3420','ci.tel2':'+998 90 175 34 20',
  'ci.hoursH':'Ish jadvali','ci.d1':'Dushanba-Juma','ci.h1':'10:00 – 18:00','ci.d2':'Shanba-Yakshanba','ci.h2':'Dam olish kuni',
  'ci.emailH':'Email','ci.office':'Bosh ofis',
  'ft.copy':'© 2020-2026 | Website create with love Sherikkon Consulting'
}
}
;(function(){const PD={"ru":{"pd.1":"Этот тренинг был организован Ташкентским международным университетом образования для более чем 130 государственных учителей из Ташкента. На тренинге были рассмотрены физические и эмоциональные проблемы, с которыми сталкиваются ученики, а также практические упражнения, которые можно применять на уроках.","pd.2":"Выявление, определение и внедрение основных ценностей в организации.","pd.3":"C июня по август 2021 г. в рамках проекта ПРООН, компания Sherikkon Consulting в сентябре-октябре 2024 года провела серию тренингов для женщин-предпринимательниц, заинтересованных в создании бизнеса в сфере ОВиК (отопление, вентиляция и кондиционирование). 5-дневные тренинги были проведены в 4-х регионах Узбекистана: Ташкентской, Сырдарьинской, Ферганской и Бухарской областях. Программа включала обучение участниц разработке бизнес-плана в сфере ОВиК, разработке маркетингового плана, нахождении поставщиков и подсчёте бюджета для запуска ОВиК бизнеса. Участницы тренинга написали с сдали бизнес-планы в качестве домашнего задания. В тренингах приняли участие около 60 женщин-предпринимательниц из вышеупомянутых регионов. По окончании тренинга участницам были вручены сертификаты.","pd.4":"В рамках проекта ПРООН Sherikkon Consulting в сентябре-октябре 2024 г. провел серию тренингов для предпринимателей из сферы ОВиК (Отопление, Вентиляция и Кондиционирование). Тренинги прошли в 5 регионах Узбекистана: Хорезмской, Бухарской, Сурхандарьинской, Самаркандской и Андижанской областях. Программа включала обучение предпринимателей разработке маркетинговой стратегии, пониманию принципов ценностного предложения, анализу потребностей и ожиданий клиентов, исследованию конкурентов и SWOT-анализу. В тренингах приняли участие около 100 предпринимателей из разных регионов. По окончании тренинга участникам были вручены сертификаты.","pd.5":"В 2018 году в рамках проекта DCFTA (Глубокая и всеобъемлющая зона свободной торговли) Sherikkon Consulting получил возможность провести тренинг для представителей организаций поддержки бизнеса (ОПБ) в г. Кишинёв, Республика Молдова. На тренинге принимали участие сотрудники Торгово-промышленной палаты Молдовы, различных ассоциаций и объединений предпринимателей Молдовы, работающий непосредственно с местными предприятиями. Данное мероприятие было организовано Делегацией Европейского Союза (EUD) в Молдове. Цель проекта заключалась в интеграции Молдовы в систему свободной торговли с государствами Евросоюза. В рамках тренинга представитель Sherikkon Consulting обучал участников элементам международного бизнеса: экспортное планирование продуктов и услуг, поиск партнёров в Европе, контроль качества и стратегия повышения конкурентоспособности товаров и услуг молдавского происхождения.","pd.6":"В рамках проекта Европейского Банка Рекострукции и Развития (ЕБРР), ООО «Sherikkon Consulting» провела серию тренингов по бизнес-планированию для предпринимателей туристического сектора: отельеров, рестораторов, продавцов сувениров, турфирм и гидов. Проект направлен на обучение субъектов малого и среднего бизнеса (МСБ) в Хорезмской области и Каракалпакстане в период с сентября по декабрь 2020 года. Тренинги были разработаны с целью помочь местному туристическому МСБ повысить свою устойчивость во время пандемии COVID-19. Компания обучила 58 владельцев и менеджеров компаний МСБ в вопросах планирования бизнеса, разработки конкурентоспособных туристических продуктов. В ходе тренинга предприниматели узнали о таких инструментах, как ценностное предложение, создание профиля клиента, изучение и анализ конкурентов, создание дополнительных субпродуктов в туризме и узнали, как можно привлечь ещё больше туристов, и почему обслуживание клиентов (сервис) имеет важное значение в гостиничном бизнесе.","pd.7":"ООО “Sherikkon Consulting” успешно провел в 2023-2024 годах серию профессиональных тренингов для администрации и преподавателей образовательных учреждений, фокусируясь на развитии мягких навыков (soft skills) и лидерства. Эти тренинги, организованные в интерактивном формате, позволили участникам не только улучшить коммуникацию и повысить личную продуктивность, но и приобрести важные компетенции, необходимые для эффективной работы в команде. В ходе обучения педагоги и административные работники углубили свои знания в области лидерства, научились управлять конфликтами, разрабатывать стратегии мотивации и формировать доверительную атмосферу внутри образовательных коллективов."},"en":{"pd.1":"This training was hosted by Tashkent International University of Education for over 130 government teachers from Tashkent. It included the physical and emotional challenges students face as well as practical exercises that can be implemented in class.","pd.2":"Identifying, defining and implement core values in the organization.","pd.3":"From June to August 2021, within the framework of the UNDP project, Sherikkon Consulting conducted a series of trainings in September-October 2024 for women entrepreneurs interested in creating a business in the HVAC sector (heating, ventilation, and air conditioning). The 5-day trainings were held in four regions of Uzbekistan: Tashkent, Syrdarya, Fergana, and Bukhara regions. The program included training participants in developing a business plan in the HVAC sector, creating a marketing plan, finding suppliers, and calculating the budget for launching an HVAC business. Training participants wrote and submitted business plans as homework. Approximately 60 women entrepreneurs from the aforementioned regions participated in the trainings. Upon completion of the training, participants were awarded certificates.","pd.4":"Within the framework of the UNDP project Sherikkon Consulting conducted a series of trainings for entrepreneurs from the HVAC (Heating, Ventilation and Air Conditioning) sector in September-October 2024. The trainings were held in 5 regions of Uzbekistan: Khorezm, Bukhara, Surkhandarya, Samarkand and Andijan regions. The program included training of entrepreneurs in marketing strategy development, understanding the principles of value proposition, analysis of customer needs and expectations, competitor research and SWOT analysis. About 100 entrepreneurs from different regions participated in the trainings. At the end of the training, the participants were awarded certificates.","pd.5":"In 2018, as part of the DCFTA (Deep and Comprehensive Free Trade Area) project, Sherikkon Consulting had the opportunity to conduct a training for representatives of Business Support Organizations (BSOs) in Chisinau, Republic of Moldova. The training was attended by the staff of the Moldovan Chamber of Commerce and Industry, various associations and unions of Moldovan entrepreneurs working directly with local enterprises. The event was organized by the European Union Delegation (EUD) in Moldova. The aim of the project was to integrate Moldova into the free trade system with the EU states. During the training, a representative of Sherikkon Consulting taught participants the elements of international business: export planning of products and services, search for partners in Europe, quality control and strategy to increase the competitiveness of goods and services of Moldovan origin.","pd.6":"Within the framework of the European Bank for Reconstruction and Development (EBRD) project, Sherikkon Consulting LLC conducted a series of trainings on business planning for entrepreneurs in the tourism sector: hoteliers, restaurateurs, souvenir sellers, travel agencies and guides. The project aims to train small and medium-sized businesses (SMEs) in Khorezm region and Karakalpakstan from September to December 2020. The trainings were designed to help local tourism SMEs build their resilience during the COVID-19 pandemic. The company trained 58 SME business owners and managers in business planning and developing competitive tourism products. During the training, entrepreneurs learned about tools such as value proposition, creating a customer profile, studying and analyzing competitors, creating additional sub-products in tourism and learned how to attract more tourists and why customer service is important in the hotel business.","pd.7":"Professional development for school administrators and teachers. Through interactive trainings, staff members learn new skills, increase competence and develop closer cooperatioSherikkon Consulting LLC successfully conducted a series of professional trainings for administrators and teachers of educational institutions in 2023-2024, focusing on the development of soft skills and leadership. These trainings, organized in an interactive format, allowed participants not only to improve communication and personal productivity, but also to acquire important competencies necessary for effective teamwork. During the training, teachers and administrators deepened their knowledge of leadership, learned how to manage conflicts, develop motivational strategies and build trust within educational teams.n as a unified organization."},"uz":{"pd.1":"Ushbu trening Toshkent xalqaro ta’lim universiteti tomonidan Toshkent shahridan 130 dan ortiq davlat o’qituvchilari uchun o’tkazildi. Unda talabalar duch keladigan jismoniy va hissiy muammolar hamda sinfda bajarilishi mumkin bo’lgan amaliy mashg’ulotlar mavjud edi.","pd.2":"Tashkilotda asosiy qadriyatlarni aniqlash, belgilash va joriy etish.","pd.3":"2021 yil iyun-avgust oylarida BMTning Dasturiy Kengashi (PROON) loyihasi doirasida Sherikkon Consulting kompaniyasi 2024 yil sentyabr-oktabr oylarida OVOQ (issitish, ventilyatsiya va konditsionerlashtirish) sohasida biznes yaratishga qiziqqan ayol tadbirkorlar uchun treninglar seriyasini oʻtkazdi. 5 kunlik treninglar Oʻzbekistonning 4 ta viloyatida: Toshkent, Sirdaryo, Farg‘ona va Buxoro viloyatlarida oʻtkazildi. Dastur ishtirokchilarga OVOQ sohasida biznes-reja ishlab chiqish, marketing-reja tuzish, yetkazib beruvchilarni topish va OVOQ biznesini boshlash uchun byudjetni hisoblash bo‘yicha taʼlimni oʻz ichiga olgan. Trening ishtirokchilari uy ishi sifatida biznes-rejalarini yozib topshirdilar. Treninglarda yuqorida tilga olingan viloyatlardan taxminan 60 ta ayol tadbirkor qatnashdi. Trening tugagach, ishtirokchilarga sertifikatlar topshirildi.","pd.4":"BMTTD Sherikkon Consulting loyihasi doirasida 2024 yil sentyabr-oktabr oylarida Ovik (isitish, Ventilyatsiya va konditsionerlik) sohasidagi tadbirkorlar uchun bir qator treninglar o’tkazdi. Treninglar O’zbekistonning 5 mintaqasida: Xorazm, Buxoro, Surxondaryo, Samarqand va Andijon viloyatlarida o’tkazildi. Dastur tadbirkorlarga marketing strategiyasini ishlab chiqish, qiymat taklifi tamoyillarini tushunish, mijozlarning ehtiyojlari va umidlarini tahlil qilish, raqobatchilarni o’rganish va SWOT tahlilini o’rgatishni o’z ichiga olgan. Treninglarda turli mintaqalardan 100 ga yaqin tadbirkor ishtirok etdi. Trening yakunida ishtirokchilarga sertifikatlar topshirildi.","pd.5":"2018 yilda Dcfta (chuqur va keng qamrovli erkin savdo zonasi) loyihasi doirasida Shurikon Consulting kompaniyasi biznesni qo’llab-quvvatlash tashkilotlari (opb) vakillari uchun trening o’tkazish imkoniyatiga ega bo’ldi. Treningda Moldova savdo-sanoat palatasi, Moldova tadbirkorlarining turli uyushmalari va birlashmalari xodimlari ishtirok etdilar. Ushbu tadbir Yevropa Ittifoqi (EUD) ning Moldovadagi delegatsiyasi tomonidan tashkil etilgan. Loyihaning maqsadi Moldovani Yevropa Ittifoqi davlatlari bilan erkin savdo tizimiga integratsiya qilish edi. Trening doirasida Sharkskin Consulting vakili ishtirokchilarga xalqaro biznes elementlarini o’rgatdi: mahsulot va xizmatlarni eksport qilishni rejalashtirish, Evropada sheriklarni qidirish, sifatni nazorat qilish va Moldovadan kelib chiqqan tovarlar va xizmatlarning raqobatbardoshligini oshirish strategiyasi.","pd.6":"Evropa tiklanish va taraqqiyot banki (YETTB) loyihasi doirasida Sherikkon Consulting MCHJ turizm sohasidagi tadbirkorlar: mehmonxonachilar, restavratorlar, esdalik sovg’alari sotuvchilari, sayyohlik agentliklari va gidlar uchun biznesni rejalashtirish bo’yicha bir qator treninglar o’tkazdi. Loyiha 2020 yil sentyabr-dekabr oylarida Xorazm viloyati va Qoraqalpog’istonda kichik va O’rta biznesni (ko’k) o’qitishni maqsad qilgan. Treninglar mahalliy turizm ko’b sub’ektlariga covid-19 pandemiyasi davrida chidamliligini oshirishga yordam berish uchun ishlab chiqilgan. Kompaniya 58 nafar ko’k biznes egalari va menejerlarini biznesni rejalashtirish va raqobatbardosh turizm mahsulotlarini ishlab chiqish bo’yicha o’qitdi. Trening davomida tadbirkorlar qiymat taklifi, mijozlar profilini yaratish, raqobatchilarni o’rganish va tahlil qilish, turizmda qo’shimcha kichik mahsulotlar yaratish kabi vositalar haqida bilib oldilar va ko’proq sayyohlarni jalb qilishni va mehmonxona biznesida mijozlarga xizmat ko’rsatish nima uchun muhimligini bilib oldilar.","pd.7":"“Shurikon Consulting” MCHJ 2023-2024 yillarda ta’lim muassasalari ma’muriyati va o’qituvchilari uchun yumshoq ko’nikmalar (yumshoq ko’nikmalar) va etakchilikni rivojlantirishga qaratilgan bir qator professional treninglar o’tkazdi. Interaktiv formatda tashkil etilgan ushbu treninglar ishtirokchilarga nafaqat muloqotni yaxshilash va shaxsiy mahsuldorlikni oshirish, balki jamoada samarali ishlash uchun zarur bo’lgan muhim vakolatlarga ega bo’lish imkonini berdi. Trening davomida o’qituvchilar va ma’muriy xodimlar etakchilik sohasidagi bilimlarini chuqurlashtirdilar, nizolarni boshqarishni, motivatsiya strategiyasini ishlab chiqishni va ta’lim jamoalari ichida ishonchli muhitni shakllantirishni o’rgandilar."}};for(const l in PD)Object.assign(I18N[l],PD[l]);const M={en:[5,7,6],uz:[7,6,5]};for(const l in M){const d=I18N[l],t=M[l].map(i=>d["pr."+i]);[5,6,7].forEach((k,j)=>{d["pr."+k]=t[j]})}})();
;Object.assign(I18N.ru,{'m.less':'Свернуть'});Object.assign(I18N.en,{'m.less':'Show less'});Object.assign(I18N.uz,{'m.less':'Yig‘ish'});
let lang = 'ru';
const LANG_TAG = { ru:'ru', en:'en', uz:'uz-Latn' };
const PAGE = document.body.dataset.page || 'home';

// русская типографика: короткие слова (в, с, а, не, по…) не висят в конце строки
const typo = (s, l) => l === 'ru' ? s.replace(/(^|[\s«(])([А-Яа-яЁё]{1,2})\s(?=\S)/g, '$1$2 ').replace(/(^|[\s«(])([А-Яа-яЁё]{1,2})\s(?=\S)/g, '$1$2 ') : s;

function applyLang(l){
  if (!I18N[l]) l = 'ru';
  lang = l;
  const d = I18N[l];
  document.documentElement.lang = LANG_TAG[l];
  document.title = PAGE === 'home' ? d._title : d['nav.' + PAGE] + ' | Sherikkon Consulting';
  const md = $('meta[name="description"]'); if (md) md.content = d._desc;
  $$('[data-t]').forEach(el => { const v = d[el.dataset.t]; if (v != null) el.textContent = typo(v, l); });
  $$('[data-t-aria]').forEach(el => { const v = d[el.dataset.tAria]; if (v != null) el.setAttribute('aria-label', v); });
  $$('[data-tags]').forEach(el => el.replaceChildren(...d[el.dataset.tags].split('|').map(t => {
    const li = document.createElement('li'); li.className = el.dataset.tagClass ?? 'sk-badge'; li.textContent = t; return li; })));
  // ссылки, адрес которых зависит от языка (страницы проектов на sherikkon.uz)
  $$('[data-href]').forEach(a => { const v = d[a.dataset.href]; if (v) a.href = v; });
  $$('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === l)));
  store.set('sk-lang', l);
  const u = new URL(location.href);
  if (l === 'ru') u.searchParams.delete('lang'); else u.searchParams.set('lang', l);
  try { history.replaceState(null, '', u); } catch(e) {}
  document.dispatchEvent(new Event('sk:lang'));
}
function pickLang(){
  const q = new URL(location.href).searchParams.get('lang');
  if (q && I18N[q]) return q;
  const s = store.get('sk-lang'); if (s && I18N[s]) return s;
  const n = (navigator.language || 'ru').slice(0,2).toLowerCase();
  return n === 'uz' ? 'uz' : n === 'en' ? 'en' : 'ru';
}
$$('[data-lang]').forEach(b => b.addEventListener('click', () => applyLang(b.dataset.lang)));

/* ================= команда: «Узнать больше о …» открывает биографию во всплывающем окне (как на прежней странице) =================
   Окно одно на страницу. Фото, имя, должность и текст берутся из карточки (её список скрыт и переводится вместе со страницей).
   Окно вырастает из нажатой карточки; закрывается крестиком, щелчком мимо окна и Esc; фокус остаётся внутри окна. */
(function teamBio(){
  const layer = $('#bioLayer'); if (!layer) return;
  const box = $('.bio', layer);
  let opener = null, closeT = 0;
  function open(card, btn){
    const img = $('.person-card__photo img', card);
    $('#bioImg').src = img.currentSrc || img.src;
    $('#bioName').textContent = $('.person-card__name h3', card).textContent;
    $('#bioRole').textContent = $('.person-card__name p', card).textContent;
    const dl = $('.person-card__bio', card).cloneNode(true);
    dl.hidden = false; dl.removeAttribute('id');
    $('#bioBody').replaceChildren(dl);
    const r = card.getBoundingClientRect();
    box.style.setProperty('--ox', Math.round(r.left + r.width / 2 - innerWidth / 2) + 'px');
    box.style.setProperty('--oy', Math.round(r.top + r.height / 2 - innerHeight / 2) + 'px');
    clearTimeout(closeT);
    layer.hidden = false; layer.classList.remove('open');
    layer.offsetWidth;
    layer.classList.add('open');
    document.documentElement.classList.add('bio-on');
    opener = btn;
    $('.bio-x', layer).focus({ preventScroll: true });
  }
  function close(){
    if (layer.hidden) return;
    layer.classList.remove('open');
    document.documentElement.classList.remove('bio-on');
    if (opener) opener.focus({ preventScroll: true });
    closeT = setTimeout(() => { layer.hidden = true; }, 420);
  }
  $$('.person-card').forEach(card => { const btn = $('.person-card__more', card); btn.addEventListener('click', () => open(card, btn)); });
  $$('[data-close]', layer).forEach(el => el.addEventListener('click', close));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  layer.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const f = $$('button, a[href]', layer);
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
})();

/* ================= проекты: «Узнать подробнее» открывает окно проекта, а не старый сайт (9 декабря 2026) =================
   Заголовок и текст берутся из карточки (текст скрыт в ней и переводится вместе со страницей), фото — из data-pics кнопки.
   Окно то же, что у биографий: вырастает из карточки, закрывается крестиком, щелчком мимо и Esc, фокус не выходит из окна. */
(function projDetail(){
  const layer = $('#projLayer'); if (!layer) return;
  const box = $('.bio', layer);
  let opener = null, closeT = 0;
  function open(card, btn){
    $('#projTitle').textContent = $('.site-title', card).textContent;
    $('#projText').replaceChildren(...$('.site-project__text', card).textContent.split(/\n\s*\n/).map(s => {
      const p = document.createElement('p'); p.textContent = s; return p; }));
    const pics = btn.dataset.pics.split(' ');
    const holder = $('#projPics');
    holder.className = 'proj-pics' + (pics.length > 1 ? ' proj-pics--two' : '');
    holder.replaceChildren(...pics.map(f => { const i = new Image(800, 450); i.src = 'assets/img/' + f; i.alt = ''; i.decoding = 'async'; return i; }));
    const r = card.getBoundingClientRect();
    box.style.setProperty('--ox', Math.round(r.left + r.width / 2 - innerWidth / 2) + 'px');
    box.style.setProperty('--oy', Math.round(r.top + r.height / 2 - innerHeight / 2) + 'px');
    box.scrollTop = 0;
    clearTimeout(closeT);
    layer.hidden = false; layer.classList.remove('open');
    layer.offsetWidth;
    layer.classList.add('open');
    document.documentElement.classList.add('bio-on');
    opener = btn;
    $('.bio-x', layer).focus({ preventScroll: true });
  }
  function close(){
    if (layer.hidden) return;
    layer.classList.remove('open');
    document.documentElement.classList.remove('bio-on');
    if (opener) opener.focus({ preventScroll: true });
    closeT = setTimeout(() => { layer.hidden = true; }, 420);
  }
  $$('.site-project').forEach(card => { const btn = $('.site-project__more', card); if (btn) btn.addEventListener('click', () => open(card, btn)); });
  $$('[data-close]', layer).forEach(el => el.addEventListener('click', close));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  layer.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const f = $$('button, a[href]', layer);
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
})();

/* ================= заявка: пока письмо на info@ (обработчик формы — позже). На главной две формы, как на оригинале ================= */
$$('form.lead-form').forEach(form => form.addEventListener('submit', e => {
  e.preventDefault();
  const d = I18N[lang], fd = new FormData(form);
  const lab = k => d[k].replace(/\s*\*\s*$/, '');
  const body = lab('f.name') + ': ' + (fd.get('name') || '').trim() + '\n' + lab('f.phone') + ': ' + (fd.get('phone') || '').trim() + '\n' + lab('f.email') + ': ' + (fd.get('email') || '').trim();
  location.href = 'mailto:info@sherikkon.uz?subject=' + encodeURIComponent(d._title) + '&body=' + encodeURIComponent(body);
}));

/* ================= телефоны =================
   Мышью номер копируется: при наведении подсказка «Скопировать», после щелчка — «Номер скопирован».
   На тач-экране и в телефонной вёрстке (до 900 px) ссылка остаётся обычной tel:, и открывается звонилка с набранным номером. */
const tip = document.createElement('div');
tip.className = 'tip'; tip.setAttribute('aria-hidden', 'true');
document.body.appendChild(tip);
const said = document.createElement('div');
said.className = 'sr-only'; said.setAttribute('role', 'status'); said.setAttribute('aria-live', 'polite');
document.body.appendChild(said);
let tipFor = null, tipT = null;
const telOf = e => e.target.closest && e.target.closest('a[href^="tel:"]');
function showTip(a, key){
  const r = a.getBoundingClientRect(), below = r.top < 60;
  tip.textContent = I18N[lang][key];
  tip.classList.toggle('below', below);
  tip.classList.toggle('ok', key === 'tel.copied');
  tip.style.left = Math.round(clamp(r.left + r.width / 2, 70, innerWidth - 70)) + 'px';
  tip.style.top = Math.round(below ? r.bottom + 8 : r.top - 8) + 'px';
  tip.classList.add('on'); tipFor = a;
}
function hideTip(){ tip.classList.remove('on'); tipFor = null; clearTimeout(tipT); }
async function copyText(t){
  try { await navigator.clipboard.writeText(t); return true; } catch (e) {}
  const ta = document.createElement('textarea');
  ta.value = t; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
  document.body.appendChild(ta); ta.select();
  let ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
  ta.remove(); return ok;
}
document.addEventListener('pointerover', e => { const a = telOf(e); if (a && COPY() && a !== tipFor) { clearTimeout(tipT); showTip(a, 'tel.copy'); } });
document.addEventListener('pointerout', e => { const a = telOf(e); if (a && !(e.relatedTarget && a.contains(e.relatedTarget))) hideTip(); });
document.addEventListener('click', e => {
  const a = telOf(e);
  if (!a || !COPY() || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  copyText(a.getAttribute('href').slice(4)).then(ok => {
    // копирование запрещено: подсказка показывает сам номер, его можно прочитать и набрать
    if (!ok) { showTip(a, 'tel.copy'); tip.textContent = a.getAttribute('href').slice(4); clearTimeout(tipT); tipT = setTimeout(() => { if (tipFor === a) hideTip(); }, 3000); return; }
    said.textContent = ''; said.textContent = I18N[lang]['tel.copied'];
    showTip(a, 'tel.copied');
    clearTimeout(tipT); tipT = setTimeout(() => { if (tipFor === a) hideTip(); }, 1800);
  });
});
addEventListener('scroll', () => { if (tipFor) hideTip(); }, { passive: true });

/* ================= живой фон «Рост бизнеса»: главная, «Проекты», «Контакты» =================
   График роста: сетка, столбики, линия роста с отметками и заливкой (пунктир тренда над линией убран по решению клиента
   8 декабря 2026),
   но на графитово-синем и в движении. Цикл 18 секунд: одной волной слева направо, с одинаковой скоростью,
   прорисовываются линия роста и заливка, поднимаются столбики и вспыхивают отметки;
   на последней точке пульсирует оранжевая отметка «сейчас».
   Потом линия гаснет, столбики опускаются — и всё сначала. Слой закреплён: контент едет поверх.
   Двигаются только transform и opacity; в спрятанной вкладке браузер анимацию не рисует.
   «Уменьшить движение» в системе — график сразу стоит дорисованным, без анимации. */
(function liveGrowth(){
  if (document.body.dataset.page !== 'home' || PHONE) return;   // только главная; у остальных страниц свои сюжеты (liveTeam, liveAudit, liveContact, liveProjects)
  const P = 18000;                                  // длина цикла, мс
  const DRAW = [0.10, 0.50];                        // волна идёт слева направо с 10% по 50% цикла (≈ 7 с)
  const OUT = [0.84, 0.92];                         // гаснет с 84% по 92%
  // на главной график по центру и выше (решение клиента 8 декабря 2026): линия сдвинута вправо на 60 и стоит симметрично
  // столбикам (60…1380), а весь график поднят на 110 и стоит посередине окна, а не прижат к нижнему краю
  const HOME = document.body.dataset.page === 'home';
  const DX = HOME ? 60 : 0, DY = HOME ? -110 : 0;
  const PTS = [[0,770],[160,735],[320,752],[480,655],[640,682],[800,560],[960,585],[1120,430],[1220,452],[1320,318]].map(p => [p[0] + DX, p[1]]);
  PTS.unshift([-20, 788]);                           // линия начинается от левого края окна (продолжает первый отрезок)
  const W = PTS[PTS.length - 1][0] + 20;             // ширина, которую проходит волна: до конца линии с запасом на её скругление
  const BARS = [[19,40],[79,91],[139,71],[199,77],[259,110],[319,110],[379,109],[439,138],[499,147],[559,146],[619,161],[679,168],[739,186],[799,168],[859,183],[919,208],[979,216],[1039,195],[1099,233],[1159,233],[1219,262],[1279,266],[1339,244],[1399,271]];
  const line = PTS.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ');
  let grid = '';
  for (let x = 60; x < 1440; x += 60) grid += 'M' + x + ' 0V900';
  for (let y = 60; y < 900; y += 60) grid += 'M0 ' + y + 'H1440';
  const end = PTS[PTS.length - 1];
  const wrap = document.createElement('div');
  wrap.className = 'site-live';
  wrap.setAttribute('aria-hidden', 'true');
  wrap.innerHTML =
    '<svg viewBox="0 0 1440 900" preserveAspectRatio="' + (HOME ? 'xMidYMid' : 'xMidYMax') + ' slice" focusable="false">' +
    '<defs>' +
      '<radialGradient id="liveGlow" cx="0.8" cy="0.55" r="0.75"><stop offset="0" stop-color="#5AA9E6" stop-opacity=".13"/><stop offset="1" stop-color="#5AA9E6" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="liveBar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5AA9E6" stop-opacity=".13"/><stop offset="1" stop-color="#5AA9E6" stop-opacity=".02"/></linearGradient>' +
      '<linearGradient id="liveArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5AA9E6" stop-opacity=".16"/><stop offset="1" stop-color="#5AA9E6" stop-opacity="0"/></linearGradient>' +
    '<clipPath id="liveReveal"><rect class="site-live__sweep" width="' + W + '" height="900"/></clipPath>' +
    '</defs>' +
    '<rect width="1440" height="900" fill="url(#liveGlow)"/>' +
    '<path d="' + grid + '" stroke="#FFFFFF" stroke-opacity=".035" fill="none"/>' +
    '<g transform="translate(0 ' + DY + ')">' +
    '<g class="site-live__bars" fill="url(#liveBar)">' + BARS.map(b => '<rect x="' + b[0] + '" y="' + (860 - b[1]) + '" width="22" height="' + b[1] + '" rx="4"/>').join('') + '</g>' +
    '<path d="M0 860H1440" stroke="#FFFFFF" stroke-opacity=".12" stroke-width="1.5"/>' +
    '<g class="site-live__drawn" clip-path="url(#liveReveal)">' +
    '<path class="site-live__area" d="' + line + ' L' + end[0] + ' 860 L' + PTS[0][0] + ' 860 Z" fill="url(#liveArea)"/>' +
    '<g class="site-live__line">' +
      '<path d="' + line + '" stroke="#5AA9E6" stroke-opacity=".12" stroke-width="12" fill="none" stroke-linejoin="round" stroke-linecap="round"/>' +
      '<path d="' + line + '" stroke="#5AA9E6" stroke-opacity=".62" stroke-width="3" fill="none" stroke-linejoin="round" stroke-linecap="round"/>' +
    '</g>' +
    '</g>' +
    '<g class="site-live__dots" fill="#1A2330" stroke="#5AA9E6" stroke-width="2.5">' + PTS.slice(2, -1).map(p => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="5"/>').join('') + '</g>' +
    '<g class="site-live__now">' +
      '<circle class="site-live__ring" cx="' + end[0] + '" cy="' + end[1] + '" r="7" fill="none" stroke="#F6882B" stroke-width="2"/>' +
      '<circle cx="' + end[0] + '" cy="' + end[1] + '" r="7" fill="#F6882B"/>' +
    '</g>' +
    '</g>' +
    '</svg>';
  document.body.prepend(wrap);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !wrap.animate) return;   // без движения: график уже дорисован

  const run = (el, frames, opt) => el.animate(frames, Object.assign({ duration: P, iterations: Infinity }, opt));
  // всё идёт одной волной слева направо (решение клиента 8 декабря 2026): линия, заливка и столбики
  // продвигаются с одинаковой скоростью по горизонтали — насколько ушла линия, настолько же и остальные.
  // Время, когда волна доходит до x: доля цикла пропорциональна x.
  const at = x => DRAW[0] + (DRAW[1] - DRAW[0]) * Math.min(1, Math.max(0, x / W));

  // линия и заливка открываются одной «шторкой»: прямоугольник обрезки растёт по ширине
  run(wrap.querySelector('.site-live__sweep'), [
    { offset: 0, transform: 'scaleX(0)' }, { offset: DRAW[0], transform: 'scaleX(0)' },
    { offset: DRAW[1], transform: 'scaleX(1)' }, { offset: OUT[1], transform: 'scaleX(1)' },
    { offset: OUT[1] + 0.01, transform: 'scaleX(0)' }, { offset: 1, transform: 'scaleX(0)' }]);
  // гаснет и остаётся невидимой, пока шторка сворачивается обратно: иначе сворачивание было видно как быстрый
  // откат линии назад (замечание клиента 8 декабря 2026); видимость возвращается, когда шторка уже свёрнута
  run(wrap.querySelector('.site-live__drawn'), [
    { offset: 0, opacity: 1 }, { offset: OUT[0], opacity: 1 }, { offset: OUT[1], opacity: 0 },
    { offset: OUT[1] + 0.015, opacity: 0 }, { offset: OUT[1] + 0.016, opacity: 1 }, { offset: 1, opacity: 1 }]);
  // отметки: вспыхивают, когда до них доходит волна
  wrap.querySelectorAll('.site-live__dots circle').forEach((c, i) => {
    const t = at(PTS[i + 2][0]);                     // отметки — с третьей точки: первые две — край окна и начало линии
    run(c, [
      { offset: 0, transform: 'scale(0)', opacity: 1 }, { offset: t - 0.002, transform: 'scale(0)', opacity: 1 },
      { offset: t + 0.012, transform: 'scale(1.5)', opacity: 1 }, { offset: t + 0.03, transform: 'scale(1)', opacity: 1 },
      { offset: OUT[0], transform: 'scale(1)', opacity: 1 }, { offset: OUT[1], transform: 'scale(1)', opacity: 0 },
      { offset: OUT[1] + 0.01, transform: 'scale(0)', opacity: 0 }, { offset: 1, transform: 'scale(0)', opacity: 1 }]);
  });
  // столбики: каждый поднимается, когда до него доходит волна, и опускаются, пока линия гаснет
  wrap.querySelectorAll('.site-live__bars rect').forEach((r, i) => {
    const s = at(BARS[i][0]), low = 'scaleY(.18)';
    run(r, [
      { offset: 0, transform: low }, { offset: s, transform: low, easing: 'cubic-bezier(.16,1,.3,1)' },
      { offset: s + 0.035, transform: 'scaleY(1)' }, { offset: OUT[0] + i * 0.002, transform: 'scaleY(1)', easing: 'cubic-bezier(.4,0,.2,1)' },
      { offset: Math.min(0.99, OUT[1] + 0.03 + i * 0.002), transform: low }, { offset: 1, transform: low }]);
  });
  // оранжевая отметка «сейчас»: появляется, когда волна доходит до конца линии, кольцо вокруг неё мягко пульсирует
  const tEnd = at(end[0]);
  run(wrap.querySelector('.site-live__now'), [
    { offset: 0, transform: 'scale(0)', opacity: 1 }, { offset: tEnd - 0.002, transform: 'scale(0)', opacity: 1 },
    { offset: tEnd + 0.015, transform: 'scale(1.4)', opacity: 1 }, { offset: tEnd + 0.035, transform: 'scale(1)', opacity: 1 },
    { offset: OUT[0], transform: 'scale(1)', opacity: 1 }, { offset: OUT[1], transform: 'scale(1)', opacity: 0 },
    { offset: OUT[1] + 0.01, transform: 'scale(0)', opacity: 0 }, { offset: 1, transform: 'scale(0)', opacity: 1 }]);
  wrap.querySelector('.site-live__ring').animate(
    [{ transform: 'scale(1)', opacity: 0.7 }, { transform: 'scale(3.2)', opacity: 0 }],
    { duration: 2400, iterations: Infinity, easing: 'cubic-bezier(.16,1,.3,1)' });
})();

/* ================= живой фон «О нас»: «Вместе собираем Sherikkon» =================
   Тот же язык, что у графика главной (сетка, синие линии, отметки-кольца, столбики, пунктир, оранжевая точка
   с пульсирующим кольцом), сюжет — по тексту страницы «О нас»:
   1) «Сила в единстве: наша команда» — вокруг пустого места появляются четыре точки команды; каждая по своей линии
      приносит в центр одну часть знака Sherikkon (три оранжевые и синюю «S»), и из частей собирается логотип;
      логотип вспыхивает, вокруг него пульсирует кольцо;
   2) «консалтинг для малого и среднего бизнеса» — от команды тянутся связи к бизнесам, у каждого растут столбики;
   3) «когда бизнес хорошо работает в наших сообществах, мы все выигрываем» — бизнесы соединяются пунктиром
      в одну цепь-сообщество, от команды к ним бегут огоньки.
   Цикл 20 секунд, потом всё гаснет, знак разлетается обратно — и сначала. Вся картина по центру экрана (решение клиента
   6 декабря 2026); знак лежит под текстом первого экрана, поэтому он полупрозрачный, как водяной знак. Двигаются только transform, opacity и штрих линий; в спрятанной вкладке браузер
   анимацию не рисует. «Уменьшить движение» в системе — знак и сеть сразу стоят собранными, без огоньков. */
(function liveTeam(){
  if (document.body.dataset.page !== 'about' || PHONE) return;
  const P = 20000;                                   // длина цикла, мс
  const OUT = [0.86, 0.94];                          // гаснет с 86% по 94%
  // знак Sherikkon (assets/logo/sherikkon-mark.svg, 70×40): контуры частей и их цвета как в логотипе
  const MARK = [["M58.5042 24.5285C58.5042 27.3544 57.8212 28.5978 56.1139 29.276C54.7481 29.8411 53.6098 29.9542 48.4878 30.0672C47.8049 35.4929 45.3008 38.0927 40.1789 39.223C39.8374 39.3361 39.3821 39.3361 38.813 39.4491C40.1789 39.4491 41.6585 39.4491 43.252 39.4491C51.1058 39.4491 55.7724 39.3361 58.1627 39.11C64.3091 38.6579 67.3823 37.0754 68.9758 33.7974C69.7725 32.1018 70.0002 30.1802 70.0002 24.5285H58.5042Z","#F6882B"],["M47.0081 9.26886C57.1383 9.26886 57.935 9.60796 58.1627 13.9033H69.5449V12.6599C69.5449 7.00816 68.0652 3.50408 64.8782 1.92159C61.5773 0.339104 58.3903 0 43.8211 0C42.4553 0 41.2032 0 39.9512 0C41.2032 0.339105 42.1138 0.791244 43.0244 1.35642C45.6423 3.05194 46.6667 5.1996 47.0081 9.26886Z","#F6882B"],["M24.8133 30.2933C25.3824 30.2933 25.9515 30.2933 26.293 30.2933C26.293 30.2933 26.6344 30.2933 27.2035 30.2933C27.7727 30.2933 28.4556 30.2933 29.2523 30.1803C29.3662 30.1803 29.3662 30.1803 29.48 30.1803H29.5938C29.9353 30.1803 30.3906 30.1802 30.8458 30.0672C31.1873 30.0672 31.6426 29.9542 31.9841 29.9542C32.0979 29.9542 32.0979 29.9542 32.2117 29.9542C32.2117 29.9542 32.4394 29.9542 32.7808 29.8411C33.6914 29.7281 34.2605 29.502 34.602 29.276C34.7158 29.276 34.7158 29.1629 34.8296 29.1629C34.4881 28.9369 34.0329 28.7108 33.6914 28.3717C33.6914 28.3717 33.3499 28.0326 33.1223 27.6935C32.4393 26.6762 32.2117 24.9806 32.2117 20.2332C32.2117 15.1466 32.4393 13.112 33.2361 11.8686C33.4637 11.5295 33.6914 11.3034 33.8052 11.1904C33.8052 11.1904 33.8052 11.1904 33.8052 11.0774C33.8052 10.8513 33.6914 10.7383 33.5776 10.6252C33.5776 10.6252 33.5776 10.6252 33.5776 10.5122C33.5776 10.3991 33.4638 10.3991 33.3499 10.2861C33.1223 10.06 32.8946 9.94701 32.5532 9.83397C32.5532 9.83397 32.5532 9.83397 32.4394 9.83397C32.3255 9.83397 32.2117 9.72094 32.0979 9.72094C31.9841 9.72094 31.7564 9.60791 31.6426 9.60791C31.6426 9.60791 31.6426 9.60791 31.5288 9.60791C31.1873 9.49487 30.9597 9.49487 30.3906 9.49487C29.8214 9.49487 29.2523 9.38184 28.7971 9.38184C28.6832 9.38184 28.5694 9.38184 28.4556 9.38184C28.0003 9.38184 27.6588 9.38184 27.2035 9.38184C27.2035 9.38184 27.2035 9.38184 27.0897 9.38184H26.9759C26.7483 9.38184 26.6344 9.38184 26.5206 9.38184C26.1791 9.38184 25.9515 9.38184 25.7239 9.38184C25.61 9.38184 25.61 9.38184 25.4962 9.38184C25.3824 9.38184 25.3824 9.38184 25.3824 9.38184C24.6995 9.38184 23.9027 9.38184 23.2198 9.38184C22.423 9.38184 21.7401 9.38184 20.9433 9.38184C20.3742 12.3207 19.9189 16.0509 19.9189 20.1201C19.9189 24.0764 20.2604 27.5804 20.8295 30.5194C22.423 30.2933 23.7889 30.2933 24.8133 30.2933Z","#F6882B"],["M20.2603 15.9379H18.0977C14.2277 15.8248 13.8863 15.8248 13.0895 15.5988C11.0407 15.1466 9.9025 13.7902 9.9025 11.7556C9.9025 8.70364 11.8375 7.91239 14.9107 7.68632C16.1627 7.57329 18.7806 7.57329 21.5123 7.46026V7.57329L21.6262 7.46026C22.5367 7.46026 24.0164 7.46026 25.8376 7.46026C26.5205 7.46026 26.6343 7.46026 27.0896 7.46026C29.1384 7.46026 30.3904 7.57329 31.6425 7.68632C32.0978 7.79936 32.3254 7.79936 32.4392 7.79936C33.0083 7.9124 33.9189 8.13846 34.6018 8.92971C35.3986 9.83399 35.5124 10.9643 35.5124 11.3034H45.5287C45.5287 10.6252 45.5287 9.94702 45.4149 9.38185C45.1873 5.87777 44.2767 4.18224 42.3417 2.82583C40.2929 1.46941 37.7889 1.01727 30.5043 0.904233C28.4555 0.904233 26.0652 0.791199 23.1058 0.791199C14.5692 0.791199 10.0163 1.1303 7.05696 1.92155C1.82115 3.16493 0 5.76473 0 12.4338C0 17.4073 1.13822 20.2332 3.6423 21.5896C6.03256 22.833 8.87811 23.1721 15.9351 23.1721H20.4879H26.7481C29.7075 23.1721 31.301 23.1721 32.2116 23.2851C33.3498 23.3982 33.6913 23.5112 34.3742 23.7373C35.9677 24.3025 36.9921 25.7719 36.9921 27.6935C36.9921 28.2587 36.8783 28.7108 36.7645 29.0499C36.7645 29.276 36.6506 29.5021 36.5368 29.7281C36.1954 30.2933 35.7401 30.6324 35.6262 30.8585C34.8295 31.4236 34.0327 31.5367 33.236 31.7627C33.0083 31.7627 32.8945 31.7628 32.7807 31.8758C31.0734 32.1019 29.2522 32.2149 27.0896 32.2149C26.7481 32.2149 26.2928 32.2149 25.7237 32.2149C24.3579 32.2149 22.992 32.2149 21.6262 32.2149C21.5123 32.2149 21.3985 32.2149 21.2847 32.2149C21.1709 32.2149 21.1709 32.2149 21.057 32.2149C20.9432 32.2149 20.9432 32.2149 20.8294 32.2149C17.7562 32.2149 13.7724 32.1019 12.5204 31.5367C10.8131 30.8585 10.3578 29.8412 10.244 27.8065H0.11382C0.11382 28.2587 0.11382 28.7108 0.11382 28.9369C0.11382 33.2322 1.13822 35.945 3.30084 36.9624C6.60167 38.6579 9.56104 38.8839 22.992 38.8839C25.2685 38.8839 27.3172 38.8839 29.1384 38.7709C34.1466 38.6579 37.9027 38.3188 40.0653 37.8666C44.5043 36.9624 46.5531 34.8147 47.1223 30.2933C47.2361 29.389 47.3499 28.2587 47.3499 27.1283C47.3499 19.7811 44.732 16.8421 37.7889 16.503C36.6506 16.39 34.3742 16.39 32.4392 16.277C31.0734 16.277 29.9352 16.1639 29.4799 16.1639H20.2603V15.9379Z","#095486"]];
  // цвета знака, заранее смешанные с фоном на 32% — знак приглушён, но непрозрачен: дорожки под буквами не просвечивают
  const MDIM = { '#095486': '#15334C', '#F6882B': '#604330' };
  const K = 5, MW = 70 * K, MH = 40 * K;            // масштаб знака: ширина 350
  const C = [720, 450];                              // середина знака — центр экрана
  const MX = C[0] - MW / 2, MY = C[1] - MH / 2;
  // четыре человека команды вокруг знака; PIECE — какую часть знака несёт каждый (0 низ дуги, 1 верх дуги, 2 середина, 3 «S»)
  const TEAM = [[470,290],[970,290],[970,610],[470,610]];
  const PIECE = [3, 1, 0, 2];
  // бизнесы: [x, y, кто из команды тянет связь, когда связь начинает рисоваться]; слева и справа зеркально, цепь — подковой снизу
  const BIZ = [[170,220,0,0.40],[150,600,3,0.44],[380,800,3,0.48],[1060,800,2,0.48],[1290,600,2,0.44],[1270,220,1,0.40]];
  const BARS = [22, 34, 48];                         // столбики роста у каждого бизнеса — по возрастанию
  const LINK = 0.05;                                 // за какую долю цикла рисуется связь
  const FLY = TEAM.map((_, i) => 0.08 + i * 0.05);   // когда каждый член команды начинает нести свою часть
  const DONE = FLY[3] + 0.11;                        // знак собран
  let grid = '';
  for (let x = 60; x < 1440; x += 60) grid += 'M' + x + ' 0V900';
  for (let y = 60; y < 900; y += 60) grid += 'M0 ' + y + 'H1440';
  const ln = (a, b) => 'M' + a[0] + ' ' + a[1] + 'L' + b[0] + ' ' + b[1];
  const chain = BIZ.map((b, i) => (i ? 'L' : 'M') + b[0] + ' ' + b[1]).join(' ');
  const wrap = document.createElement('div');
  wrap.className = 'site-live';
  wrap.setAttribute('aria-hidden', 'true');
  wrap.innerHTML =
    '<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" focusable="false">' +
    '<defs>' +
      '<radialGradient id="tGlow" cx="0.5" cy="0.5" r="0.6"><stop offset="0" stop-color="#5AA9E6" stop-opacity=".12"/><stop offset="1" stop-color="#5AA9E6" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="tHub"><stop offset="0" stop-color="#F6882B" stop-opacity=".2"/><stop offset="1" stop-color="#F6882B" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="tBar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5AA9E6" stop-opacity=".5"/><stop offset="1" stop-color="#5AA9E6" stop-opacity=".08"/></linearGradient>' +
    '</defs>' +
    '<rect width="1440" height="900" fill="url(#tGlow)"/>' +
    '<path d="' + grid + '" stroke="#FFFFFF" stroke-opacity=".035" fill="none"/>' +
    // сетка и общий отсвет заполняют всё окно (slice), а сама картина вписывается в окно целиком (meet):
    // на широком и низком экране её низ иначе уходил за край (замечание клиента 6 декабря 2026)
    '</svg><svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid meet" focusable="false">' +
    '<circle class="site-live__glow" cx="' + C[0] + '" cy="' + C[1] + '" r="340" fill="url(#tHub)"/>' +
    // цепь сообщества — пунктир, как линия тренда на главной
    '<path class="site-live__trend" d="' + chain + '" stroke="#FFFFFF" stroke-opacity=".14" stroke-width="2" stroke-dasharray="8 8" fill="none" stroke-linejoin="round"/>' +
    // связи от команды к бизнесам: мягкая подсветка и сама линия
    '<g class="site-live__links" fill="none" stroke-linecap="round">' +
      BIZ.map(b => '<g><path d="' + ln(TEAM[b[2]], b) + '" stroke="#5AA9E6" stroke-opacity=".1" stroke-width="10"/><path d="' + ln(TEAM[b[2]], b) + '" stroke="#5AA9E6" stroke-opacity=".4" stroke-width="2.5"/></g>').join('') +
    '</g>' +
    '<g class="site-live__biz" fill="url(#tBar)">' +
      BIZ.map(b => '<g>' + BARS.map((h, j) => '<rect x="' + (b[0] - 22 + j * 16) + '" y="' + (b[1] + 66 - h) + '" width="12" height="' + h + '" rx="3"/>').join('') + '</g>').join('') +
    '</g>' +
    '<g class="site-live__pulses" fill="#EEF1F5" opacity="0">' + BIZ.map(() => '<circle r="3.5"/>').join('') + '</g>' +
    '<g class="site-live__bizdots" fill="#1A2330" stroke="#5AA9E6" stroke-width="2.5">' +
      BIZ.map(b => '<circle class="site-live__node" cx="' + b[0] + '" cy="' + b[1] + '" r="6"/>').join('') +
    '</g>' +
    // дорожки, по которым команда несёт части знака (концы — в середине своей части, считаются ниже)
    '<g class="site-live__tracks" fill="none" stroke="#5AA9E6" stroke-opacity=".35" stroke-width="2" stroke-linecap="round">' + TEAM.map(() => '<path/>').join('') + '</g>' +
    // кольцо вокруг знака — пульсирует, когда знак собран
    '<g class="site-live__halo" opacity=".6"><circle class="site-live__ring" cx="' + C[0] + '" cy="' + C[1] + '" r="' + (MW * 0.62) + '" fill="none" stroke="#F6882B" stroke-width="2"/></g>' +
    // сам знак: синяя «S» — фирменного цвета с тонкой светлой кромкой, иначе на тёмном фоне её не видно;
    // весь знак полупрозрачный — по нему идёт текст первого экрана, и белый текст на ярко-оранжевом не читался бы
    '<g><g class="site-live__mark"><g transform="translate(' + MX + ' ' + MY + ') scale(' + K + ')">' +
      MARK.map(m => '<path class="site-live__piece" d="' + m[0] + '" fill="' + MDIM[m[1]] + '"' + (m[1] === '#095486' ? ' stroke="#2F4E6A" stroke-width=".35" stroke-linejoin="round"' : '') + '/>').join('') +
    '</g></g></g>' +
    '<g fill="#1A2330" stroke="#5AA9E6" stroke-width="3">' +
      TEAM.map(p => '<circle class="site-live__node site-live__member" cx="' + p[0] + '" cy="' + p[1] + '" r="9"/>').join('') +
    '</g>' +
    '</svg>';
  document.body.prepend(wrap);
  // середины частей знака — в координатах всей картинки; по ним — дорожки от команды
  const pieces = wrap.querySelectorAll('.site-live__piece');
  const mid = [...pieces].map(p => { const b = p.getBBox(); return [MX + (b.x + b.width / 2) * K, MY + (b.y + b.height / 2) * K]; });
  wrap.querySelectorAll('.site-live__tracks path').forEach((p, i) => p.setAttribute('d', ln(TEAM[i], mid[PIECE[i]])));
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !wrap.animate) return;   // без движения: всё уже собрано

  const run = (el, frames, opt) => el.animate(frames, Object.assign({ duration: P, iterations: Infinity }, opt));
  const fadeIn = (el, t, span) => run(el, [{ offset: 0, opacity: 0 }, { offset: t, opacity: 0 }, { offset: t + span, opacity: 1 },
    { offset: OUT[0], opacity: 1 }, { offset: OUT[1], opacity: 0 }, { offset: 1, opacity: 0 }]);
  const draw = (p, t, span) => {
    const L = Math.ceil(p.getTotalLength()) + 2;
    p.style.strokeDasharray = L + ' ' + L;
    run(p, [
      { offset: 0, strokeDashoffset: L, opacity: 1 }, { offset: t, strokeDashoffset: L, opacity: 1, easing: 'cubic-bezier(.4,0,.2,1)' },
      { offset: t + span, strokeDashoffset: 0, opacity: 1 }, { offset: OUT[0], strokeDashoffset: 0, opacity: 1 },
      { offset: OUT[1], strokeDashoffset: 0, opacity: 0 }, { offset: OUT[1] + 0.01, strokeDashoffset: L, opacity: 0 },
      { offset: 1, strokeDashoffset: L, opacity: 0 }]);
  };
  const pop = (el, t, big) => run(el, [
    { offset: 0, transform: 'scale(0)', opacity: 1 }, { offset: t, transform: 'scale(0)', opacity: 1 },
    { offset: t + 0.015, transform: 'scale(' + big + ')', opacity: 1 }, { offset: t + 0.035, transform: 'scale(1)', opacity: 1 },
    { offset: OUT[0], transform: 'scale(1)', opacity: 1 }, { offset: OUT[1], transform: 'scale(1)', opacity: 0 },
    { offset: OUT[1] + 0.01, transform: 'scale(0)', opacity: 0 }, { offset: 1, transform: 'scale(0)', opacity: 1 }]);

  // 1) команда появляется, каждый ведёт дорожку к центру и несёт по ней свою часть знака
  wrap.querySelectorAll('.site-live__member').forEach((c, i) => pop(c, 0.02 + i * 0.012, 1.5));
  wrap.querySelectorAll('.site-live__tracks path').forEach((p, i) => draw(p, FLY[i], 0.05));
  TEAM.forEach((m, i) => {
    const k = PIECE[i], t = FLY[i] + 0.02;
    // сдвиг от места в знаке к члену команды — в единицах знака (части лежат внутри масштаба K)
    const from = 'translate(' + ((m[0] - mid[k][0]) / K).toFixed(2) + 'px,' + ((m[1] - mid[k][1]) / K).toFixed(2) + 'px) scale(.2)';
    run(pieces[k], [
      { offset: 0, transform: from, opacity: 0 }, { offset: t, transform: from, opacity: 0 },
      { offset: t + 0.01, transform: from, opacity: 1, easing: 'cubic-bezier(.2,.7,.2,1)' },
      { offset: t + 0.08, transform: 'translate(0px,0px) scale(1.06)', opacity: 1 }, { offset: t + 0.1, transform: 'translate(0px,0px) scale(1)', opacity: 1 },
      { offset: OUT[0], transform: 'translate(0px,0px) scale(1)', opacity: 1 }, { offset: OUT[1], transform: 'translate(0px,0px) scale(1.04)', opacity: 0 },
      { offset: OUT[1] + 0.01, transform: from, opacity: 0 }, { offset: 1, transform: from, opacity: 0 }]);
  });
  // знак собран: короткая вспышка, свечение и пульсирующее кольцо
  run(wrap.querySelector('.site-live__mark'), [
    { offset: 0, transform: 'scale(1)' }, { offset: DONE, transform: 'scale(1)' }, { offset: DONE + 0.015, transform: 'scale(1.06)' },
    { offset: DONE + 0.04, transform: 'scale(1)' }, { offset: 1, transform: 'scale(1)' }]);
  fadeIn(wrap.querySelector('.site-live__glow'), DONE, 0.06);
  fadeIn(wrap.querySelector('.site-live__halo'), DONE, 0.02);
  wrap.querySelector('.site-live__ring').animate(
    [{ transform: 'scale(1)', opacity: 0.6 }, { transform: 'scale(1.5)', opacity: 0 }],
    { duration: 2600, iterations: Infinity, easing: 'cubic-bezier(.16,1,.3,1)' });
  // 2) связи к бизнесам, бизнес вспыхивает, когда связь дошла, и у него поднимаются столбики
  wrap.querySelectorAll('.site-live__links > g').forEach((g, i) => g.querySelectorAll('path').forEach(p => draw(p, BIZ[i][3], LINK)));
  wrap.querySelectorAll('.site-live__bizdots circle').forEach((c, i) => pop(c, BIZ[i][3] + LINK - 0.004, 1.6));
  wrap.querySelectorAll('.site-live__biz > g').forEach((g, i) => g.querySelectorAll('rect').forEach((r, j) => {
    const s = BIZ[i][3] + LINK + 0.01 + j * 0.012, low = 'scaleY(0)';
    run(r, [
      { offset: 0, transform: low }, { offset: s, transform: low, easing: 'cubic-bezier(.16,1,.3,1)' },
      { offset: s + 0.1, transform: 'scaleY(1)' }, { offset: OUT[0], transform: 'scaleY(1)', easing: 'cubic-bezier(.4,0,.2,1)' },
      { offset: OUT[1] + 0.02, transform: low }, { offset: 1, transform: low }]);
  }));
  // 3) сообщество: пунктирная цепь бизнесов, от команды к ним бегут огоньки
  fadeIn(wrap.querySelector('.site-live__trend'), 0.66, 0.1);
  fadeIn(wrap.querySelector('.site-live__pulses'), 0.64, 0.04);
  wrap.querySelectorAll('.site-live__pulses circle').forEach((c, i) => {
    const a = TEAM[BIZ[i][2]], b = BIZ[i];
    c.animate([
      { transform: 'translate(' + a[0] + 'px,' + a[1] + 'px) scale(.4)', opacity: 0 },
      { offset: 0.15, opacity: 1 },
      { offset: 0.85, opacity: 1 },
      { transform: 'translate(' + b[0] + 'px,' + b[1] + 'px) scale(1)', opacity: 0 }],
      { duration: 2400 + (i % 3) * 400, delay: i * 330, iterations: Infinity, easing: 'cubic-bezier(.45,0,.55,1)' });
  });
})();

/* ================= живой фон «Услуги»: «Оценка → улучшение → рост» =================
   Тот же язык, что у графика главной (сетка, синие столбики, линия роста с отметками, оранжевая точка
   с пульсирующим кольцом), сюжет — по тексту «Оценки бизнеса»: «изучим все бизнес-процессы… оценим сегодняшнюю
   ситуацию… поможем улучшить те области вашего бизнеса, которые наиболее критичны».
   1) появляются столбики — показатели бизнеса, неровные, часть заметно проседает;
   2) оценка: слева направо проходит линия-сканер; проседающие столбики загораются оранжевым, над ними — отметка;
   3) улучшение: оранжевые столбики подтягиваются вверх и становятся синими, остальные тоже чуть подрастают;
   4) рост: над столбиками волной слева направо прорисовывается линия роста, в конце — оранжевая точка «сейчас».
   Цикл 20 секунд, потом картина гаснет и начинается сначала (сброс идёт, пока она невидима).
   Картина по центру и целиком в окне (слой meet), сетка заполняет всё окно (слой slice).
   Двигаются только transform и opacity; в спрятанной вкладке браузер анимацию не рисует.
   «Уменьшить движение» в системе — картина сразу стоит в финале: ровные столбики и линия роста. */
(function liveAudit(){
  if (document.body.dataset.page !== 'services' || PHONE) return;
  const P = 20000;                                   // длина цикла, мс
  const OUT = [0.86, 0.94];                          // гаснет с 86% по 94%
  const SCAN = [0.10, 0.38];                         // сканер идёт слева направо
  const FIX = 0.42;                                  // с этого момента критичные столбики подтягиваются
  const GROW = [0.58, 0.76];                         // волна линии роста
  const N = 16, BW = 28, STEP = 66, X0 = 720 - ((N - 1) * STEP + BW) / 2, BASE = 600;   // основание поднято, чтобы проседающие столбики были видны над карточками
  const H = [100, 108, 116, 126, 136, 148, 160, 174, 190, 208, 228, 250, 274, 300, 328, 358];   // финальные высоты — рост ускоряется; слева пологий, чтобы линия не подходила к абзацу
  const WEAK = [1, 4, 7, 13];                        // проседающие, «наиболее критичные» области
  const LOW = i => WEAK.includes(i) ? 0.55 : 0.88;   // с какой доли высоты столбик начинает
  const SX = [X0 - 40, X0 + (N - 1) * STEP + BW + 40];   // откуда и докуда идёт сканер
  const cx = i => X0 + i * STEP + BW / 2;
  const PTS = H.map((h, i) => [i === 0 ? X0 : i === N - 1 ? X0 + (N - 1) * STEP + BW : cx(i), BASE - h - 36]);   // от края первого столбика до края последнего
  const SCAN_TOP = BASE - H[N - 1] - 70;             // сканер выше самого высокого столбика и линии роста
  const LX = [PTS[0][0] - 10, PTS[N - 1][0] + 20];   // откуда и докуда открывается линия роста
  let grid = '';
  for (let x = 60; x < 1440; x += 60) grid += 'M' + x + ' 0V900';
  for (let y = 60; y < 900; y += 60) grid += 'M0 ' + y + 'H1440';
  const line = PTS.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ');
  const end = PTS[N - 1];
  const wrap = document.createElement('div');
  wrap.className = 'site-live';
  wrap.setAttribute('aria-hidden', 'true');
  wrap.innerHTML =
    '<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" focusable="false">' +
    '<defs>' +
      '<radialGradient id="aGlow" cx="0.5" cy="0.55" r="0.6"><stop offset="0" stop-color="#5AA9E6" stop-opacity=".12"/><stop offset="1" stop-color="#5AA9E6" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="aBar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5AA9E6" stop-opacity=".42"/><stop offset="1" stop-color="#5AA9E6" stop-opacity=".06"/></linearGradient>' +
      '<linearGradient id="aWeak" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6882B" stop-opacity=".75"/><stop offset="1" stop-color="#F6882B" stop-opacity=".12"/></linearGradient>' +
      '<linearGradient id="aArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5AA9E6" stop-opacity=".14"/><stop offset="1" stop-color="#5AA9E6" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="aScan" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5AA9E6" stop-opacity="0"/><stop offset="1" stop-color="#5AA9E6" stop-opacity=".16"/></linearGradient>' +
      '<clipPath id="aReveal"><rect class="site-live__sweep" width="' + LX[1] + '" height="900"/></clipPath>' +
    '</defs>' +
    '<rect width="1440" height="900" fill="url(#aGlow)"/>' +
    '<path d="' + grid + '" stroke="#FFFFFF" stroke-opacity=".035" fill="none"/>' +
    // сетка и отсвет заполняют всё окно, сама картина вписывается в окно целиком и стоит по центру
    '</svg><svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid meet" focusable="false">' +
    '<g class="site-live__scene">' +
    // столбики: синий и оранжевый слой в одной колонке, колонка растёт целиком
    '<g class="site-live__cols">' + H.map((h, i) => '<g class="site-live__col">' +
      '<rect x="' + (X0 + i * STEP) + '" y="' + (BASE - h) + '" width="' + BW + '" height="' + h + '" rx="5" fill="url(#aBar)"/>' +
      (WEAK.includes(i) ? '<rect class="site-live__weak" x="' + (X0 + i * STEP) + '" y="' + (BASE - h) + '" width="' + BW + '" height="' + h + '" rx="5" fill="url(#aWeak)" opacity="0"/>' : '') +
      '</g>').join('') + '</g>' +
    '<path d="M' + (X0 - 30) + ' ' + BASE + 'H' + (SX[1] - 10) + '" stroke="#FFFFFF" stroke-opacity=".12" stroke-width="1.5"/>' +
    // отметки над критичными столбиками — кольцо с точкой, на уровне верха проседающего столбика
    '<g class="site-live__flags" fill="none" stroke="#F6882B" stroke-width="2">' + WEAK.map(i => {
      const y = BASE - H[i] * LOW(i) - 24;
      return '<g class="site-live__flag" opacity="0"><circle cx="' + cx(i) + '" cy="' + y + '" r="9"/><circle cx="' + cx(i) + '" cy="' + y + '" r="3" fill="#F6882B" stroke="none"/></g>';
    }).join('') + '</g>' +
    // сканер: вертикальная линия со светлым шлейфом позади
    '<g class="site-live__scan" opacity="0"><rect x="-90" y="' + SCAN_TOP + '" width="90" height="' + (BASE + 10 - SCAN_TOP) + '" fill="url(#aScan)"/>' +
      '<path d="M0 ' + SCAN_TOP + 'V' + (BASE + 10) + '" stroke="#5AA9E6" stroke-opacity=".8" stroke-width="2"/></g>' +
    // линия роста с заливкой, открывается волной
    '<g class="site-live__drawn" clip-path="url(#aReveal)">' +
      '<path d="' + line + ' L' + end[0] + ' ' + BASE + ' L' + PTS[0][0] + ' ' + BASE + ' Z" fill="url(#aArea)"/>' +
      '<path d="' + line + '" stroke="#5AA9E6" stroke-opacity=".12" stroke-width="12" fill="none" stroke-linejoin="round" stroke-linecap="round"/>' +
      '<path d="' + line + '" stroke="#5AA9E6" stroke-opacity=".7" stroke-width="3" fill="none" stroke-linejoin="round" stroke-linecap="round"/>' +
    '</g>' +
    '<g class="site-live__dots" fill="#1A2330" stroke="#5AA9E6" stroke-width="2.5">' + PTS.slice(0, -1).filter((_, i) => i % 3 === 0).map(p => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="5"/>').join('') + '</g>' +
    '<g class="site-live__now">' +
      '<circle class="site-live__ring" cx="' + end[0] + '" cy="' + end[1] + '" r="7" fill="none" stroke="#F6882B" stroke-width="2"/>' +
      '<circle cx="' + end[0] + '" cy="' + end[1] + '" r="7" fill="#F6882B"/>' +
    '</g>' +
    '</g>' +
    '</svg>';
  document.body.prepend(wrap);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !wrap.animate) return;   // без движения: картина в финале

  const run = (el, frames, opt) => el.animate(frames, Object.assign({ duration: P, iterations: Infinity }, opt));
  const scanAt = x => SCAN[0] + (SCAN[1] - SCAN[0]) * (x - SX[0]) / (SX[1] - SX[0]);
  const growAt = x => GROW[0] + (GROW[1] - GROW[0]) * Math.min(1, Math.max(0, (x - LX[0]) / (LX[1] - LX[0])));
  const RESET = OUT[1] + 0.01;                       // всё возвращается в начало, пока картина невидима

  // вся картина гаснет в конце и остаётся невидимой, пока её части возвращаются в начало
  run(wrap.querySelector('.site-live__scene'), [
    { offset: 0, opacity: 1 }, { offset: OUT[0], opacity: 1 }, { offset: OUT[1], opacity: 0 },
    { offset: 0.99, opacity: 0 }, { offset: 1, opacity: 1 }]);
  // 1) столбики появляются; 3) подтягиваются: критичные — с нижней доли до полной высоты, остальные — чуть-чуть
  let k = 0;
  wrap.querySelectorAll('.site-live__col').forEach((g, i) => {
    const weak = WEAK.includes(i), low = 'scaleY(' + LOW(i) + ')';
    const s = weak ? FIX + (k++) * 0.025 : FIX + 0.03;
    run(g, [
      { offset: 0, transform: 'scaleY(0)' }, { offset: 0.01 + i * 0.003, transform: 'scaleY(0)', easing: 'cubic-bezier(.16,1,.3,1)' },
      { offset: 0.07 + i * 0.003, transform: low }, { offset: s, transform: low, easing: 'cubic-bezier(.2,.8,.2,1)' },
      { offset: s + 0.08, transform: 'scaleY(1)' }, { offset: RESET, transform: 'scaleY(1)' },
      { offset: RESET + 0.001, transform: 'scaleY(0)' }, { offset: 1, transform: 'scaleY(0)' }]);
  });
  // 2) оценка: сканер проходит слева направо; критичный столбик загорается оранжевым, когда сканер до него доходит,
  //    и снова становится синим, пока подтягивается вверх
  run(wrap.querySelector('.site-live__scan'), [
    { offset: 0, transform: 'translateX(' + SX[0] + 'px)', opacity: 0 }, { offset: SCAN[0] - 0.02, transform: 'translateX(' + SX[0] + 'px)', opacity: 0 },
    { offset: SCAN[0], transform: 'translateX(' + SX[0] + 'px)', opacity: 1 }, { offset: SCAN[1], transform: 'translateX(' + SX[1] + 'px)', opacity: 1 },
    { offset: SCAN[1] + 0.03, transform: 'translateX(' + SX[1] + 'px)', opacity: 0 }, { offset: 1, transform: 'translateX(' + SX[1] + 'px)', opacity: 0 }]);
  k = 0;
  wrap.querySelectorAll('.site-live__weak').forEach((r, j) => {
    const t = scanAt(X0 + WEAK[j] * STEP), s = FIX + (k++) * 0.025;
    run(r, [
      { offset: 0, opacity: 0 }, { offset: t, opacity: 0 }, { offset: t + 0.015, opacity: 1 },
      { offset: s + 0.02, opacity: 1 }, { offset: s + 0.09, opacity: 0 }, { offset: 1, opacity: 0 }]);
  });
  k = 0;
  wrap.querySelectorAll('.site-live__flag').forEach((f, j) => {
    const t = scanAt(X0 + WEAK[j] * STEP), s = FIX + (k++) * 0.025;
    run(f, [
      { offset: 0, opacity: 0, transform: 'scale(0)' }, { offset: t, opacity: 0, transform: 'scale(0)' },
      { offset: t + 0.012, opacity: 1, transform: 'scale(1.4)' }, { offset: t + 0.03, opacity: 1, transform: 'scale(1)' },
      { offset: s, opacity: 1, transform: 'scale(1)' }, { offset: s + 0.04, opacity: 0, transform: 'scale(.6)' }, { offset: 1, opacity: 0, transform: 'scale(0)' }]);
  });
  // 4) рост: линия с заливкой открывается волной, отметки вспыхивают, когда волна до них доходит
  run(wrap.querySelector('.site-live__sweep'), [
    { offset: 0, transform: 'scaleX(0)' }, { offset: GROW[0], transform: 'scaleX(' + (LX[0] / LX[1]).toFixed(4) + ')' },
    { offset: GROW[1], transform: 'scaleX(1)' }, { offset: RESET, transform: 'scaleX(1)' },
    { offset: RESET + 0.001, transform: 'scaleX(0)' }, { offset: 1, transform: 'scaleX(0)' }]);
  const pop = (el, t, big) => run(el, [
    { offset: 0, transform: 'scale(0)' }, { offset: t, transform: 'scale(0)' },
    { offset: t + 0.012, transform: 'scale(' + big + ')' }, { offset: t + 0.03, transform: 'scale(1)' },
    { offset: RESET, transform: 'scale(1)' }, { offset: RESET + 0.001, transform: 'scale(0)' }, { offset: 1, transform: 'scale(0)' }]);
  const dotPts = PTS.slice(0, -1).filter((_, i) => i % 3 === 0);
  wrap.querySelectorAll('.site-live__dots circle').forEach((c, i) => pop(c, growAt(dotPts[i][0]), 1.5));
  pop(wrap.querySelector('.site-live__now'), growAt(end[0]), 1.4);
  wrap.querySelector('.site-live__ring').animate(
    [{ transform: 'scale(1)', opacity: 0.7 }, { transform: 'scale(3.2)', opacity: 0 }],
    { duration: 2400, iterations: Infinity, easing: 'cubic-bezier(.16,1,.3,1)' });
})();

/* ================= живой фон «Контакты»: четыре способа связаться (9 декабря 2026, по просьбе клиента) =================
   По карточкам страницы: адрес → телефон → график работы → почта. По центру над заголовком по очереди появляются крупные
   оранжевые значки: значок раскрывается из точки с замедлением в конце, стоит, потом плавно сжимается к центру и пропадает,
   а на его месте раскрывается следующий. За значками — мягкое оранжевое свечение, оно чуть разгорается с каждым новым значком.
   Цикл 12 секунд (по 3 на значок), без конца. Значки стоят в самой странице (.contact-signs), чтобы всегда быть
   ровно по центру над заголовком; в закреплённом слое фона остаются сетка и голубое свечение, как на других страницах.
   Двигаются только масштаб и прозрачность обычных блоков: такие анимации браузер ведёт на видеокарте,
   основной поток ими не занят — прокрутка остаётся плавной.
   «Уменьшить движение» в системе — стоит первый значок (адрес), без движения. */
(function liveContact(){
  if (document.body.dataset.page !== 'contacts') return;
  // страница в один экран: всегда открывается сверху, а не там, где её прокрутили в прошлый раз (решение клиента 9 декабря 2026)
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (!location.hash) scrollTo(0, 0);
  const SLOT = 3000, P = SLOT * 4;                   // по 3 с на значок, цикл 12 с
  const ICONS = [
    '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',                     // адрес
    '<path d="M5 3.5h3.2l1.6 4.2-2.1 1.3a11 11 0 0 0 5.3 5.3l1.3-2.1 4.2 1.6V17a2 2 0 0 1-2.2 2A15.5 15.5 0 0 1 3 5.7a2 2 0 0 1 2-2.2z"/>', // телефон
    '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',                                                               // график работы
    '<circle cx="12" cy="12" r="3.6"/><path d="M15.6 8.4v4.6a2.6 2.6 0 0 0 5.2 0V12a8.8 8.8 0 1 0-3.5 7"/>'];                     // почта (@)
  let grid = '';
  for (let x = 60; x < 1440; x += 60) grid += 'M' + x + ' 0V900';
  for (let y = 60; y < 900; y += 60) grid += 'M0 ' + y + 'H1440';
  const wrap = document.createElement('div');
  wrap.className = 'site-live';
  wrap.setAttribute('aria-hidden', 'true');
  wrap.innerHTML =
    '<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" focusable="false">' +
    '<defs><radialGradient id="cGlow" cx="0.5" cy="0.3" r="0.6"><stop offset="0" stop-color="#5AA9E6" stop-opacity=".1"/><stop offset="1" stop-color="#5AA9E6" stop-opacity="0"/></radialGradient></defs>' +
    '<rect width="1440" height="900" fill="url(#cGlow)"/>' +
    '<path d="' + grid + '" stroke="#FFFFFF" stroke-opacity=".035" fill="none"/>' +
    '</svg>';
  if (!PHONE) document.body.prepend(wrap);
  const holder = document.querySelector('.contact-signs'); if (!holder) return;
  holder.innerHTML = '<div class="contact-signs__halo"></div>' + ICONS.map(d =>
    '<div class="contact-signs__sign"><svg viewBox="0 0 24 24" fill="none" stroke="#F6882B" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" focusable="false">' + d + '</svg></div>').join('');
  const signs = holder.querySelectorAll('.contact-signs__sign');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !holder.animate) { signs[0].classList.add('is-still'); return; }

  const GROW = 0.075, HOLD = 0.19, END = 0.25;       // доли цикла внутри «слота» значка: раскрытие 0,9 с, стоит, сжатие 0,7 с
  const OUT = 'cubic-bezier(.16,1,.3,1)';            // раскрытие: быстро, с замедлением в конце
  const IN = 'cubic-bezier(.55,0,.8,.25)';           // сжатие к центру: плавно разгоняется
  signs.forEach((el, i) => {
    const s = i * END;
    el.animate([
      { offset: 0, transform: 'scale(0)', opacity: 0 },
      { offset: s, transform: 'scale(0)', opacity: 0, easing: OUT },
      { offset: s + GROW, transform: 'scale(1)', opacity: 1 },
      { offset: s + HOLD, transform: 'scale(1)', opacity: 1, easing: IN },
      { offset: s + END, transform: 'scale(0)', opacity: 0 },
      { offset: 1, transform: 'scale(0)', opacity: 0 }], { duration: P, iterations: Infinity });
  });
  holder.querySelector('.contact-signs__halo').animate([
    { offset: 0, transform: 'scale(.82)', opacity: 0.5, easing: OUT },
    { offset: GROW / END, transform: 'scale(1)', opacity: 1 },
    { offset: HOLD / END, transform: 'scale(1)', opacity: 1, easing: IN },
    { offset: 1, transform: 'scale(.82)', opacity: 0.5 }], { duration: SLOT, iterations: Infinity });
})();

/* ================= живой фон «Проекты»: «Партнёры → Sherikkon → сферы, семь проектов» =================
   По самим проектам на странице, без подписей — только точки и линии в языке графика главной
   (сетка, синие кольца, столбики, оранжевая точка Sherikkon с пульсирующим кольцом).
   Слева — три партнёра из подписей проектов (ПРООН, ЕС, ЕБРР), в центре — Sherikkon, справа — пять сфер:
   школы, компании, ОВиК-предприниматели, бизнес-ассоциации, туризм.
   Семь проектов идут по очереди, в том же порядке, что карточки на странице:
     1 «Поколение Альфа» → школы; 2 «Ценности на рабочем месте» → компании; 3 ОВиК для женщин-предпринимательниц;
     4 ОВиК в рамках проекта ПРООН; 5 бизнес-ассоциации, проект ЕС; 6 туризм, проект ЕБРР; 7 учителя и сотрудники школ.
   Где партнёр назван — огонёк идёт от него в Sherikkon; Sherikkon вспыхивает и отправляет оранжевый огонёк по дуге в сферу;
   сфера отвечает волной, у неё растут столбики (у школ и ОВиК — по два проекта, растут в два шага),
   а вокруг Sherikkon зажигается одно из семи делений — проект реализован.
   Когда горят все семь — картина гаснет и начинается сначала (сброс идёт, пока она невидима).
   Сетка заполняет всё окно (слой slice); картина увеличена и стоит по центру на весь экран (слой meet), под текстом и карточками.
   «Уменьшить движение» в системе — картина сразу стоит в финале: всё горит, столбики выросли, семь делений. */
(function liveProjects(){
  if (document.body.dataset.page !== 'projects' || PHONE) return;
  const P = 22000;                                   // длина цикла, мс
  const OUT = [0.86, 0.94];                          // гаснет с 86% по 94%
  const RESET = OUT[1] + 0.01;
  const HUB = [1090, 286];
  const PART = [[850, 186], [850, 286], [850, 386]];                               // ПРООН, ЕС, ЕБРР
  const SPH = [[1318, 126], [1318, 206], [1318, 286], [1318, 366], [1318, 446]];    // школы, компании, ОВиК, ассоциации, туризм
  // проекты по порядку карточек: [сфера, партнёр (−1 — не назван)]
  const PROJ = [[0, -1], [1, -1], [2, -1], [2, 0], [3, 1], [4, 2], [0, -1]];
  const T = PROJ.map((_, k) => 0.13 + k * 0.095);    // когда начинается каждый проект
  const TRIP_P = 0.035, TRIP_S = 0.04;
  const hubAt = k => PROJ[k][1] < 0 ? T[k] : T[k] + TRIP_P;
  const go = k => hubAt(k) + 0.01;
  const arrive = k => go(k) + TRIP_S;
  const BARS = [18, 30, 42];
  const RING = 30;
  const C = [1110, 282], K = 1.8;                     // центр картины и увеличение до размера окна                                   // радиус кольца из семи делений
  const curve = (a, b) => [a, [a[0] + 125, a[1]], [b[0] - 125, b[1]], b];
  const cd = c => 'M' + c[0].join(' ') + 'C' + c[1].join(' ') + ' ' + c[2].join(' ') + ' ' + c[3].join(' ');
  const bez = (c, t) => [0, 1].map(j => Math.pow(1 - t, 3) * c[0][j] + 3 * Math.pow(1 - t, 2) * t * c[1][j] + 3 * (1 - t) * t * t * c[2][j] + t * t * t * c[3][j]);
  const ease = u => u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u);
  const PC = PART.map(p => curve(p, HUB)), SC = SPH.map(s => curve(HUB, s));
  const arc = k => {                                 // k-е деление кольца, начиная сверху, по часовой
    const a0 = (-90 + k * 360 / 7 + 5) * Math.PI / 180, a1 = (-90 + (k + 1) * 360 / 7 - 5) * Math.PI / 180;
    const p = a => (HUB[0] + RING * Math.cos(a)).toFixed(1) + ' ' + (HUB[1] + RING * Math.sin(a)).toFixed(1);
    return 'M' + p(a0) + 'A' + RING + ' ' + RING + ' 0 0 1 ' + p(a1);
  };
  let grid = '';
  for (let x = 60; x < 1440; x += 60) grid += 'M' + x + ' 0V900';
  for (let y = 60; y < 900; y += 60) grid += 'M0 ' + y + 'H1440';
  const wrap = document.createElement('div');
  wrap.className = 'site-live';
  wrap.setAttribute('aria-hidden', 'true');
  wrap.innerHTML =
    '<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" focusable="false">' +
    '<defs>' +
      '<radialGradient id="pGlow" cx="0.5" cy="0.5" r="0.65"><stop offset="0" stop-color="#5AA9E6" stop-opacity=".13"/><stop offset="1" stop-color="#5AA9E6" stop-opacity="0"/></radialGradient>' +
    '</defs>' +
    '<rect width="1440" height="900" fill="url(#pGlow)"/>' +
    '<path d="' + grid + '" stroke="#FFFFFF" stroke-opacity=".035" fill="none"/>' +
    '</svg><svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid meet" focusable="false">' +
    '<defs>' +
      '<radialGradient id="pHub"><stop offset="0" stop-color="#F6882B" stop-opacity=".24"/><stop offset="1" stop-color="#F6882B" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="pBar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5AA9E6" stop-opacity=".65"/><stop offset="1" stop-color="#5AA9E6" stop-opacity=".1"/></linearGradient>' +
    '</defs>' +
    // вся картина увеличена и стоит по центру окна — фоном на весь экран, под текстом и карточками
    '<g class="site-live__scene"><g transform="translate(720 450) scale(' + K + ') translate(' + (-C[0]) + ' ' + (-C[1]) + ')">' +
      '<circle class="site-live__glow" cx="' + HUB[0] + '" cy="' + HUB[1] + '" r="230" fill="url(#pHub)"/>' +
      // все возможные пути — тонкие; пройденные проектами — горят
      '<g class="site-live__links" fill="none" stroke="#FFFFFF" stroke-opacity=".12" stroke-width="1.5" stroke-linecap="round">' +
        PC.concat(SC).map(c => '<path d="' + cd(c) + '"/>').join('') + '</g>' +
      '<g class="site-live__lit" fill="none" stroke-linecap="round">' +
        PC.map(c => '<g><path d="' + cd(c) + '" stroke="#5AA9E6" stroke-opacity=".12" stroke-width="8"/><path d="' + cd(c) + '" stroke="#5AA9E6" stroke-opacity=".7" stroke-width="2"/></g>').join('') +
        SC.map(c => '<g><path d="' + cd(c) + '" stroke="#5AA9E6" stroke-opacity=".12" stroke-width="8"/><path d="' + cd(c) + '" stroke="#5AA9E6" stroke-opacity=".75" stroke-width="2.4"/></g>').join('') +
      '</g>' +
      // столбики роста у сфер
      '<g class="site-live__biz" fill="url(#pBar)">' +
        SPH.map(s => '<g>' + BARS.map((h, j) => '<rect x="' + (s[0] + 22 + j * 16) + '" y="' + (s[1] + 14 - h) + '" width="12" height="' + h + '" rx="3"/>').join('') + '</g>').join('') +
      '</g>' +
      // волна у сферы, когда в неё пришёл проект
      '<g class="site-live__waves" fill="none" stroke="#5AA9E6" stroke-width="2">' +
        PROJ.map(p => '<circle class="site-live__ring" cx="' + SPH[p[0]][0] + '" cy="' + SPH[p[0]][1] + '" r="9" opacity="0"/>').join('') +
      '</g>' +
      // партнёры: кольцо с точкой и тонким ореолом; сферы: кольцо
      '<g class="site-live__partners">' +
        PART.map(p => '<g class="site-live__node">' +
          '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="21" fill="none" stroke="#5AA9E6" stroke-opacity=".25" stroke-width="1.5"/>' +
          '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="12" fill="#1A2330" stroke="#5AA9E6" stroke-width="3"/>' +
          '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4" fill="#5AA9E6"/></g>').join('') +
      '</g>' +
      // сфера: тусклое кольцо, пока проект не пришёл; потом кольцо загорается, внутри ядро, вокруг ореол — сфера активна
      '<g class="site-live__spheres">' +
        SPH.map(s => '<g>' +
          '<circle class="site-live__aura" cx="' + s[0] + '" cy="' + s[1] + '" r="21" fill="none" stroke="#5AA9E6" stroke-opacity=".3" stroke-width="1.5"/>' +
          '<circle class="site-live__node" cx="' + s[0] + '" cy="' + s[1] + '" r="10" fill="#1A2330" stroke="#5AA9E6" stroke-width="3"/>' +
          '<circle class="site-live__core" cx="' + s[0] + '" cy="' + s[1] + '" r="4.5" fill="#5AA9E6"/></g>').join('') +
      '</g>' +
      // Sherikkon: медленно вращающийся пунктир, кольцо из семи делений, оранжевая точка
      '<circle class="site-live__orbit" cx="' + HUB[0] + '" cy="' + HUB[1] + '" r="56" fill="none" stroke="#FFFFFF" stroke-opacity=".12" stroke-width="1.5" stroke-dasharray="5 9"/>' +
      '<g fill="none" stroke-width="4" stroke-linecap="round">' +
        PROJ.map((_, k) => '<path d="' + arc(k) + '" stroke="#FFFFFF" stroke-opacity=".12"/>').join('') +
      '</g>' +
      '<g class="site-live__done" fill="none" stroke="#F6882B" stroke-width="4" stroke-linecap="round">' +
        PROJ.map((_, k) => '<path d="' + arc(k) + '"/>').join('') +
      '</g>' +
      '<g class="site-live__now">' +
        '<circle class="site-live__ring site-live__beat" cx="' + HUB[0] + '" cy="' + HUB[1] + '" r="12" fill="none" stroke="#F6882B" stroke-width="2"/>' +
        '<circle class="site-live__node site-live__hub" cx="' + HUB[0] + '" cy="' + HUB[1] + '" r="12" fill="#F6882B"/>' +
      '</g>' +
      '<g class="site-live__pulses">' +
        PROJ.map(() => '<circle r="5" fill="#F6882B" opacity="0"/>').join('') +
        PART.map(() => '<circle r="5" fill="#EEF1F5" opacity="0"/>').join('') +
      '</g>' +
    '</g></g>' +
    '</svg>';
  document.body.prepend(wrap);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !wrap.animate) return;   // без движения: финал

  const run = (el, frames, opt) => el.animate(frames, Object.assign({ duration: P, iterations: Infinity }, opt));
  const hold = (t, from, to, prop, span, ez) => [
    { offset: 0, [prop]: from }, { offset: t, [prop]: from, easing: ez || 'linear' }, { offset: t + span, [prop]: to },
    { offset: RESET, [prop]: to }, { offset: RESET + 0.001, [prop]: from }, { offset: 1, [prop]: from }];
  const pop = (el, t, big) => run(el, [
    { offset: 0, transform: 'scale(0)' }, { offset: t, transform: 'scale(0)' },
    { offset: t + 0.012, transform: 'scale(' + big + ')' }, { offset: t + 0.03, transform: 'scale(1)' },
    { offset: RESET, transform: 'scale(1)' }, { offset: RESET + 0.001, transform: 'scale(0)' }, { offset: 1, transform: 'scale(0)' }]);
  const blink = (el, times) => run(el, [{ offset: 0, transform: 'scale(1)' }].concat(...times.map(t => [
    { offset: t, transform: 'scale(1)' }, { offset: t + 0.008, transform: 'scale(1.4)' }, { offset: t + 0.025, transform: 'scale(1)' }]),
    [{ offset: 1, transform: 'scale(1)' }]), { composite: 'add' });
  // огонёк бежит по дуге: точки кривой, плавный разгон и торможение
  const travel = (el, c, s, trip) => {
    const N = 14, tr = p => 'translate(' + p[0].toFixed(1) + 'px,' + p[1].toFixed(1) + 'px)';
    const fr = [{ offset: 0, transform: tr(c[0]), opacity: 0 }, { offset: s, transform: tr(c[0]), opacity: 0 }];
    for (let i = 1; i < N; i++) fr.push({ offset: s + trip * ease(i / N), transform: tr(bez(c, i / N)), opacity: 1 });
    fr.push({ offset: s + trip, transform: tr(c[3]), opacity: 0 }, { offset: 1, transform: tr(c[3]), opacity: 0 });
    run(el, fr);
  };

  // вся картина гаснет в конце и остаётся невидимой, пока её части возвращаются в начало
  run(wrap.querySelector('.site-live__scene'), [
    { offset: 0, opacity: 1 }, { offset: OUT[0], opacity: 1 }, { offset: OUT[1], opacity: 0 },
    { offset: 0.99, opacity: 0 }, { offset: 1, opacity: 1 }]);
  // 1) появляются Sherikkon, партнёры, сферы и тонкие пути
  pop(wrap.querySelector('.site-live__now'), 0.02, 1.4);
  run(wrap.querySelector('.site-live__glow'), hold(0.02, 0, 1, 'opacity', 0.06));
  wrap.querySelector('.site-live__beat').animate(
    [{ transform: 'scale(1)', opacity: 0.7 }, { transform: 'scale(3)', opacity: 0 }],
    { duration: 2400, iterations: Infinity, easing: 'cubic-bezier(.16,1,.3,1)' });
  wrap.querySelector('.site-live__orbit').animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: 90000, iterations: Infinity });
  wrap.querySelectorAll('.site-live__partners .site-live__node').forEach((g, i) => pop(g, 0.04 + i * 0.012, 1.4));
  const spheres = wrap.querySelectorAll('.site-live__spheres .site-live__node');
  spheres.forEach((c, i) => pop(c, 0.06 + i * 0.01, 1.5));
  wrap.querySelectorAll('.site-live__links path').forEach((p, i) => run(p, hold(0.07 + (i % 5) * 0.006, 0, 1, 'opacity', 0.04)));
  // 2) семь проектов по очереди
  const lit = wrap.querySelectorAll('.site-live__lit > g');
  const pulses = wrap.querySelectorAll('.site-live__pulses circle');
  const waves = wrap.querySelectorAll('.site-live__waves circle');
  const done = wrap.querySelectorAll('.site-live__done path');
  const litAt = {}, hubTimes = [], sphTimes = SPH.map(() => []), barSteps = SPH.map(() => []);
  PROJ.forEach(([s, v], k) => {
    if (v >= 0) {
      travel(pulses[PROJ.length + v], PC[v], T[k], TRIP_P);
      litAt['p' + v] = litAt['p' + v] === undefined ? T[k] + TRIP_P - 0.01 : litAt['p' + v];
    }
    hubTimes.push(hubAt(k));
    travel(pulses[k], SC[s], go(k), TRIP_S);
    litAt['s' + s] = litAt['s' + s] === undefined ? arrive(k) - 0.01 : litAt['s' + s];
    sphTimes[s].push(arrive(k));
    barSteps[s].push(arrive(k));
    run(waves[k], [
      { offset: 0, transform: 'scale(1)', opacity: 0 }, { offset: arrive(k) - 0.001, transform: 'scale(1)', opacity: 0 },
      { offset: arrive(k), transform: 'scale(1)', opacity: 0.9, easing: 'cubic-bezier(.16,1,.3,1)' },
      { offset: arrive(k) + 0.06, transform: 'scale(3.2)', opacity: 0 }, { offset: 1, transform: 'scale(3.2)', opacity: 0 }]);
    run(done[k], hold(arrive(k), 0, 1, 'opacity', 0.02));
  });
  PART.forEach((_, v) => run(lit[v], hold(litAt['p' + v], 0, 1, 'opacity', 0.025)));
  SPH.forEach((_, s) => run(lit[3 + s], hold(litAt['s' + s], 0, 1, 'opacity', 0.025)));
  blink(wrap.querySelector('.site-live__hub'), hubTimes);
  spheres.forEach((c, s) => blink(c, sphTimes[s]));
  //    первый проект в сфере её активирует: кольцо разгорается, появляются ядро и ореол
  spheres.forEach((c, s) => run(c, hold(sphTimes[s][0], 0.35, 1, 'opacity', 0.015)));
  wrap.querySelectorAll('.site-live__core').forEach((c, s) => pop(c, sphTimes[s][0], 1.8));
  wrap.querySelectorAll('.site-live__aura').forEach((c, s) => pop(c, sphTimes[s][0] + 0.008, 1.4));
  //    столбики: один проект — сразу в полный рост; два проекта — в два шага
  wrap.querySelectorAll('.site-live__biz > g').forEach((g, s) => g.querySelectorAll('rect').forEach((r, j) => {
    const steps = barSteps[s], lv = steps.length > 1 ? [0.55, 1] : [1];
    const fr = [{ offset: 0, transform: 'scaleY(0)' }];
    let prev = 0;
    steps.forEach((t, n) => {
      const a = t + j * 0.012;
      fr.push({ offset: a, transform: 'scaleY(' + prev + ')', easing: 'cubic-bezier(.16,1,.3,1)' }, { offset: a + 0.06, transform: 'scaleY(' + lv[n] + ')' });
      prev = lv[n];
    });
    fr.push({ offset: RESET, transform: 'scaleY(1)' }, { offset: RESET + 0.001, transform: 'scaleY(0)' }, { offset: 1, transform: 'scaleY(0)' });
    run(r, fr);
  }));
})();

/* ================= «Оставить заявку» → карточка заявки встаёт посередине окна =================
   Раньше браузер просто прыгал к якорю, и карточка прилипала к меню. Теперь она встаёт по центру свободной части окна
   (под меню); если карточка выше этой части — её верх встаёт сразу под меню. С другой страницы (index.html#leadFields) — так же после загрузки. */
(function leadJump(){
  const card = document.querySelector('.home-consult__card'); if (!card) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  function go(smooth){
    const bar = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const r = card.getBoundingClientRect();
    const top = Math.max(bar, (innerHeight + bar - r.height) / 2);
    scrollTo({ top: Math.max(0, scrollY + r.top - top), behavior: smooth && !calm.matches ? 'smooth' : 'auto' });
  }
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href="#leadFields"]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault(); go(true);
    if (location.hash !== '#leadFields') history.pushState(null, '', '#leadFields');
  });
  if (location.hash === '#leadFields') { go(false); addEventListener('load', () => go(false), { once: true }); }
  addEventListener('hashchange', () => { if (location.hash === '#leadFields') go(true); });
})();

/* ================= телефон, до 900 px: своя раскладка, а не сжатый компьютерный вид (просьба клиента 10 декабря 2026) =================
   1) Меню — шапка с логотипом, звонком и кнопкой «Меню»; по нажатию остров раскрывается вниз: вкладки, языки, «Оставить заявку».
   2) Длинные тексты показаны первыми строками, остальное — по «Подробнее» (ничего не убрано, только свёрнуто).
   3) Окна биографий и проектов выезжают снизу, их можно смахнуть вниз. */
(function mobile(){
  const MQ = matchMedia('(max-width: 900px)');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;

  // ---- 1) меню ----
  const side = $('.side'), burger = $('.side__burger');
  const menuOpen = () => side.classList.contains('is-open');
  function setMenu(on){
    side.classList.toggle('is-open', on);
    burger.setAttribute('aria-expanded', String(on));
    root.classList.toggle('menu-on', on);
  }
  if (side && burger) {
    burger.addEventListener('click', e => { e.stopPropagation(); setMenu(!menuOpen()); });
    side.addEventListener('click', e => { if (e.target.closest('a[href]')) setMenu(false); });
    document.addEventListener('click', e => { if (menuOpen() && !side.contains(e.target)) setMenu(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && menuOpen()) { setMenu(false); burger.focus(); } });
    MQ.addEventListener('change', () => setMenu(false));
  }

  // ---- 2) «Подробнее» ----
  // одиночные тексты: [селектор, сколько строк видно]; свёрнутый текст — пара строк и «…», под ним «Подробнее» (решение клиента 11 декабря 2026)
  const SOLO = [
    ['body:not([data-page="services"]):not([data-page="projects"]) .site-head--page .site-lede', 3],   // вводные абзацы «Услуг» и «Проектов» не сворачиваем — они короткие (решение клиента 11 декабря 2026)
    ['.about-dirs__item .sk-tile__text', 2],
    ['.about-timeline p', 3],
    ['[data-page="services"] .sk-container--m .site-lede', 3],
    ['.home-results__col .sk-tile__text', 2]
  ];
  let units = [];
  const lineH = el => parseFloat(getComputedStyle(el).lineHeight) || 24;
  function label(u){ u.b.firstChild.textContent = I18N[lang][u.open ? 'm.less' : 'ui.more']; }
  function cut(el, lines, anim){
    const h = Math.round(lineH(el) * lines);
    if (anim && !calm.matches) { el.style.maxHeight = el.scrollHeight + 'px'; el.offsetHeight; }
    el.style.setProperty('--m-lines', lines);
    el.style.maxHeight = h + 'px';
    // «…» в конце видимых строк (line-clamp) — после того, как блок досворачивался, иначе текст обрежется раньше, чем сойдётся высота
    if (!anim || calm.matches) { el.classList.add('m-cut'); return; }
    el.addEventListener('transitionend', function done(e){ if (e.target !== el) return; el.removeEventListener('transitionend', done); if (el.style.maxHeight === h + 'px') el.classList.add('m-cut'); });
  }
  function uncut(el){
    el.classList.remove('m-cut');
    if (calm.matches) { el.style.maxHeight = 'none'; return; }
    el.style.maxHeight = el.scrollHeight + 'px';
    el.addEventListener('transitionend', function done(e){ if (e.target !== el) return; el.removeEventListener('transitionend', done); if (el.classList.contains('m-clip') && !el.classList.contains('m-cut')) el.style.maxHeight = 'none'; });
  }
  function toggle(u){
    u.open = !u.open;
    u.box.classList.toggle('m-open', u.open);
    u.b.setAttribute('aria-expanded', String(u.open));
    label(u);
    u.texts.forEach(([el, n]) => u.open ? uncut(el) : cut(el, n, true));
    if (!u.open) {   // свернули длинный текст — возвращаемся к его началу, если оно ушло под меню
      const top = u.box.getBoundingClientRect().top, bar = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
      if (top < bar) scrollTo({ top: scrollY + top - bar, behavior: calm.matches ? 'auto' : 'smooth' });
    }
  }
  function makeBtn(){
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'm-more'; b.setAttribute('aria-expanded', 'false');
    const i = document.createElement('i'); i.setAttribute('aria-hidden', 'true');
    b.append(document.createElement('span'), i);
    return b;
  }
  function add(box, texts, after){
    const u = { box, texts, open: false, b: makeBtn() };
    box.classList.add('m-group');
    texts.forEach(([el, n]) => { el.classList.add('m-clip'); cut(el, n, false); });
    after.after(u.b);
    label(u);
    u.b.addEventListener('click', () => toggle(u));
    units.push(u);
  }
  function setup(){
    if (!MQ.matches) return;
    SOLO.forEach(([sel, n]) => $$(sel).forEach(el => {
      if (el.closest('[hidden]') || el.classList.contains('m-clip')) return;
      if (el.scrollHeight <= lineH(el) * (n + 1.5)) return;   // почти помещается — не сворачиваем ради одной строки
      add(el, [[el, n]], el);
    }));
    $$('.svc-block__card').forEach(card => {
      const p = $('.svc-block__text', card), list = $('.site-checks', card);
      const texts = p && p.scrollHeight > lineH(p) * 4.5 ? [[p, 3]] : [];
      if (!texts.length && !list) return;   // карточка услуги: название, пара строк описания и «Подробнее»; весь список тем — внутри (решение клиента 11 декабря 2026)
      add(card, texts, $('.svc-block__list', card) || card.lastElementChild);
    });
  }
  function teardown(){
    units.forEach(u => {
      u.b.remove();
      u.box.classList.remove('m-group', 'm-open');
      u.texts.forEach(([el]) => { el.classList.remove('m-clip', 'm-cut'); el.style.maxHeight = ''; el.style.removeProperty('--m-lines'); });
    });
    units = [];
  }
  const reset = () => { teardown(); setup(); };
  document.addEventListener('sk:lang', reset);
  MQ.addEventListener('change', reset);
  let w = innerWidth, rt = 0;
  addEventListener('resize', () => { if (innerWidth === w) return; w = innerWidth; clearTimeout(rt); rt = setTimeout(reset, 200); });

  // ---- 3) окна снизу: смахнуть вниз — закрыть ----
  $$('.bio-layer').forEach(layer => {
    const box = $('.bio', layer), scrim = $('.bio-scrim', layer);
    let y0 = null, dy = 0;
    box.addEventListener('touchstart', e => { if (!MQ.matches || box.scrollTop > 0) { y0 = null; return; } y0 = e.touches[0].clientY; dy = 0; }, { passive: true });
    box.addEventListener('touchmove', e => {
      if (y0 == null) return;
      dy = e.touches[0].clientY - y0;
      if (dy <= 0) { box.style.transform = ''; box.style.transition = ''; return; }
      e.preventDefault();
      box.style.transition = 'none';
      box.style.transform = 'translateY(' + dy + 'px)';
    }, { passive: false });
    box.addEventListener('touchend', () => {
      if (y0 == null) return;
      y0 = null;
      box.style.transition = ''; box.style.transform = '';
      if (dy > 90) scrim.click();
    });
  });
})();

Sherikkon.init(document);
applyLang(pickLang());
})();
