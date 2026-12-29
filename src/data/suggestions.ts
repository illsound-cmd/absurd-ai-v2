import type { AspectRatio, FusionMode, MjVersion } from '../types/absurd';

export const LAYER_SUGGESTIONS: { MODIFIER: string[]; DETAIL: string[] } = {
  MODIFIER: [
    'Carved patinated bronze wings bolted to shaft',
    'Poured raw concrete cinderblock encasement',
    'Heavy rusted cast-iron industrial chain binding',
    'Balanced atop a hairline-crazed porcelain teacup',
    'Dense preserved botanical moss growing between mechanisms',
    'Tangled oxidized copper micro-wires replacing fluid medium',
    'Carved black veined marble structural shell',
    'Rough-hewn granite ballast stones suspended by brass wire',
  ],
  DETAIL: [
    'Riveted stamped brass registration plate',
    'Frayed braided cloth cord coiled beside base',
    'Small tarnished brass bell tied with raw hemp twine',
    'Curling strip of blank yellowed archival paper',
    'Hairline surface crazing and dried chalk inventory stamp',
    'Tiny watchmaker optical lenses embedded in joints',
  ],
};

export interface FusionModeOption {
  id: FusionMode;
  en: string;
  ru: string;
  shortEn: string;
  shortRu: string;
}

export const FUSION_MODES: FusionModeOption[] = [
  { id: 'hybrid', en: 'Hybrid Fusion', ru: 'Гибридное слияние', shortEn: 'HYBRID', shortRu: 'ГИБРИД' },
  { id: 'grafted', en: 'Grafted Onto', ru: 'Привито на корпус', shortEn: 'GRAFT', shortRu: 'ПРИВИВ' },
  { id: 'inside', en: 'Trapped Inside', ru: 'Заперто внутри', shortEn: 'INSIDE', shortRu: 'ВНУТРИ' },
  { id: 'made_of', en: 'Rebuilt From', ru: 'Собрано из частей', shortEn: 'MADE OF', shortRu: 'ИЗ ЧАСТЕЙ' },
  { id: 'balanced', en: 'Balanced Atop', ru: 'Баланс поверх', shortEn: 'BALANCE', shortRu: 'БАЛАНС' },
];

export const FUSION_TEMPLATES: Record<FusionMode, (a: string, b: string) => string> = {
  hybrid: (a, b) => `a seamless physical hybrid fusing ${a} with ${b}`,
  grafted: (a, b) => `${a} with ${b} mechanically grafted onto its primary body`,
  inside: (a, b) => `${a} enclosing a tightly trapped ${b} inside its core`,
  made_of: (a, b) => `${a} structurally rebuilt out of parts from ${b}`,
  balanced: (a, b) => `${a} precariously counterbalanced directly atop ${b}`,
};

export const DEFAULT_MJ_PROFILES: string[] = ['ram8l3l', 'a96bwng', '22wydg9'];

export const MJ_VERSIONS: MjVersion[] = ['9', '8.2', '7', '6.1', 'niji 6'];

export const ASPECT_RATIOS: AspectRatio[] = ['3:4', '1:1', '9:16', '4:5', '16:9', '2:3', '3:2'];
