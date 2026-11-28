
const test = require('node:test');
const assert = require('node:assert/strict');

const guidanceData = require('../src/seeds/guidance.data');
const { seedGuidance } = require('../src/seeds/guidance.seed');

function createMockDb() {
  const documents = new Map();

  const db = {
    collection(name) {
      assert.equal(name, 'guidance_content');

      return {
        async bulkWrite(operations) {
          let matchedCount = 0;
          let modifiedCount = 0;
          let upsertedCount = 0;

          for (const operation of operations) {
            const { filter, update, upsert } =
              operation.updateOne;

            assert.equal(upsert, true);

            const key = JSON.stringify([
              filter.category,
              filter.subCategory,
            ]);

            if (documents.has(key)) {
              matchedCount++;

              const previous = documents.get(key);
              const next = {
                ...previous,
                ...update.$set,
              };

              if (
                JSON.stringify(previous) !==
                JSON.stringify(next)
              ) {
                modifiedCount++;
              }

              documents.set(key, next);
            } else {
              documents.set(key, {
                ...filter,
                ...update.$set,
              });

              upsertedCount++;
            }
          }

          return {
            matchedCount,
            modifiedCount,
            upsertedCount,
          };
        },
      };
    },
  };

  return { db, documents };
}

test('Seed inserts all 11 guidance records', async () => {
  const { db, documents } = createMockDb();

  const result = await seedGuidance(db);

  assert.equal(result.upsertedCount, 11);
  assert.equal(documents.size, 11);
});

test('Repeated seed does not create duplicates', async () => {
  const { db, documents } = createMockDb();

  await seedGuidance(db);

  const second = await seedGuidance(db);
  const third = await seedGuidance(db);

  assert.equal(second.upsertedCount, 0);
  assert.equal(second.matchedCount, 11);
  assert.equal(third.upsertedCount, 0);
  assert.equal(third.matchedCount, 11);
  assert.equal(documents.size, 11);
});

test('Seed preserves all guidance content', async () => {
  const { db, documents } = createMockDb();

  await seedGuidance(db);

  for (const guidance of guidanceData) {
    const key = JSON.stringify([
      guidance.category,
      guidance.subCategory,
    ]);

    assert.deepEqual(documents.get(key), guidance);
  }
});

test('Seed updates existing guidance without duplication', async () => {
  const { db, documents } = createMockDb();

  await seedGuidance(db);

  const guidance = guidanceData[0];

  const key = JSON.stringify([
    guidance.category,
    guidance.subCategory,
  ]);

  documents.set(key, {
    ...guidance,
    title: 'Old guidance title',
  });

  const result = await seedGuidance(db);

  assert.equal(result.modifiedCount, 1);
  assert.equal(result.upsertedCount, 0);
  assert.equal(documents.size, 11);
  assert.deepEqual(documents.get(key), guidance);
});
