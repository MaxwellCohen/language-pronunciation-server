const {describe, it} = require('node:test');
const assert = require('node:assert/strict');
const {
  cleanUpName,
  buildLanguageSupportData
} = require('../common/languageSupportData');

describe('languageSupportData', () => {
  it('formats display names from Azure voice Name strings', () => {
    assert.equal(
      cleanUpName('Microsoft Server Speech Text to Speech Voice (en-US, AriaNeural)', 'Female', 'en-US'),
      'AriaNeural (Female - US)'
    );
  });

  it('falls back to the raw Name when the pattern does not match', () => {
    assert.equal(cleanUpName('CustomVoice', 'Male', 'en-US'), 'CustomVoice');
  });

  it('joins translation languages with matching TTS voices', () => {
    const voices = [
      {
        Name: 'Microsoft Server Speech Text to Speech Voice (zh-CN, XiaoxiaoNeural)',
        Gender: 'Female',
        ShortName: 'zh-CN-XiaoxiaoNeural',
        Locale: 'zh-CN'
      },
      {
        Name: 'Microsoft Server Speech Text to Speech Voice (en-US, JennyNeural)',
        Gender: 'Female',
        ShortName: 'en-US-JennyNeural',
        Locale: 'en-US'
      }
    ];
    const languageSupport = {
      translation: {
        'zh-Hans': {name: 'Chinese Simplified', nativeName: '中文 (简体)'},
        fr: {name: 'French', nativeName: 'Français'},
        en: {name: 'English', nativeName: 'English'}
      }
    };

    const result = buildLanguageSupportData(voices, languageSupport);
    assert.equal(result.length, 2);

    const chinese = result.find((item) => item.code === 'zh-Hans');
    assert.ok(chinese);
    assert.equal(chinese.name, 'Chinese Simplified');
    assert.deepEqual(chinese.voices, [
      {name: 'XiaoxiaoNeural (Female - CN)', code: 'zh-CN-XiaoxiaoNeural'}
    ]);

    const english = result.find((item) => item.code === 'en');
    assert.ok(english);
    assert.deepEqual(english.voices, [
      {name: 'JennyNeural (Female - US)', code: 'en-US-JennyNeural'}
    ]);

    assert.equal(result.find((item) => item.code === 'fr'), undefined);
  });

  it('ignores incomplete voice entries', () => {
    const result = buildLanguageSupportData([
      {Name: 'Broken', Gender: 'Female'}
    ], {
      translation: {en: {name: 'English'}}
    });
    assert.deepEqual(result, []);
  });
});
