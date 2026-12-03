import { describe, expect, it } from 'vitest';
import { LEARNING_MODULES } from './learningModules';
import { getLearningGuide } from './learningGuides';

describe('structured BJT learning guides', () => {
  it('provides a complete study guide for every existing lesson', () => {
    for (const module of LEARNING_MODULES) {
      for (const lesson of module.lessons) {
        const guide = getLearningGuide(lesson.id);
        expect(guide.definition.trim(), lesson.id).not.toBe('');
        expect(guide.equations.length, lesson.id).toBeGreaterThan(0);
        expect(guide.symbols.trim(), lesson.id).not.toBe('');
        expect(guide.steps.length, lesson.id).toBeGreaterThanOrEqual(3);
        expect(guide.example.trim(), lesson.id).not.toBe('');
        expect(guide.mistakes.length, lesson.id).toBeGreaterThan(0);
        expect(guide.examPoint.trim(), lesson.id).not.toBe('');
        expect(guide.check.trim(), lesson.id).not.toBe('');
        expect(guide.answer.trim(), lesson.id).not.toBe('');
        expect(guide.links.length, lesson.id).toBeGreaterThan(0);
      }
    }
  });

  it('keeps the four canonical regions and transition study material distinct', () => {
    const cutoff = getLearningGuide('m3-cutoff');
    const active = getLearningGuide('m3-active');
    const saturation = getLearningGuide('m3-saturation');
    const reverse = getLearningGuide('m3-reverse-active');
    const transition = getLearningGuide('m3-practical-conditions');
    expect(cutoff.check).not.toBe(active.check);
    expect(active.check).not.toBe(saturation.check);
    expect(saturation.check).not.toBe(reverse.check);
    expect(reverse.check).not.toBe(transition.check);
  });
});
