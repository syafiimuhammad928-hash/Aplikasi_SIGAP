import {
  CARD_COLOR_PALETTE,
  HIJAIYAH_ITEMS,
  HIJAIYAH_SIMILAR_GROUPS,
  getThemePool,
} from '../data/themes';

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickRandom(arr, count) {
  return shuffle(arr).slice(0, count);
}

function getDistractors(pool, excludeIds, targetItem, count, preferSimilar = false) {
  const excludeSet = new Set(excludeIds);
  const candidates = pool.filter((item) => !excludeSet.has(item.id));
  if (!preferSimilar || !targetItem?.similar?.length) {
    return pickRandom(candidates, count);
  }
  const simSet = new Set(targetItem.similar);
  const similarItems = candidates.filter((item) => simSet.has(item.id));
  const otherItems = candidates.filter((item) => !simSet.has(item.id));
  return [...shuffle(similarItems), ...shuffle(otherItems)].slice(0, count);
}

function partitionByExcluded(items, excludeSet) {
  const fresh = [];
  const used = [];
  for (const item of items) {
    if (excludeSet.has(item.id)) used.push(item);
    else fresh.push(item);
  }
  return { fresh, used };
}

function buildSimilarPool(theme, level, excludeSet) {
  const fullPool = getThemePool(theme, level);
  if (level < 3) {
    const { fresh, used } = partitionByExcluded(fullPool, excludeSet);
    return [...shuffle(fresh), ...shuffle(used)];
  }

  // On Level 3, bias toward visually similar clusters while keeping fresh items first
  if (theme === 'hijaiyah') {
    const group =
      HIJAIYAH_SIMILAR_GROUPS[Math.floor(Math.random() * HIJAIYAH_SIMILAR_GROUPS.length)];
    const group2 =
      HIJAIYAH_SIMILAR_GROUPS[Math.floor(Math.random() * HIJAIYAH_SIMILAR_GROUPS.length)];
    const priorityChars = new Set([...group, ...group2]);
    const priority = HIJAIYAH_ITEMS.filter((i) => priorityChars.has(i.char));
    const rest = HIJAIYAH_ITEMS.filter((i) => !priorityChars.has(i.char));
    const pPart = partitionByExcluded(priority, excludeSet);
    const rPart = partitionByExcluded(rest, excludeSet);
    return [...shuffle(pPart.fresh), ...shuffle(rPart.fresh), ...shuffle(pPart.used), ...shuffle(rPart.used)];
  }

  // For objects and numbers, prioritize fresh items with similar siblings
  const withSim = fullPool.filter((i) => i.similar && i.similar.length > 0);
  const withoutSim = fullPool.filter((i) => !i.similar || i.similar.length === 0);
  const sPart = partitionByExcluded(withSim, excludeSet);
  const wPart = partitionByExcluded(withoutSim, excludeSet);
  return [...shuffle(sPart.fresh), ...shuffle(wPart.fresh), ...shuffle(sPart.used), ...shuffle(wPart.used)];
}

function pickFromPool(biasedPool, count, level, excludeSet) {
  if (level < 3) {
    const { fresh, used } = partitionByExcluded(biasedPool, excludeSet);
    if (fresh.length >= count) return pickRandom(fresh, count);
    return [...shuffle(fresh), ...shuffle(used)].slice(0, count);
  }
  // Keep Level 3 focused on the prioritized similar cluster at the front
  const windowSize = Math.min(biasedPool.length, Math.max(count + 4, 10));
  return shuffle(biasedPool.slice(0, windowSize)).slice(0, count);
}

export function generateRoundData({ mode, theme, level, excludeTargets = [] }) {
  const excludeSet = new Set(excludeTargets);
  const pool = getThemePool(theme, level);
  const biasedPool = buildSimilarPool(theme, level, excludeSet);

  switch (mode) {
    case 'count': {
      const gridSize = level === 1 ? 6 : level === 2 ? 12 : 16;
      const cols = level === 1 ? 3 : 4;
      const target = biasedPool[0];
      const maxTarget = level === 1 ? 3 : level === 2 ? 4 : 5;
      const minTarget = level === 1 ? 1 : 2;
      const targetCount =
        minTarget + Math.floor(Math.random() * (maxTarget - minTarget + 1));

      const othersPool = getDistractors(pool, [target.id], target, 8, level >= 2);
      const cards = [];
      for (let i = 0; i < targetCount; i++) {
        cards.push({ uid: `c-${i}`, item: target });
      }
      for (let i = targetCount; i < gridSize; i++) {
        const other = othersPool[(i - targetCount) % othersPool.length];
        cards.push({ uid: `c-${i}`, item: other });
      }

      // Generate 3 distinct number options (always >= 1 since target is on board)
      const optionSet = new Set([targetCount]);
      const offsets = shuffle([-2, -1, 1, 2, 3]);
      for (const off of offsets) {
        if (optionSet.size >= 3) break;
        const candidate = targetCount + off;
        if (candidate >= 1 && candidate <= gridSize) {
          optionSet.add(candidate);
        }
      }
      let fallbackNum = 1;
      while (optionSet.size < 3) {
        if (!optionSet.has(fallbackNum)) optionSet.add(fallbackNum);
        fallbackNum++;
      }

      return {
        mode,
        cols,
        gridCards: shuffle(cards),
        targetItem: target,
        correctCount: targetCount,
        options: Array.from(optionSet).sort((a, b) => a - b),
        targetKeys: [target.id],
      };
    }

    case 'which-appeared': {
      const distinctCount = level === 1 ? 4 : level === 2 ? 6 : 6;
      const gridSize = level === 1 ? 6 : 12;
      const cols = level === 1 ? 3 : 4;
      const distractorCount = level === 1 ? 2 : 3;

      const shownItems = pickFromPool(biasedPool, distinctCount, level, excludeSet);
      const cards = [];
      for (let i = 0; i < gridSize; i++) {
        const item = shownItems[i % shownItems.length];
        cards.push({ uid: `wa-${i}`, item });
      }

      const shownIds = shownItems.map((i) => i.id);
      const distractors = getDistractors(
        pool,
        shownIds,
        shownItems[0],
        distractorCount,
        level >= 2
      );

      return {
        mode,
        cols,
        gridCards: shuffle(cards),
        correctIds: shownIds,
        candidateItems: shuffle([...shownItems, ...distractors]),
        targetKeys: shownIds.slice(0, 2),
      };
    }

    case 'twin-diff': {
      // Variant A: 1 twin pair + singletons (ask which appeared TWICE)
      // Variant B: 4 twin pairs + 1 unique card in 3x3 (ask which card is UNIQUE)
      const useUniqueVariant = level >= 2 && Math.random() < 0.4;

      if (useUniqueVariant) {
        // 3x3 = 9 cards: 4 pairs + 1 unique
        const chosen = pickFromPool(biasedPool, 5, level, excludeSet);
        const freshUniqueIdx = chosen.findIndex((c) => !excludeSet.has(c.id));
        const uniqueIdx = freshUniqueIdx >= 0 ? freshUniqueIdx : 0;
        const uniqueItem = chosen[uniqueIdx];
        const pairItems = chosen.filter((_, idx) => idx !== uniqueIdx);
        const cards = [{ uid: 'td-u', item: uniqueItem }];
        pairItems.forEach((it, idx) => {
          cards.push({ uid: `td-p${idx}-a`, item: it });
          cards.push({ uid: `td-p${idx}-b`, item: it });
        });
        const candidates = shuffle([uniqueItem, ...pairItems.slice(0, 3)]);
        return {
          mode,
          variant: 'unique',
          cols: 3,
          gridCards: shuffle(cards),
          correctId: uniqueItem.id,
          questionText: 'Kartu mana yang tadi SENDIRIAN (tidak punya kembaran)?',
          candidateItems: candidates,
          targetKeys: [uniqueItem.id],
        };
      }

      // Twin variant
      const gridSize = level === 1 ? 6 : level === 2 ? 12 : 12;
      const cols = level === 1 ? 3 : 4;
      const twinItem = biasedPool.find((i) => !excludeSet.has(i.id)) || biasedPool[0];
      const singletons = getDistractors(
        pool,
        [twinItem.id],
        twinItem,
        gridSize - 2,
        true
      );
      const cards = [
        { uid: 'td-twin-1', item: twinItem },
        { uid: 'td-twin-2', item: twinItem },
        ...singletons.map((it, idx) => ({ uid: `td-s-${idx}`, item: it })),
      ];

      // Candidate options: twin + 3 singletons (prioritizing similar ones!)
      const candidates = shuffle([twinItem, ...singletons.slice(0, 3)]);

      return {
        mode,
        variant: 'twin',
        cols,
        gridCards: shuffle(cards),
        correctId: twinItem.id,
        questionText: 'Kartu mana yang tadi muncul KEMBAR (2 kali)?',
        candidateItems: candidates,
        targetKeys: [twinItem.id],
      };
    }

    case 'flash-order': {
      const gridSize = level === 1 ? 6 : 9;
      const cols = 3;
      const seqLen = level === 1 ? 3 : level === 2 ? 4 : 5;
      const items = pickFromPool(biasedPool, gridSize, level, excludeSet);
      const gridCards = items.map((item, idx) => ({
        uid: `fo-${idx}`,
        index: idx,
        item,
      }));
      let sequenceIndices = pickRandom(
        Array.from({ length: gridSize }, (_, i) => i),
        seqLen
      );
      let attempts = 0;
      while (excludeSet.has(`seq:${sequenceIndices.join('-')}`) && attempts < 6) {
        sequenceIndices = pickRandom(
          Array.from({ length: gridSize }, (_, i) => i),
          seqLen
        );
        attempts++;
      }

      return {
        mode,
        cols,
        gridCards,
        sequenceIndices,
        targetKeys: [`seq:${sequenceIndices.join('-')}`],
      };
    }

    case 'yes-no': {
      const targetGridSize = level === 1 ? 6 : level === 2 ? 12 : 16;
      // Ensure at least 2 items remain outside the grid so 'Tidak Ada' always has valid distractors
      const gridSize = pool.length <= targetGridSize + 1 ? 12 : targetGridSize;
      const cols = level === 1 ? 3 : 4;
      const shownItems = pickFromPool(biasedPool, gridSize, level, excludeSet);
      const gridCards = shownItems.map((item, idx) => ({
        uid: `yn-${idx}`,
        item,
      }));

      const isPresent = Math.random() < 0.5;
      let queryItem;
      if (isPresent) {
        const freshShown = shownItems.filter((i) => !excludeSet.has(i.id));
        const pickSource = freshShown.length > 0 ? freshShown : shownItems;
        queryItem = pickSource[Math.floor(Math.random() * pickSource.length)];
      } else {
        const shownIds = shownItems.map((i) => i.id);
        const anchor = shownItems[Math.floor(Math.random() * shownItems.length)];
        const absentCandidates = getDistractors(pool, shownIds, anchor, 6, level >= 2);
        queryItem =
          absentCandidates.find((i) => !excludeSet.has(i.id)) ||
          absentCandidates[0] ||
          pool.find((i) => !shownIds.includes(i.id)) ||
          pool[0];
      }

      return {
        mode,
        cols,
        gridCards: shuffle(gridCards),
        queryItem,
        correctAnswer: isPresent,
        targetKeys: [queryItem.id],
      };
    }

    case 'sequence-sort': {
      const seqLen = level === 1 ? 3 : level === 2 ? 4 : 5;
      const sequenceItems = pickFromPool(biasedPool, seqLen, level, excludeSet);
      const extraDistractors =
        level === 3
          ? getDistractors(
              pool,
              sequenceItems.map((i) => i.id),
              sequenceItems[0],
              1,
              true
            )
          : [];
      const bankItems = shuffle([...sequenceItems, ...extraDistractors]);

      return {
        mode,
        sequenceItems,
        bankItems,
        targetKeys: [sequenceItems[0].id],
      };
    }

    case 'color-card': {
      const gridSize = level === 1 ? 6 : 12;
      const cols = level === 1 ? 3 : 4;
      const freshColors = shuffle(
        CARD_COLOR_PALETTE.filter((c) => !excludeSet.has(`color:${c.id}`))
      );
      const usedColors = shuffle(
        CARD_COLOR_PALETTE.filter((c) => excludeSet.has(`color:${c.id}`))
      );
      const palette = [...freshColors, ...usedColors];
      const winningColor = palette[0];
      const otherColors = palette.slice(1, 4);

      // Guarantee winningColor has strictly highest count
      const winCount = level === 1 ? 3 : 5;
      const otherCounts = level === 1 ? [2, 1] : [3, 2, 2];

      const chosenItems = pickFromPool(biasedPool, gridSize, level, excludeSet);
      const colorAssignments = [];
      for (let i = 0; i < winCount; i++) colorAssignments.push(winningColor);
      otherCounts.forEach((cnt, idx) => {
        for (let i = 0; i < cnt; i++) {
          colorAssignments.push(otherColors[idx % otherColors.length]);
        }
      });
      const shuffledColors = shuffle(colorAssignments);

      const gridCards = chosenItems.map((item, idx) => ({
        uid: `cc-${idx}`,
        item,
        colorMeta: shuffledColors[idx],
      }));

      // Step 1 options: 3-4 colors including winningColor
      const colorOptions = shuffle([winningColor, ...otherColors.slice(0, level === 1 ? 2 : 3)]);

      // Step 2 options: 1 card that had winningColor + 3 cards that had OTHER colors
      const winningCards = gridCards.filter((c) => c.colorMeta.id === winningColor.id);
      const nonWinningCards = gridCards.filter((c) => c.colorMeta.id !== winningColor.id);
      const targetWinCard = winningCards[Math.floor(Math.random() * winningCards.length)];
      const cardOptions = shuffle([
        targetWinCard.item,
        ...nonWinningCards.slice(0, 3).map((c) => c.item),
      ]);

      return {
        mode,
        cols,
        gridCards,
        winningColor,
        colorOptions,
        correctCardId: targetWinCard.item.id,
        cardOptions,
        targetKeys: [`color:${winningColor.id}`, targetWinCard.item.id],
      };
    }

    case 'double-pair': {
      const pairCount = level === 1 ? 4 : 6;
      const cols = level === 1 ? 2 : 3;
      const chosenItems = pickFromPool(biasedPool, pairCount, level, excludeSet);
      const numbers = shuffle([1, 2, 3, 4, 5, 6]).slice(0, pairCount);

      const gridCards = chosenItems.map((item, idx) => ({
        uid: `dp-${idx}`,
        item,
        pairNumber: numbers[idx],
      }));

      const freshTargets = gridCards.filter((c) => !excludeSet.has(c.item.id));
      const targetSource = freshTargets.length > 0 ? freshTargets : gridCards;
      const targetCard = targetSource[Math.floor(Math.random() * targetSource.length)];
      const numberChoices = [1, 2, 3, 4, 5, 6];

      return {
        mode,
        cols,
        gridCards: shuffle(gridCards),
        targetCard,
        correctNumber: targetCard.pairNumber,
        numberChoices,
        targetKeys: [targetCard.item.id],
      };
    }

    default:
      return null;
  }
}
