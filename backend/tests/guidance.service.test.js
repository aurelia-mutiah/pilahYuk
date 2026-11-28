
const test = require('node:test');
const assert = require('node:assert/strict');

const guidanceData = require('../src/seeds/guidance.data');

const {
  findGuidance,
} = require('../src/services/guidance.service');

function createMockDb(records = guidanceData) {
  return {
    collection(name) {
      assert.equal(name, 'guidance_content');

      return {
        async findOne(filter) {
          return (
            records.find(
              (record) =>
                record.category === filter.category &&
                record.subCategory === filter.subCategory
            ) || null
          );
        },
      };
    },
  };
}

function expectedGuidance(category, subCategory) {
  const record = guidanceData.find(
    (item) =>
      item.category === category &&
      item.subCategory === subCategory
  );

  assert.ok(record);

  return {
    title: record.title,
    instructions: record.instructions,
    isHazardWarning: record.isHazardWarning,
  };
}

// Test 1: Semua sublabel valid.
test('Returns correct guidance for all 8 sublabels', async () => {
  const db = createMockDb();

  const sublabels = guidanceData.filter(
    (item) => item.subCategory !== null
  );

  assert.equal(sublabels.length, 8);

  for (const item of sublabels) {
    const result = await findGuidance(
      db,
      item.category,
      item.subCategory,
      true
    );

    assert.deepEqual(
      result,
      expectedGuidance(item.category, item.subCategory)
    );
  }
});

// Test 2: Low confidence.
test('Low confidence returns category guidance', async () => {
  const db = createMockDb();

  for (const category of ['Organik', 'Anorganik', 'B3']) {
    const item = guidanceData.find(
      (record) =>
        record.category === category &&
        record.subCategory !== null
    );

    const result = await findGuidance(
      db,
      category,
      item.subCategory,
      false
    );

    assert.deepEqual(
      result,
      expectedGuidance(category, null)
    );
  }
});

// Test 3: Sublabel tidak ditemukan.
test('Unknown sublabel falls back to category', async () => {
  const db = createMockDb();

  const result = await findGuidance(
    db,
    'Anorganik',
    'Unknown_Label',
    true
  );

  assert.deepEqual(
    result,
    expectedGuidance('Anorganik', null)
  );
});

// Test 4: Sublabel tidak diberikan.
test('Missing sublabel returns category guidance', async () => {
  const db = createMockDb();

  const result = await findGuidance(
    db,
    'Organik',
    null,
    true
  );

  assert.deepEqual(
    result,
    expectedGuidance('Organik', null)
  );
});

// Test 5: Sublabel berbeda kategori.
test('Mismatched sublabel falls back to correct category', async () => {
  const db = createMockDb();

  const result = await findGuidance(
    db,
    'Organik',
    'Tekstil',
    true
  );

  assert.deepEqual(
    result,
    expectedGuidance('Organik', null)
  );
});

// Test 6: Peringatan bahaya B3.
test('B3 sublabels always return hazard warning', async () => {
  const db = createMockDb();

  for (const subCategory of [
    'Baterai',
    'Medis_Farmasi',
    'Aerosol_Elektronik',
  ]) {
    const result = await findGuidance(
      db,
      'B3',
      subCategory,
      true
    );

    assert.equal(result.isHazardWarning, true);
    assert.ok(result.instructions.trim());
  }
});

// Test 7: Low confidence B3.
test('Low confidence B3 preserves hazard warning', async () => {
  const db = createMockDb();

  const result = await findGuidance(
    db,
    'B3',
    'Baterai',
    false
  );

  assert.deepEqual(
    result,
    expectedGuidance('B3', null)
  );

  assert.equal(result.isHazardWarning, true);
});

// Test 8: Panduan B3 tidak tersedia.
test('Missing B3 guidance returns safe warning', async () => {
  const db = createMockDb([]);

  const result = await findGuidance(
    db,
    'B3',
    'Baterai',
    true
  );

  assert.equal(result.title, 'Panduan belum tersedia');
  assert.equal(result.isHazardWarning, true);
  assert.match(result.instructions, /Jangan campurkan/i);
});

// Test 9: Panduan non-B3 tidak tersedia.
test('Missing non-B3 guidance returns general fallback', async () => {
  const db = createMockDb([]);

  const result = await findGuidance(
    db,
    'Organik',
    null,
    false
  );

  assert.equal(result.title, 'Panduan belum tersedia');
  assert.equal(result.isHazardWarning, false);
  assert.ok(result.instructions.trim());
});

// Test 10: Penanda bahaya database salah.
test('B3 warning remains active even with incorrect stored flag', async () => {
  const records = guidanceData.map((item) => ({
    ...item,
    isHazardWarning: false,
  }));

  const db = createMockDb(records);

  const result = await findGuidance(
    db,
    'B3',
    'Baterai',
    true
  );

  assert.equal(result.isHazardWarning, true);
});

// Test 11: Database error.
test('Database errors are propagated to the caller', async () => {
  const db = {
    collection() {
      return {
        async findOne() {
          throw new Error('Database unavailable');
        },
      };
    },
  };

  await assert.rejects(
    () => findGuidance(db, 'Organik', null, false),
    /Database unavailable/
  );
});
