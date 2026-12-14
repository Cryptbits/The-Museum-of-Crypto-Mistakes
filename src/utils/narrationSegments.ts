export interface NarrationSegment {
  text: string;
  startChar: number;
  endChar: number;
  startRatio: number;
  endRatio: number;
}

function splitLongUnit(unit: string, baseOffset: number, maxChars: number): Array<{ text: string; startChar: number; endChar: number }> {
  const trimmed = unit.trim();
  if (!trimmed) return [];
  if (trimmed.length <= maxChars) {
    return [{ text: trimmed, startChar: baseOffset, endChar: baseOffset + trimmed.length }];
  }

  const words = trimmed.split(' ');
  const numParts = Math.max(2, Math.ceil(trimmed.length / maxChars));
  const balancedTarget = Math.ceil(trimmed.length / numParts);

  const chunks: Array<{ text: string; startChar: number; endChar: number }> = [];
  let current = '';
  let currentStart = baseOffset;
  let cursor = baseOffset;

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const candidate = current ? `${current} ${word}` : word;
    const remainingWords = words.length - i;

    const shouldFlushBeforeWord =
      current.length > 0 &&
      (candidate.length > maxChars ||
        (current.length >= balancedTarget &&
          chunks.length < numParts - 1 &&
          remainingWords > 1 &&
          // Prefer breaking after comma/semicolon when nearby
          (/[,;]$/.test(current) || candidate.length > balancedTarget + 8)));

    if (shouldFlushBeforeWord) {
      chunks.push({
        text: current,
        startChar: currentStart,
        endChar: currentStart + current.length,
      });
      current = word;
      currentStart = cursor;
    } else {
      current = candidate;
    }

    cursor += word.length + 1;
  }

  if (current) {
    chunks.push({
      text: current,
      startChar: currentStart,
      endChar: currentStart + current.length,
    });
  }

  return chunks;
}

export function splitNarrationSegments(
  rawText: string,
  maxChars = 84
): NarrationSegment[] {
  const clean = rawText.trim().replace(/\s+/g, ' ');
  if (!clean) return [];

  const sentenceMatches = Array.from(clean.matchAll(/[^.!?]+[.!?]?/g));
  const rawUnits: Array<{ text: string; startChar: number; endChar: number }> = [];

  for (const match of sentenceMatches) {
    const raw = match[0];
    const leadingSpaces = raw.length - raw.trimStart().length;
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const startChar = (match.index ?? 0) + leadingSpaces;
    rawUnits.push({
      text: trimmed,
      startChar,
      endChar: startChar + trimmed.length,
    });
  }

  // Merge adjacent short sentences up to maxChars, split any sentence exceeding maxChars
  const merged: Array<{ text: string; startChar: number; endChar: number }> = [];
  for (const unit of rawUnits) {
    if (unit.text.length > maxChars) {
      const splitParts = splitLongUnit(unit.text, unit.startChar, maxChars);
      merged.push(...splitParts);
      continue;
    }

    const prev = merged[merged.length - 1];
    if (prev && `${prev.text} ${unit.text}`.length <= maxChars) {
      prev.text = `${prev.text} ${unit.text}`;
      prev.endChar = unit.endChar;
    } else {
      merged.push({ ...unit });
    }
  }

  const totalLen = Math.max(1, clean.length);
  return merged.map((seg, idx) => ({
    text: seg.text,
    startChar: seg.startChar,
    endChar: seg.endChar,
    startRatio: idx === 0 ? 0 : seg.startChar / totalLen,
    endRatio: idx === merged.length - 1 ? 1 : seg.endChar / totalLen,
  }));
}

export function getSegmentForRatio(
  segments: NarrationSegment[],
  ratio: number
): NarrationSegment | null {
  if (segments.length === 0) return null;
  const clamped = Math.max(0, Math.min(1, ratio));
  for (let i = segments.length - 1; i >= 0; i--) {
    if (clamped >= segments[i].startRatio) {
      return segments[i];
    }
  }
  return segments[0];
}

export function getSegmentForCharIndex(
  segments: NarrationSegment[],
  charIndex: number
): NarrationSegment | null {
  if (segments.length === 0) return null;
  for (let i = segments.length - 1; i >= 0; i--) {
    if (charIndex >= segments[i].startChar) {
      return segments[i];
    }
  }
  return segments[0];
}
