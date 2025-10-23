// agent/index.js
const axios = require('axios');
const BACKEND = 'http://localhost:4000';

// fake salon facts used for simple "knowledge" checks
const salonFacts = [
  'Hours: Mon-Fri 9am-7pm',
  'Sat 9am-5pm',
  'haircuts',
  'coloring',
  'bridal'
];

// simple check: does question mention one of the facts
function knowsAnswer(question) {
  const q = question.toLowerCase();
  return salonFacts.some(f => q.includes(f.split(':')[0].toLowerCase()) || q.includes(f.toLowerCase()));
}

// Query backend for learned answer
async function checkLearnedAnswer(question) {
  try {
    const res = await axios.get(`${BACKEND}/api/learned-answers`);
    const answers = res.data;

    // basic substring match to find learned answer
    const learned = answers.find(a => question.toLowerCase().includes(a.questionFragment.toLowerCase()));
    if (learned) return learned.fullAnswer;
    return null;
  } catch (err) {
    console.error('Error fetching learned answers:', err.message);
    return null;
  }
}

// Simulate an incoming call event
async function handleIncomingCall({ name, phone, question }) {
  console.log(`Incoming call from ${name} (${phone}): "${question}"`);

  // 1️⃣ Check fake knowledge base first
  if (knowsAnswer(question)) {
    const answer = 'Yes — we can help. Our hours are Mon-Fri 9am-7pm, Sat 9am-5pm. Would you like to book?';
    console.log(`AI ANSWERS: ${answer}`);
    return { answered: true, answer };
  }

  // 2️⃣ Check learned answers from backend
  const learnedAnswer = await checkLearnedAnswer(question);
  if (learnedAnswer) {
    console.log(`AI ANSWERS: ${learnedAnswer}`);
    return { answered: true, answer: learnedAnswer };
  }

  // 3️⃣ Not known -> create help request for supervisor
  console.log('AI: I don\'t know. Creating help request and notifying supervisor...');
  try {
    await axios.post(`${BACKEND}/api/help-requests`, {
      customer: { name, phone },
      question,
      aiAnswer: null
    });
  } catch (err) {
    console.error('Error creating help request:', err.message);
  }

  return { answered: false };
}

// quick CLI simulator - run: node index.js "Name" "+9112345" "Question string"
if (require.main === module) {
  const [,, name='Caller', phone='+9112345', ...qparts] = process.argv;
  const question = qparts.join(' ') || 'Do you do bridal makeup on Sundays?';
  handleIncomingCall({ name, phone, question }).catch(console.error);
}

module.exports = { handleIncomingCall };
