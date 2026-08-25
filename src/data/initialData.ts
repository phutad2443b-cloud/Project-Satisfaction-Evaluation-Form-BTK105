import { EvaluationResponse, Project, SchoolSettings, SystemUser } from '../types';

export const DEFAULT_SCHOOL_SETTINGS: SchoolSettings = {
  schoolName: 'โรงเรียนบ้านตลาดเขตมิตรภาพที่ 105',
  affiliation: 'สำนักงานเขตพื้นที่การศึกษาประถมศึกษากาญจนบุรี เขต 2',
  district: 'อำเภอพนมทวน',
  province: 'จังหวัดกาญจนบุรี',
  logoUrl: '',
  primaryColor: '#ec4899', // Pink (สีชมพู)
  accentColor: '#0284c7',  // Sky Blue (สีฟ้า)
  themePreset: 'pink-sky',
  googleSheetWebhookUrl: 'https://script.google.com/macros/s/AKfycbz_SAMPLE_TALATKHET_APP_SCRIPT_URL/exec',
  googleSheetId: '1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms',
  googleSheetName: 'ประเมินความพึงพอใจ_2567',
  adminPasswordHash: 'admin123', // default plain for client testing
};

export const DEFAULT_SYSTEM_USERS: SystemUser[] = [
  {
    id: 'u1',
    username: 'admin',
    name: 'นายอดิศักดิ์ มิตรภาพ (ผู้อำนวยการโรงเรียน)',
    role: 'admin',
    department: 'ฝ่ายบริหารงานทั่วไป',
    email: 'director@talatkhet105.ac.th',
  },
  {
    id: 'u2',
    username: 'teacher_somchai',
    name: 'ครูสมชาย พนมทวน (หัวหน้าฝ่ายวิชาการ)',
    role: 'staff',
    department: 'กลุ่มสาระการเรียนรู้วิทยาศาสตร์',
    email: 'somchai@talatkhet105.ac.th',
  },
  {
    id: 'u3',
    username: 'evaluator_wanida',
    name: 'ครูวนิดา กาญจนสาร (งานประกันคุณภาพการศึกษา)',
    role: 'staff',
    department: 'ฝ่ายประกันคุณภาพ',
    email: 'wanida@talatkhet105.ac.th',
  },
];

export const INITIAL_PROJECTS: Project[] = [
  {
    id: 'proj-sci-camp-2567',
    code: 'ACT-67-01',
    title: 'โครงการค่ายวิทยาศาสตร์ เทคโนโลยี และสิ่งแวดล้อม (STEM Camp)',
    description: 'กิจกรรมการเรียนรู้แบบบูรณาการ STEM Education ผ่านฐานการทดลองจริง การประดิษฐ์หุ่นยนต์ และการอนุรักษ์พลังงานในท้องถิ่น',
    academicYear: '2567',
    department: 'กลุ่มสาระการเรียนรู้วิทยาศาสตร์และเทคโนโลยี',
    responsiblePerson: 'ครูสมชาย พนมทวน และคณะครูสายชั้น ป.4-6',
    targetResponses: 150,
    isOpen: true,
    startDate: '2026-06-10',
    endDate: '2026-09-30',
    categories: [
      '1. ด้านกระบวนการและการจัดกิจกรรม',
      '2. ด้านวิทยากรและการถ่ายทอดความรู้',
      '3. ด้านสถานที่ อุปกรณ์ และสิ่งอำนวยความสะดวก',
      '4. ด้านประโยชน์และการนำไปประยุกต์ใช้',
    ],
    questions: [
      { id: 'q1_1', category: '1. ด้านกระบวนการและการจัดกิจกรรม', text: 'การประชาสัมพันธ์และกำหนดการจัดกิจกรรมมีความชัดเจนและเหมาะสม', type: 'rating', required: true },
      { id: 'q1_2', category: '1. ด้านกระบวนการและการจัดกิจกรรม', text: 'ลำดับขั้นตอนและการจัดสรรเวลาในแต่ละฐานกิจกรรมมีความเหมาะสม', type: 'rating', required: true },
      { id: 'q1_3', category: '1. ด้านกระบวนการและการจัดกิจกรรม', text: 'กิจกรรมมีความน่าสนใจและกระตุ้นการมีส่วนร่วมของผู้เรียน', type: 'rating', required: true },
      
      { id: 'q2_1', category: '2. ด้านวิทยากรและการถ่ายทอดความรู้', text: 'วิทยากร/ครูผู้สอนมีความรู้ความสามารถและอธิบายเนื้อหาได้เข้าใจง่าย', type: 'rating', required: true },
      { id: 'q2_2', category: '2. ด้านวิทยากรและการถ่ายทอดความรู้', text: 'วิทยากรเปิดโอกาสให้ซักถามและให้คำแนะนำอย่างเป็นกันเอง', type: 'rating', required: true },
      { id: 'q2_3', category: '2. ด้านวิทยากรและการถ่ายทอดความรู้', text: 'เทคนิคและสื่อการสอนที่ใช้มีความทันสมัยและสอดคล้องกับเนื้อหา', type: 'rating', required: true },

      { id: 'q3_1', category: '3. ด้านสถานที่ อุปกรณ์ และสิ่งอำนวยความสะดวก', text: 'สถานที่จัดกิจกรรมมีความสะอาด ปลอดภัย และมีบรรยากาศเอื้อต่อการเรียนรู้', type: 'rating', required: true },
      { id: 'q3_2', category: '3. ด้านสถานที่ อุปกรณ์ และสิ่งอำนวยความสะดวก', text: 'สื่อ อุปกรณ์ และเอกสารประกอบการจัดกิจกรรมมีความเพียงพอและพร้อมใช้งาน', type: 'rating', required: true },
      { id: 'q3_3', category: '3. ด้านสถานที่ อุปกรณ์ และสิ่งอำนวยความสะดวก', text: 'การอำนวยความสะดวก อาหารว่าง และเครื่องดื่มมีความเหมาะสม', type: 'rating', required: true },

      { id: 'q4_1', category: '4. ด้านประโยชน์และการนำไปประยุกต์ใช้', text: 'ได้รับความรู้ ความเข้าใจ และทักษะกระบวนการทางวิทยาศาสตร์เพิ่มขึ้น', type: 'rating', required: true },
      { id: 'q4_2', category: '4. ด้านประโยชน์และการนำไปประยุกต์ใช้', text: 'สามารถนำความรู้และทักษะที่ได้รับไปปรับใช้ในการเรียนและชีวิตประจำวันได้', type: 'rating', required: true },
      { id: 'q4_3', category: '4. ด้านประโยชน์และการนำไปประยุกต์ใช้', text: 'ความพึงพอใจในภาพรวมต่อการเข้าร่วมโครงการในครั้งนี้', type: 'rating', required: true },
    ],
  },
  {
    id: 'proj-thai-lang-2567',
    code: 'ACT-67-02',
    title: 'โครงการวันภาษาไทยแห่งชาติและสัปดาห์ส่งเสริมการอ่าน',
    description: 'กิจกรรมประกวดคัดลายมือ ท่องอาขยาน แข่งขันเรียงความ แต่งคำประพันธ์ และนิทรรศการวรรณคดีไทย เพื่อสืบสานคุณค่าภาษาไทย',
    academicYear: '2567',
    department: 'กลุ่มสาระการเรียนรู้ภาษาไทย',
    responsiblePerson: 'ครูพรรณวิภา ศรีสุข',
    targetResponses: 120,
    isOpen: true,
    startDate: '2026-07-20',
    endDate: '2026-08-30',
    categories: [
      '1. ด้านกระบวนการและการจัดกิจกรรม',
      '2. ด้านวิทยากรและการถ่ายทอดความรู้',
      '3. ด้านสถานที่ อุปกรณ์ และสิ่งอำนวยความสะดวก',
      '4. ด้านประโยชน์และการนำไปประยุกต์ใช้',
    ],
    questions: [
      { id: 'qt1_1', category: '1. ด้านกระบวนการและการจัดกิจกรรม', text: 'การประชาสัมพันธ์และการเตรียมงานมีความพร้อมและทั่วถึง', type: 'rating', required: true },
      { id: 'qt1_2', category: '1. ด้านกระบวนการและการจัดกิจกรรม', text: 'รูปแบบกิจกรรมการประกวดและนิทรรศการมีความหลากหลายและน่าสนใจ', type: 'rating', required: true },
      { id: 'qt2_1', category: '2. ด้านวิทยากรและการถ่ายทอดความรู้', text: 'คณะกรรมการและวิทยากรให้คำแนะนำและเกณฑ์การประเมินที่ชัดเจนและยุติธรรม', type: 'rating', required: true },
      { id: 'qt3_1', category: '3. ด้านสถานที่ อุปกรณ์ และสิ่งอำนวยความสะดวก', text: 'สถานที่จัดนิทรรศการและการประกวดมีความสะดวก เหมาะสม', type: 'rating', required: true },
      { id: 'qt4_1', category: '4. ด้านประโยชน์และการนำไปประยุกต์ใช้', text: 'กระตุ้นให้เกิดความรักและภาคภูมิใจในภาษาและวรรณกรรมไทย', type: 'rating', required: true },
      { id: 'qt4_2', category: '4. ด้านประโยชน์และการนำไปประยุกต์ใช้', text: 'ความพึงพอใจในภาพรวมของโครงการ', type: 'rating', required: true },
    ],
  },
  {
    id: 'proj-morals-2567',
    code: 'ACT-67-03',
    title: 'โครงการค่ายคุณธรรม จริยธรรม และวิถีพุทธสู่วิถีชีวิต',
    description: 'อบรมพัฒนาจิต สวดมนต์ นั่งสมาธิ และฝึกปฏิบัติตนตามหลักเบญจศีลเบญจธรรม เพื่อสร้างภูมิคุ้มกันทางจิตใจและวินัยเชิงบวก',
    academicYear: '2567',
    department: 'กลุ่มงานกิจการนักเรียนและคุณธรรม',
    responsiblePerson: 'พระวิทยากร และ ครูณัฐพงษ์ ทองดี',
    targetResponses: 100,
    isOpen: true,
    startDate: '2026-05-15',
    endDate: '2026-09-15',
    categories: [
      '1. ด้านกระบวนการและการจัดกิจกรรม',
      '2. ด้านวิทยากรและการถ่ายทอดความรู้',
      '3. ด้านสถานที่ อุปกรณ์ และสิ่งอำนวยความสะดวก',
      '4. ด้านประโยชน์และการนำไปประยุกต์ใช้',
    ],
    questions: [
      { id: 'qm1_1', category: '1. ด้านกระบวนการและการจัดกิจกรรม', text: 'เนื้อหาและตารางกิจกรรมมีความเหมาะสมกับวัยของผู้เรียน', type: 'rating', required: true },
      { id: 'qm2_1', category: '2. ด้านวิทยากรและการถ่ายทอดความรู้', text: 'พระวิทยากรและคณะครูถ่ายทอดธรรมะได้อย่างสนุก เข้าใจง่าย และน่าประทับใจ', type: 'rating', required: true },
      { id: 'qm3_1', category: '3. ด้านสถานที่ อุปกรณ์ และสิ่งอำนวยความสะดวก', text: 'สถานที่จัดกิจกรรม (หอประชุมโรงเรียน/วัด) สะอาด สงบ และเหมาะสม', type: 'rating', required: true },
      { id: 'qm4_1', category: '4. ด้านประโยชน์และการนำไปประยุกต์ใช้', text: 'สามารถนำหลักธรรมและสมาธิไปประยุกต์ใช้ในการควบคุมตนเองและการเรียนได้จริง', type: 'rating', required: true },
      { id: 'qm4_2', category: '4. ด้านประโยชน์และการนำไปประยุกต์ใช้', text: 'ความพึงพอใจในภาพรวมของการเข้าค่ายคุณธรรม', type: 'rating', required: true },
    ],
  },
  {
    id: 'proj-openhouse-2566',
    code: 'ACT-66-04',
    title: 'โครงการเปิดบ้านวิชาการ นิทรรศการแสดงผลงาน 105 Open House',
    description: 'มหกรรมแสดงผลงานทางวิชาการ ทักษะอาชีพ และการนำเสนอนวัตกรรมของนักเรียนทุกระดับชั้นสู่ชุมชนและผู้ปกครอง',
    academicYear: '2566',
    department: 'ฝ่ายวิชาการและงานประสานสัมพันธ์ชุมชน',
    responsiblePerson: 'ฝ่ายบริหารโรงเรียนบ้านตลาดเขตมิตรภาพที่ 105',
    targetResponses: 200,
    isOpen: false, // Closed project for archival testing
    startDate: '2025-11-01',
    endDate: '2026-01-15',
    categories: [
      '1. ด้านกระบวนการและการจัดกิจกรรม',
      '2. ด้านวิทยากรและการถ่ายทอดความรู้',
      '3. ด้านสถานที่ อุปกรณ์ และสิ่งอำนวยความสะดวก',
      '4. ด้านประโยชน์และการนำไปประยุกต์ใช้',
    ],
    questions: [
      { id: 'qo1_1', category: '1. ด้านกระบวนการและการจัดกิจกรรม', text: 'การจัดลำดับการแสดงผลงานและนิทรรศการมีความเป็นระเบียบเรียบร้อย', type: 'rating', required: true },
      { id: 'qo2_1', category: '2. ด้านวิทยากรและการถ่ายทอดความรู้', text: 'นักเรียนผู้นำเสนอผลงานสามารถอธิบายและตอบข้อซักถามได้เป็นอย่างดี', type: 'rating', required: true },
      { id: 'qo3_1', category: '3. ด้านสถานที่ อุปกรณ์ และสิ่งอำนวยความสะดวก', text: 'การต้อนรับและการจัดระบบทางเดิน/ที่จอดรถมีความสะดวกปลอดภัย', type: 'rating', required: true },
      { id: 'qo4_1', category: '4. ด้านประโยชน์และการนำไปประยุกต์ใช้', text: 'ทำให้เห็นถึงพัฒนาการและศักยภาพของนักเรียนอย่างรอบด้าน', type: 'rating', required: true },
    ],
  },
];

// Generate rich, realistic initial evaluations across multiple dates, roles, and scores
export function generateInitialResponses(): EvaluationResponse[] {
  const responses: EvaluationResponse[] = [];
  const sciProject = INITIAL_PROJECTS[0];

  const studentNames = ['ด.ช.ธนภัทร สุขสม', 'ด.ญ.กัญญารัตน์ ทองมี', 'ด.ช.ภูวดล รักษ์ไทย', 'ด.ญ.พิมพ์มาดา มิตรภาพ', 'ด.ช.อัครวินท์ แซ่ลี้', 'ด.ญ.นภัสสร รุ่งเรือง', 'ด.ช.ชนาธิป ธรรมรงค์'];
  const teacherNames = ['ครูสุนีย์ ศรีวิไล', 'ครูสมพร ใจดี', 'ครูเกศรา ปิ่นแก้ว', 'ครูอภิสิทธิ์ วงศ์ใหญ่', 'ครูนฤมล ประเสริฐยิ่ง'];
  const parentNames = ['คุณประภาส พ่อด.ช.ธนภัทร', 'คุณสมศรี แม่ด.ญ.กัญญารัตน์', 'คุณบุญมี ผู้ปกครอง ป.5', 'คุณวรรณี มารดา ด.ช.ภูวดล', 'คุณพงษ์ศักดิ์ ผู้ปกครอง ป.6'];
  const boardNames = ['นายกำนันสมเกียรติ (ประธาน กก.สถานศึกษา)', 'ผู้ใหญ่วิชัย มิตรภาพ', 'นายแพทย์อนันต์ ที่ปรึกษา'];

  const suggestionsList = [
    'กิจกรรมสนุกมาก ได้ลงมือประดิษฐ์ของเล่นวิทยาศาสตร์ด้วยตัวเอง อยากให้จัดอีกปีหน้าครับ',
    'วิทยากรให้คำแนะนำดีมาก เด็กๆ กล้าแสดงออกและมีส่วนร่วมอย่างเต็มที่ ชื่นชมคณะครูทุกท่าน',
    'อยากให้เพิ่มเวลาในฐานหุ่นยนต์และการเขียนโค้ด เพราะเวลา 45 นาทียังทำไม่ค่อยทันครับ',
    'อาหารกลางวันและน้ำดื่มสะอาดเพียงพอ บรรยากาศในห้องประชุมเย็นสบายดีมาก',
    'ดีใจที่โรงเรียนจัดกิจกรรมส่งเสริมทักษะทางเทคโนโลยีให้ลูกๆ ได้สัมผัสเทคโนโลยีจริง',
    'อยากให้มีการจัดประกวดผลงานต่อยอดในระดับกลุ่มโรงเรียนด้วยครับ',
    'ทุกอย่างจัดได้ยอดเยี่ยม สมบูรณ์แบบ ขอเป็นกำลังใจให้คุณครูทุกท่านครับ',
    'ฐานการทดลองสนุกและตื่นเต้นมาก ทำให้ชอบวิชาวิทยาศาสตร์มากขึ้น',
    'ผู้ปกครองได้มาร่วมสังเกตการณ์ รู้สึกประทับใจความตั้งใจของเด็กๆ ทุกคน',
    'ควรเพิ่มสื่อการทดลองให้ครบ 1 คนต่อ 1 ชิ้น เพื่อให้ได้ทดลองจับทุกคนอย่างทั่วถึง',
  ];

  // Helper to generate dates across months (Jan 2026 to Aug 2026)
  const sampleDates = [
    '2026-01-15T09:30:00.000Z',
    '2026-02-12T14:15:00.000Z',
    '2026-03-20T10:00:00.000Z',
    '2026-04-05T11:45:00.000Z',
    '2026-05-18T13:20:00.000Z',
    '2026-06-11T09:10:00.000Z',
    '2026-06-12T15:40:00.000Z',
    '2026-07-02T10:25:00.000Z',
    '2026-07-15T14:50:00.000Z',
    '2026-08-04T11:15:00.000Z',
    '2026-08-18T16:00:00.000Z',
    '2026-08-23T10:45:00.000Z',
  ];

  let idCounter = 1;

  // 1. Students (higher volume, generally enthusiastic 4-5 stars)
  for (let i = 0; i < 35; i++) {
    const ratings: Record<string, number> = {};
    sciProject.questions.forEach(q => {
      // Students give mostly 4 and 5, occasional 3
      const rand = Math.random();
      let val = 5;
      if (rand < 0.20) val = 4;
      else if (rand < 0.28) val = 3;
      ratings[q.id] = val;
    });

    responses.push({
      id: `resp-${idCounter++}`,
      projectId: sciProject.id,
      submittedAt: sampleDates[i % sampleDates.length],
      role: 'student',
      respondentName: studentNames[i % studentNames.length],
      gradeLevel: `ชั้นประถมศึกษาปีที่ ${(i % 3) + 4}/${(i % 2) + 1}`,
      ratings,
      suggestions: i % 3 === 0 ? suggestionsList[i % suggestionsList.length] : undefined,
      syncedToGoogleSheets: true,
    });
  }

  // 2. Teachers (meticulous, high standards 4-5 stars)
  for (let i = 0; i < 15; i++) {
    const ratings: Record<string, number> = {};
    sciProject.questions.forEach(q => {
      const rand = Math.random();
      let val = 5;
      if (rand < 0.35) val = 4;
      else if (rand < 0.40) val = 3;
      ratings[q.id] = val;
    });

    responses.push({
      id: `resp-${idCounter++}`,
      projectId: sciProject.id,
      submittedAt: sampleDates[(i + 4) % sampleDates.length],
      role: 'teacher',
      respondentName: teacherNames[i % teacherNames.length],
      gradeLevel: 'ครูผู้สอน / ผู้รับผิดชอบกิจกรรม',
      ratings,
      suggestions: i % 2 === 0 ? suggestionsList[(i + 2) % suggestionsList.length] : undefined,
      syncedToGoogleSheets: true,
    });
  }

  // 3. Parents (very appreciative 4-5 stars)
  for (let i = 0; i < 22; i++) {
    const ratings: Record<string, number> = {};
    sciProject.questions.forEach(q => {
      const rand = Math.random();
      let val = 5;
      if (rand < 0.25) val = 4;
      else if (rand < 0.30) val = 3;
      ratings[q.id] = val;
    });

    responses.push({
      id: `resp-${idCounter++}`,
      projectId: sciProject.id,
      submittedAt: sampleDates[(i + 2) % sampleDates.length],
      role: 'parent',
      respondentName: parentNames[i % parentNames.length],
      gradeLevel: `ผู้ปกครองนักเรียน ป.${(i % 3) + 4}`,
      ratings,
      suggestions: i % 2 === 1 ? suggestionsList[(i + 4) % suggestionsList.length] : undefined,
      syncedToGoogleSheets: true,
    });
  }

  // 4. Board Members (5 responses)
  for (let i = 0; i < 6; i++) {
    const ratings: Record<string, number> = {};
    sciProject.questions.forEach(q => {
      ratings[q.id] = Math.random() > 0.15 ? 5 : 4;
    });

    responses.push({
      id: `resp-${idCounter++}`,
      projectId: sciProject.id,
      submittedAt: sampleDates[(i + 6) % sampleDates.length],
      role: 'board',
      respondentName: boardNames[i % boardNames.length],
      gradeLevel: 'คณะกรรมการสถานศึกษาขั้นพื้นฐาน',
      ratings,
      suggestions: 'โครงการดีเยี่ยม ตอบโจทย์การพัฒนาทักษะแห่งศตวรรษที่ 21 ให้กับเยาวชนบ้านตลาดเขต',
      syncedToGoogleSheets: true,
    });
  }

  // Also add sample responses for Thai language project
  const thaiProj = INITIAL_PROJECTS[1];
  for (let i = 0; i < 28; i++) {
    const ratings: Record<string, number> = {};
    thaiProj.questions.forEach(q => {
      ratings[q.id] = Math.random() > 0.25 ? 5 : 4;
    });

    const roles: ('student' | 'teacher' | 'parent')[] = ['student', 'teacher', 'parent'];
    const chosenRole = roles[i % 3];

    responses.push({
      id: `resp-${idCounter++}`,
      projectId: thaiProj.id,
      submittedAt: sampleDates[(i + 3) % sampleDates.length],
      role: chosenRole,
      respondentName: chosenRole === 'student' ? studentNames[i % studentNames.length] : undefined,
      ratings,
      suggestions: i % 4 === 0 ? 'จัดกิจกรรมได้ซาบซึ้งและส่งเสริมการใช้ภาษาไทยที่ถูกต้องมาก' : undefined,
      syncedToGoogleSheets: true,
    });
  }

  // Sample responses for Morals project
  const moralProj = INITIAL_PROJECTS[2];
  for (let i = 0; i < 20; i++) {
    const ratings: Record<string, number> = {};
    moralProj.questions.forEach(q => {
      ratings[q.id] = Math.random() > 0.2 ? 5 : 4;
    });

    responses.push({
      id: `resp-${idCounter++}`,
      projectId: moralProj.id,
      submittedAt: sampleDates[(i + 1) % sampleDates.length],
      role: i % 2 === 0 ? 'student' : 'parent',
      ratings,
      suggestions: 'พระวิทยากรเทศน์สนุก ได้ข้อคิดในการดำเนินชีวิตที่มีประโยชน์มาก',
      syncedToGoogleSheets: true,
    });
  }

  return responses;
}
