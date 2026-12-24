import { ComponentType } from 'react';

import { ModuleId } from '@/domain/lessons';

import { DotPage } from './DotPage';
import { FiguresListPage } from './FiguresListPage';
import { FiguresPlayPage } from './FiguresPlayPage';
import { FiguresPulsePage } from './FiguresPulsePage';
import { FiguresWhatPage } from './FiguresWhatPage';
import { MetersPage } from './MetersPage';
import { MeterWhatPage } from './MeterWhatPage';
import { NotesOctavePage } from './NotesOctavePage';
import { NotesOrderPage } from './NotesOrderPage';
import { NotesWhatPage } from './NotesWhatPage';
import { PulseWhatPage } from './PulseWhatPage';
import { RestsListPage } from './RestsListPage';
import { RestsPlayPage } from './RestsPlayPage';
import { RestsWhatPage } from './RestsWhatPage';
import { SixEightPage } from './SixEightPage';
import { TempoWhatPage } from './TempoWhatPage';
import { TimeSignaturePage } from './TimeSignaturePage';
import { TiePage } from './TiePage';

/**
 * Pantallas de teoría de cada módulo, en orden. Es un `Record` completo: un
 * módulo nuevo no compila hasta decidir su teoría. Una lista vacía es un
 * módulo que ya se abre pero cuya teoría aún no existe: avisa "Próximamente".
 */
export const THEORY_PAGES: Record<ModuleId, readonly ComponentType[]> = {
  notes: [NotesWhatPage, NotesOrderPage, NotesOctavePage],
  pulse: [PulseWhatPage, TempoWhatPage],
  figures: [FiguresWhatPage, FiguresListPage, FiguresPulsePage, FiguresPlayPage],
  meter: [MeterWhatPage, TimeSignaturePage, MetersPage],
  rests: [RestsWhatPage, RestsListPage],
  prolongations: [DotPage, TiePage, RestsPlayPage],
  sixEight: [SixEightPage],
  rhythmPatterns1: [],
  rhythmPatterns2: [],
};

/** ¿El módulo ya tiene teoría? */
export function hasTheory(id: ModuleId): boolean {
  return THEORY_PAGES[id].length > 0;
}
