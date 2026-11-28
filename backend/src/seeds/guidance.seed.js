
const guidanceData = require('./guidance.data');

async function seedGuidance(db) {
  const collection = db.collection('guidance_content');

  const operations = guidanceData.map((guidance) => ({
    updateOne: {
      filter: {
        category: guidance.category,
        subCategory: guidance.subCategory,
      },
      update: {
        $set: guidance,
      },
      upsert: true,
    },
  }));

  return collection.bulkWrite(operations);
}

async function main() {
  const {
    connectDb,
    closeDb,
    getDb,
  } = require('../config/db');

  try {
    await connectDb();

    const result = await seedGuidance(getDb());

    console.log('Guidance seed completed.');
    console.log('Matched:', result.matchedCount);
    console.log('Modified:', result.modifiedCount);
    console.log('Inserted:', result.upsertedCount);
  } finally {
    await closeDb();
  }
}

if (require.main === module) {
  main().catch((error) => {
    console.error('Guidance seed failed:', error.message);
    process.exitCode = 1;
  });
}

module.exports = { seedGuidance };
