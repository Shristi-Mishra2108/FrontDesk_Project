// backend/worker.js
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Check for timed-out requests every minute
async function checkTimeouts() {
  const now = new Date();

  const expired = await prisma.helpRequest.findMany({
    where: { status: 'PENDING', timeoutAt: { lte: now } },
    include: { customer: true }
  });

  for (const r of expired) {
    await prisma.helpRequest.update({
      where: { id: r.id },
      data: { status: 'UNRESOLVED', resolvedAt: new Date() },
    });
    console.log(`Request ${r.id} timed out -> UNRESOLVED (customer ${r.customer.phone})`);
  }
}

// Save supervisor answer and create learned answer
async function saveSupervisorAnswer(requestId, supervisorId, answer) {
  // Update the help request
  const request = await prisma.helpRequest.update({
    where: { id: requestId },
    data: {
      status: 'RESOLVED',
      supervisorId: supervisorId || null,
      supervisorAnswer: answer,
      resolvedAt: new Date(),
    },
    include: { customer: true },
  });

  // Create learned answer
  try {
    await prisma.learnedAnswer.create({
      data: {
        questionFragment: request.question.slice(0, 120),
        fullAnswer: answer,
        sourceRequestId: request.id,
      },
    });
    console.log(`Learned answer saved for request ${requestId}`);
  } catch (e) {
    console.warn(`LearnedAnswer creation skipped: ${e.message}`);
  }

  console.log(`FOLLOW-UP to ${request.customer.phone}: "${answer}" (request ${requestId})`);
  return request;
}

setInterval(checkTimeouts, 60 * 1000); // every minute
console.log('Worker running: checking for timeouts every minute');

module.exports = { saveSupervisorAnswer };
