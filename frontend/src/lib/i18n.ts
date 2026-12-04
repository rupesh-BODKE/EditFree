export type Locale = 'en' | 'hi'

const STORAGE_KEY = 'editfree_locale'

export interface UiStrings {
  newPhoto: string
  aiEditsLabel: string
  history: string
  signUpFree: string
  installApp: string
  exportBtn: string
  saveHistory: string
  deleteData: string
  sampleStripLabel: string
  trustQuota: string
  trustPrivacy: string
  trustWatermark: string
  tools: {
    cutout: string
    erase: string
    enhance: string
    crop: string
    adjust: string
    text: string
  }
  hindiHeroOverride?: {
    headline: string
    subheadline: string
    cta: string
  }
}

export const STRINGS: Record<Locale, UiStrings> = {
  en: {
    newPhoto: 'New Photo',
    aiEditsLabel: 'AI edits',
    history: 'History',
    signUpFree: 'Sign Up Free (20/day)',
    installApp: 'Install App',
    exportBtn: 'Export',
    saveHistory: 'Save to History',
    deleteData: 'Delete Data',
    sampleStripLabel: 'Or try a 1-click studio sample',
    trustQuota: '5 free AI edits/day anonymous · 20/day free account',
    trustPrivacy: 'Process & auto-delete privacy',
    trustWatermark: 'No watermark, ever',
    tools: {
      cutout: 'Cutout',
      erase: 'Erase',
      enhance: 'Enhance',
      crop: 'Crop',
      adjust: 'Adjust',
      text: 'Text',
    },
  },
  hi: {
    newPhoto: 'नई फोटो',
    aiEditsLabel: 'AI एडिट्स',
    history: 'हिस्ट्री',
    signUpFree: 'फ्री अकाउंट (20/दिन)',
    installApp: 'ऐप इंस्टॉल करें',
    exportBtn: 'एक्सपोर्ट',
    saveHistory: 'हिस्ट्री में सेव करें',
    deleteData: 'डेटा डिलीट करें',
    sampleStripLabel: 'या 1-क्लिक स्टूडियो सैंपल आज़माएँ',
    trustQuota: '5 फ्री AI एडिट्स/दिन · फ्री अकाउंट में 20/दिन',
    trustPrivacy: 'ऑटो-डिलीट प्राइवेसी',
    trustWatermark: 'कोई वॉटरमार्क नहीं',
    tools: {
      cutout: 'कटआउट',
      erase: 'इरेज़',
      enhance: 'एनहांस',
      crop: 'क्रॉप',
      adjust: 'एडजस्ट',
      text: 'टेक्स्ट',
    },
    hindiHeroOverride: {
      headline: 'हर फोन और लैपटॉप पर तेज़ चलने वाला फ्री AI फोटो एडिटर।',
      subheadline:
        '1-क्लिक बैकग्राउंड रिमूव, ऑब्जेक्ट इरेज़र, ऑटो-एनहांस, थंबनेल टेक्स्ट और YouTube/Instagram एक्सपोर्ट — बिना इंस्टॉल, बिना वॉटरमार्क।',
      cta: 'एडिट शुरू करने के लिए फोटो अपलोड करें',
    },
  },
}

export function loadSavedLocale(): Locale {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw === 'hi' || raw === 'en') return raw
  } catch {
    // ignore storage errors
  }
  return 'en'
}

export function saveLocale(locale: Locale): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, locale)
  } catch {
    // ignore storage errors
  }
}
