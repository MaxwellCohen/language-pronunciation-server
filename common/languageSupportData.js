function cleanUpName(Name, Gender, locale) {
  const name = Name && Name.match(/\((.*), (.*)\)/);
  if (name) {
    const region = locale.split('-')[1] || locale;
    return `${name[2]} (${Gender} - ${region})`;
  }
  return Name;
}

function buildLanguageSupportData(voices, languageSupport) {
  const voiceObject = (voices || []).reduce((acc, {
    Name,
    Gender,
    ShortName,
    Locale
  }) => {
    if (!Locale || !ShortName) {
      return acc;
    }
    const lang = Locale.split('-')[0];
    acc[lang] = acc[lang] || [];
    acc[lang].push({
      name: cleanUpName(Name, Gender, Locale),
      code: ShortName
    });
    return acc;
  }, {});

  const translation = (languageSupport && languageSupport.translation) || {};
  const languageObject = Object.keys(translation).reduce((acc, key) => {
    const simpleLang = key.split('-')[0];
    if (voiceObject[simpleLang]) {
      acc[key] = {
        ...translation[key],
        code: key,
        voices: voiceObject[simpleLang]
      };
    }
    return acc;
  }, {});

  return Object.values(languageObject);
}

exports.cleanUpName = cleanUpName;
exports.buildLanguageSupportData = buildLanguageSupportData;
