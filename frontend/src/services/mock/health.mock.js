const MOCK_MARKER = '__pilahyuk_mock__'

export async function getHealth() {
  return { status: 'ok', source: MOCK_MARKER }
}
