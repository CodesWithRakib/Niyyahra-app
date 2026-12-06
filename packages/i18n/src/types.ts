export type PluralFormMap = {
  readonly zero?: string;
  readonly one?: string;
  readonly two?: string;
  readonly few?: string;
  readonly many?: string;
  readonly other: string;
};

export interface TranslationDictionary {
  readonly brand: {
    readonly name: string;
    readonly tagline: string;
  };
  readonly nav: {
    readonly home: string;
    readonly quran: string;
    readonly prayer: string;
    readonly amal: string;
    readonly profile: string;
  };
  readonly common: {
    readonly continue: string;
    readonly back: string;
    readonly skip: string;
    readonly save: string;
    readonly cancel: string;
    readonly retry: string;
    readonly reset: string;
    readonly search: string;
    readonly offlineReady: string;
  };
  readonly onboarding: {
    readonly welcomeTitle: string;
    readonly chooseLanguage: string;
    readonly setLocation: string;
    readonly useMyLocation: string;
    readonly selectManually: string;
    readonly prayerPreferences: string;
    readonly finishSetup: string;
  };
  readonly home: {
    readonly greeting: string;
    readonly nextPrayer: string;
    readonly continueReading: string;
    readonly dailyOverview: string;
    readonly notifications: string;
  };
  readonly prayer: {
    readonly fajr: string;
    readonly sunrise: string;
    readonly dhuhr: string;
    readonly asr: string;
    readonly maghrib: string;
    readonly isha: string;
    readonly trackerTitle: string;
    readonly qazaTitle: string;
    readonly qiblaTitle: string;
    readonly settingsTitle: string;
    readonly statusOnTime: string;
    readonly statusLate: string;
    readonly statusMissed: string;
    readonly statusExempt: string;
  };
  readonly quran: {
    readonly libraryTitle: string;
    readonly readerTitle: string;
    readonly ayahDetailsTitle: string;
    readonly audioPlayerTitle: string;
    readonly bookmarksNotesTitle: string;
    readonly progressTitle: string;
    readonly tabTranslation: string;
    readonly tabTafsir: string;
    readonly tabNotes: string;
  };
  readonly amal: {
    readonly dailyAmalTitle: string;
    readonly tasbihTitle: string;
    readonly dhikrLibraryTitle: string;
    readonly routineBuilderTitle: string;
    readonly resetConfirmPrompt: string;
  };
  readonly knowledge: {
    readonly duaLibraryTitle: string;
    readonly duaDetailsTitle: string;
    readonly hadithLibraryTitle: string;
    readonly hadithDetailsTitle: string;
  };
  readonly planner: {
    readonly calendarTitle: string;
    readonly ramadanTitle: string;
    readonly khatamTitle: string;
    readonly zakatTitle: string;
    readonly zakatDisclaimer: string;
  };
  readonly profile: {
    readonly title: string;
    readonly guestLabel: string;
    readonly insightsTitle: string;
    readonly settingsTitle: string;
    readonly backupSyncTitle: string;
    readonly privacyAboutTitle: string;
    readonly deleteAccount: string;
  };
  readonly plurals: {
    readonly prayersRemaining: PluralFormMap;
    readonly ayahsCount: PluralFormMap;
    readonly daysRemaining: PluralFormMap;
  };
}
