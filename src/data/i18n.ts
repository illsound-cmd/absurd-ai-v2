import type { UiLang } from '../types/absurd';

export interface UiCopy {
  topbar: {
    brandSub: string;
    statsFormat: string;
    layout3: string;
    layout2: string;
    layout1: string;
    importJson: string;
    exportJson: string;
    shortcuts: string;
    langBtn: string;
    themeDark: string;
    themeLight: string;
    resetRack: string;
    showAllModules: string;
  };
  modules: {
    m00: string;
    m01: string;
    m02: string;
    m03: string;
    m04: string;
    m05: string;
    m06: string;
    m07: string;
    m08: string;
  };
  promptStage: {
    copyFull: string;
    copyTextOnly: string;
    copyMd: string;
    plaqueShow: string;
    plaqueHide: string;
    copied: string;
    copiedText: string;
    copiedMd: string;
    chars: string;
    flags: string;
    plaqueTitle: string;
    plaqueMaterials: string;
    plaquePrinciple: string;
    plaqueTheme: string;
    plaqueSeed: string;
    plaqueYear: string;
    zeroG: string;
  };
  objA: {
    catLabel: string;
    allCats: string;
    searchLabel: string;
    searchPlaceholder: string;
    activeLabel: string;
    resultsCount: string;
    clear: string;
  };
  crossBreed: {
    toggleOff: string;
    toggleOn: string;
    fusionMode: string;
    swap: string;
    randomB: string;
    catB: string;
    searchB: string;
    activeB: string;
  };
  principles: {
    rulePrefix: string;
    countLabel: string;
  };
  theme: {
    toggleGrid: string;
    hideGrid: string;
    cuePrefix: string;
  };
  layers: {
    resynth: string;
    baseRole: string;
    modRole: string;
    detailRole: string;
    matRole: string;
    chipsLabel: string;
  };
  seed: {
    seedLabel: string;
    reroll: string;
    antiGravity: string;
    on: string;
    off: string;
    lockMatrix: string;
    lockAll: string;
    unlockAll: string;
    paramsOnly: string;
  };
  mj: {
    version: string;
    ar: string;
    stylize: string;
    chaos: string;
    weird: string;
    styleRaw: string;
    seedFlag: string;
    materialRealism: string;
    pureWhite: string;
    profiles: string;
    addProfile: string;
    profilePlaceholder: string;
    noTerms: string;
    customDirectives: string;
    customPlaceholder: string;
  };
  archive: {
    tabHistory: string;
    tabBatch: string;
    genBatch: string;
    copyAll: string;
    exportTxt: string;
    clearHistory: string;
    emptyHistory: string;
    emptyBatch: string;
    pin: string;
    unpin: string;
    restore: string;
    quickCopy: string;
  };
  dock: {
    mutate: string;
    mutateSub: string;
    copy: string;
    regen: string;
    batch5: string;
    autoCopy: string;
    lockedCount: string;
  };
  modals: {
    shortcutsTitle: string;
    apiTitle: string;
    copySnippet: string;
    close: string;
    shortcutMutate: string;
    shortcutRegen: string;
    shortcutBatch: string;
    shortcutCopy: string;
    shortcutLang: string;
    shortcutTheme: string;
    shortcutHelp: string;
    shortcutClose: string;
  };
  lock: {
    locked: string;
    unlock: string;
  };
  toasts: {
    imported: string;
    importError: string;
    exported: string;
    batchCopied: string;
    historyCleared: string;
    recipeInvalid: string;
  };
}

export const UI_STRINGS: Record<UiLang, UiCopy> = {
  ru: {
    topbar: {
      brandSub: 'СИНТЕЗАТОР АБСУРДНЫХ ПРОМПТОВ // V2',
      statsFormat: '{objects} ОБЪ · {principles} ПРН · {themes} ТЕМ',
      layout3: '3C',
      layout2: '2C',
      layout1: '1C',
      importJson: 'ИМПОРТ',
      exportJson: 'ЭКСПОРТ JSON',
      shortcuts: '?',
      langBtn: 'RU / EN',
      themeDark: 'ТЁМНАЯ',
      themeLight: 'СВЕТЛАЯ',
      resetRack: 'СБРОС СЕТКИ',
      showAllModules: 'ПОКАЗАТЬ ВСЕ',
    },
    modules: {
      m00: 'СОБРАННЫЙ ПРОМПТ MIDJOURNEY',
      m01: 'ОСНОВНОЙ ОБЪЕКТ (A)',
      m02: 'СКРЕЩИВАНИЕ (A × B)',
      m03: 'ПРИНЦИПЫ МУТАЦИИ (20)',
      m04: 'КОНЦЕПТУАЛЬНАЯ ТЕМА (15)',
      m05: 'СЛОИ СИНТЕЗА',
      m06: 'СИД И ФИЗИКА',
      m07: 'ПАРАМЕТРЫ MIDJOURNEY',
      m08: 'АРХИВ И ПАКЕТЫ',
    },
    promptStage: {
      copyFull: 'КОПИРОВАТЬ',
      copyTextOnly: 'ТОЛЬКО ТЕКСТ',
      copyMd: 'КАРТОЧКА MD',
      plaqueShow: 'ЭТИКЕТКА',
      plaqueHide: 'СКРЫТЬ ЭТИКЕТКУ',
      copied: 'СКОПИРОВАНО',
      copiedText: 'ТЕКСТ СКОПИРОВАН',
      copiedMd: 'MD СКОПИРОВАН',
      chars: 'СИМВ',
      flags: 'ФЛАГ',
      plaqueTitle: 'ЭКСПОНАТ // ЭТИКЕТКА',
      plaqueMaterials: 'МАТЕРИАЛЫ',
      plaquePrinciple: 'ПРИНЦИП',
      plaqueTheme: 'ТЕМА',
      plaqueSeed: 'СИД',
      plaqueYear: 'ГОД',
      zeroG: 'ZERO-G',
    },
    objA: {
      catLabel: 'КАТЕГОРИЯ (20)',
      allCats: 'Все категории (2 569)',
      searchLabel: 'ПОИСК ОБЪЕКТА (EN / RU)',
      searchPlaceholder: 'Например: утюг, samovar...',
      activeLabel: 'АКТИВНЫЙ ОБЪЕКТ A',
      resultsCount: 'СОВПАД.',
      clear: 'ОЧИСТИТЬ',
    },
    crossBreed: {
      toggleOff: 'ВЫКЛ',
      toggleOn: 'A × B',
      fusionMode: 'РЕЖИМ ГИБРИДИЗАЦИИ',
      swap: 'SWAP A↔B',
      randomB: 'СЛУЧ. B',
      catB: 'КАТЕГОРИЯ B',
      searchB: 'ПОИСК ПАРТНЁРА B (EN / RU)',
      activeB: 'АКТИВНЫЙ ОБЪЕКТ B',
    },
    principles: {
      rulePrefix: 'ПРАВИЛО',
      countLabel: '20 ВИЗ. ПРИНЦИПОВ',
    },
    theme: {
      toggleGrid: 'СЕТКА TH-01..15',
      hideGrid: 'СКРЫТЬ СЕТКУ',
      cuePrefix: 'ВЕКТОР',
    },
    layers: {
      resynth: 'ПЕРЕСОБРАТЬ',
      baseRole: 'BASE // ОСНОВА',
      modRole: 'MODIFIER // МУТАЦИЯ',
      detailRole: 'DETAIL // ДЕТАЛЬ',
      matRole: 'MATERIALS // МАТЕРИАЛЫ',
      chipsLabel: 'БЫСТРАЯ ПОДМЕНА',
    },
    seed: {
      seedLabel: 'СИД MULBERRY32',
      reroll: 'НОВЫЙ СИД',
      antiGravity: 'АНТИГРАВИТАЦИЯ (ZERO-G)',
      on: 'ВКЛ',
      off: 'ВЫКЛ',
      lockMatrix: 'МАТРИЦА БЛОКИРОВОК',
      lockAll: 'ЗАКРЫТЬ ВСЕ',
      unlockAll: 'ОТКРЫТЬ ВСЕ',
      paramsOnly: 'ТОЛЬКО MJ',
    },
    mj: {
      version: 'ВЕРСИЯ (--V)',
      ar: 'ПРОПОРЦИИ (--AR)',
      stylize: '--S (0–1000)',
      chaos: '--C (0–100)',
      weird: '--W (0–3000)',
      styleRaw: '--STYLE RAW',
      seedFlag: '--SEED ФЛАГ',
      materialRealism: 'РЕАЛИЗМ МАТЕРИАЛОВ',
      pureWhite: 'БЕЛЫЙ ФОН',
      profiles: 'ПРОФИЛИ (--P)',
      addProfile: '+',
      profilePlaceholder: 'код профиля...',
      noTerms: 'ИСКЛЮЧЕНИЯ (--NO)',
      customDirectives: 'СВОИ ДИРЕКТИВЫ',
      customPlaceholder: 'камера, свет, оптика...',
    },
    archive: {
      tabHistory: 'ИСТОРИЯ',
      tabBatch: 'ПАКЕТ',
      genBatch: 'ГЕН ×5',
      copyAll: 'КОПИРОВАТЬ ВСЕ',
      exportTxt: 'ЭКСПОРТ .TXT',
      clearHistory: 'ОЧИСТИТЬ',
      emptyHistory: 'История пуста. Нажмите MUTATE для синтеза.',
      emptyBatch: 'Пакет не создан. Нажмите «ГЕН ×5».',
      pin: 'ЗАКРЕПИТЬ',
      unpin: 'ОТКРЕПИТЬ',
      restore: 'ВЕРНУТЬ',
      quickCopy: 'КОПИР.',
    },
    dock: {
      mutate: 'MUTATE',
      mutateSub: 'СИНТЕЗ + КОПИРОВАНИЕ',
      copy: 'КОПИР.',
      regen: 'ПЕРЕСОБР.',
      batch5: 'ПАКЕТ ×5',
      autoCopy: 'АВТОКОПИР.',
      lockedCount: 'БЛОК.',
    },
    modals: {
      shortcutsTitle: 'КЛАВИШИ УПРАВЛЕНИЯ',
      apiTitle: 'HEADLESS API // WINDOW.ABSURD_AI',
      copySnippet: 'КОПИРОВАТЬ ПРИМЕР',
      close: 'ЗАКРЫТЬ',
      shortcutMutate: 'Случайная мутация открытых слотов (+ автокопирование)',
      shortcutRegen: 'Пересобрать только открытые слои синтеза',
      shortcutBatch: 'Сгенерировать пакет из 5 промптов',
      shortcutCopy: 'Скопировать активный промпт',
      shortcutLang: 'Переключить язык интерфейса (RU / EN)',
      shortcutTheme: 'Переключить тему оформления (Dark / Light)',
      shortcutHelp: 'Открыть или закрыть эту справку',
      shortcutClose: 'Закрыть модальное окно',
    },
    lock: {
      locked: 'ЗАКР.',
      unlock: 'ОТКР.',
    },
    toasts: {
      imported: 'Рецепт импортирован',
      importError: 'Ошибка импорта рецепта',
      exported: 'Рецепт экспортирован в JSON',
      batchCopied: 'Пакет скопирован в буфер',
      historyCleared: 'Незакреплённая история очищена',
      recipeInvalid: 'Некорректный формат файла рецепта',
    },
  },
  en: {
    topbar: {
      brandSub: 'ABSURD PROMPT SYNTHESIZER // V2',
      statsFormat: '{objects} OBJ · {principles} PRN · {themes} THM',
      layout3: '3C',
      layout2: '2C',
      layout1: '1C',
      importJson: 'IMPORT',
      exportJson: 'EXPORT JSON',
      shortcuts: '?',
      langBtn: 'RU / EN',
      themeDark: 'DARK',
      themeLight: 'LIGHT',
      resetRack: 'RESET RACK',
      showAllModules: 'SHOW ALL',
    },
    modules: {
      m00: 'COMPILED MIDJOURNEY PROMPT',
      m01: 'PRIMARY OBJECT (A)',
      m02: 'CROSS-BREED (A × B)',
      m03: 'MUTATION PRINCIPLES (20)',
      m04: 'CONCEPTUAL THEME (15)',
      m05: 'SYNTHESIS LAYERS',
      m06: 'SEED & PHYSICS',
      m07: 'MIDJOURNEY PARAMETERS',
      m08: 'ARCHIVE & BATCH',
    },
    promptStage: {
      copyFull: 'COPY FULL',
      copyTextOnly: 'TEXT ONLY',
      copyMd: 'COPY MD',
      plaqueShow: 'PLAQUE',
      plaqueHide: 'HIDE PLAQUE',
      copied: 'COPIED',
      copiedText: 'TEXT COPIED',
      copiedMd: 'MD COPIED',
      chars: 'CHR',
      flags: 'FLG',
      plaqueTitle: 'EXHIBITION WALL LABEL',
      plaqueMaterials: 'MATERIALS',
      plaquePrinciple: 'PRINCIPLE',
      plaqueTheme: 'THEME',
      plaqueSeed: 'SEED',
      plaqueYear: 'YEAR',
      zeroG: 'ZERO-G',
    },
    objA: {
      catLabel: 'CATEGORY (20)',
      allCats: 'All Categories (2,569)',
      searchLabel: 'SEARCH OBJECT (EN / RU)',
      searchPlaceholder: 'e.g. samovar, утюг...',
      activeLabel: 'ACTIVE OBJECT A',
      resultsCount: 'HITS',
      clear: 'CLEAR',
    },
    crossBreed: {
      toggleOff: 'OFF',
      toggleOn: 'A × B',
      fusionMode: 'FUSION MODE',
      swap: 'SWAP A↔B',
      randomB: 'RAND B',
      catB: 'CATEGORY B',
      searchB: 'SEARCH PARTNER B (EN / RU)',
      activeB: 'ACTIVE OBJECT B',
    },
    principles: {
      rulePrefix: 'RULE',
      countLabel: '20 VISUAL PRINCIPLES',
    },
    theme: {
      toggleGrid: 'GRID TH-01..15',
      hideGrid: 'HIDE GRID',
      cuePrefix: 'VECTOR',
    },
    layers: {
      resynth: 'RESYNTH',
      baseRole: 'BASE // SUBJECT',
      modRole: 'MODIFIER // TWIST',
      detailRole: 'DETAIL // FINISH',
      matRole: 'MATERIALS',
      chipsLabel: 'QUICK SWAP',
    },
    seed: {
      seedLabel: 'MULBERRY32 SEED',
      reroll: 'REROLL',
      antiGravity: 'ANTI-GRAVITY (ZERO-G)',
      on: 'ON',
      off: 'OFF',
      lockMatrix: 'LOCK MATRIX',
      lockAll: 'LOCK ALL',
      unlockAll: 'UNLOCK ALL',
      paramsOnly: 'PARAMS ONLY',
    },
    mj: {
      version: 'VERSION (--V)',
      ar: 'ASPECT RATIO (--AR)',
      stylize: '--S (0–1000)',
      chaos: '--C (0–100)',
      weird: '--W (0–3000)',
      styleRaw: '--STYLE RAW',
      seedFlag: '--SEED FLAG',
      materialRealism: 'MATERIAL REALISM',
      pureWhite: 'WHITE MINIMALISM',
      profiles: 'PROFILES (--P)',
      addProfile: '+',
      profilePlaceholder: 'profile code...',
      noTerms: 'NEGATIVE (--NO)',
      customDirectives: 'CUSTOM DIRECTIVES',
      customPlaceholder: 'camera, lighting, optics...',
    },
    archive: {
      tabHistory: 'HISTORY',
      tabBatch: 'BATCH',
      genBatch: 'GEN ×5',
      copyAll: 'COPY ALL',
      exportTxt: 'EXPORT .TXT',
      clearHistory: 'CLEAR',
      emptyHistory: 'History is empty. Press MUTATE to synthesize.',
      emptyBatch: 'No batch yet. Press GEN ×5 to create one.',
      pin: 'PIN',
      unpin: 'UNPIN',
      restore: 'RESTORE',
      quickCopy: 'COPY',
    },
    dock: {
      mutate: 'MUTATE',
      mutateSub: 'SYNTH + AUTO-COPY',
      copy: 'COPY',
      regen: 'REGEN',
      batch5: 'BATCH ×5',
      autoCopy: 'AUTO-COPY',
      lockedCount: 'LOCK',
    },
    modals: {
      shortcutsTitle: 'KEYBOARD SHORTCUTS',
      apiTitle: 'HEADLESS API // WINDOW.ABSURD_AI',
      copySnippet: 'COPY SNIPPET',
      close: 'CLOSE',
      shortcutMutate: 'Mutate unlocked slots (+ auto-copy prompt)',
      shortcutRegen: 'Regenerate unlocked synthesis layers only',
      shortcutBatch: 'Generate a batch of 5 prompts',
      shortcutCopy: 'Copy active compiled prompt',
      shortcutLang: 'Toggle interface language (RU / EN)',
      shortcutTheme: 'Toggle chassis theme (Dark / Light)',
      shortcutHelp: 'Toggle this reference modal',
      shortcutClose: 'Close modal overlay',
    },
    lock: {
      locked: 'LOCKED',
      unlock: 'UNLOCK',
    },
    toasts: {
      imported: 'Recipe imported',
      importError: 'Failed to import recipe',
      exported: 'Recipe exported as JSON',
      batchCopied: 'Batch copied to clipboard',
      historyCleared: 'Unpinned history cleared',
      recipeInvalid: 'Invalid recipe file format',
    },
  },
};
