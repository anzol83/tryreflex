import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  average, best, spread, randomDelay, computeReaction, getEventTime,
  parseChallenge, buildShareUrl, buildShareMessage, resultMessage,
} from '../src/utils/reactionUtils.js';

test('average is the arithmetic mean, rounded', () => {
  assert.equal(average([200, 250, 300, 220, 265]), 247);
  assert.equal(average([201, 202]), 202); // 201.5 rounds up
  assert.equal(average([]), 0);
});

test('best and spread', () => {
  assert.equal(best([310, 198, 240]), 198);
  assert.equal(spread([310, 198, 240]), 112);
});

test('random delay stays within 1500–4500ms', () => {
  assert.equal(randomDelay(1500, 4500, () => 0), 1500);
  assert.equal(randomDelay(1500, 4500, () => 0.9999999), 4500);
  for (let i = 0; i < 10000; i++) {
    const d = randomDelay();
    assert.ok(d >= 1500 && d <= 4500 && Number.isInteger(d));
  }
});

test('reaction time is never negative', () => {
  assert.equal(computeReaction(1000, 1247.4), 247);
  assert.equal(computeReaction(1000, 1000), 0);
  assert.equal(computeReaction(1000, 999), null);
  assert.equal(computeReaction(null, 1200), null);
  assert.equal(computeReaction(undefined, 1200), null);
});

test('event time prefers a plausible high-res timeStamp', () => {
  assert.equal(getEventTime({ timeStamp: 995 }, 1000), 995);
  assert.equal(getEventTime({ timeStamp: 1.7e12 }, 1000), 1000); // legacy epoch value
  assert.equal(getEventTime({ timeStamp: 0 }, 1000), 1000);
  assert.equal(getEventTime({}, 1000), 1000);
});

test('challenge parsing rejects junk', () => {
  assert.equal(parseChallenge('?challenge=247'), 247);
  assert.equal(parseChallenge('?challenge=-5'), null);
  assert.equal(parseChallenge('?challenge=abc'), null);
  assert.equal(parseChallenge('?challenge=99999'), null);
  assert.equal(parseChallenge(''), null);
});

test('share url and message', () => {
  const url = buildShareUrl(247, 'https://reflex.app/?challenge=300#how-it-works');
  assert.equal(url, 'https://reflex.app/?challenge=247');
  assert.equal(buildShareMessage(247, url), `I scored 247ms on REFLEX. Can you beat me?\n\nTry it: ${url}`);
});

test('result message is factual', () => {
  const t = [200, 250, 300, 220, 265];
  assert.match(resultMessage(t).detail, /100ms apart/);
  assert.equal(resultMessage(t, 260).title, 'Challenge beaten.');
  assert.match(resultMessage(t, 260).detail, /^13ms faster/);
  assert.equal(resultMessage(t, 240).title, 'Not this time.');
  assert.equal(resultMessage(t, 247).title, 'Dead heat.');
});
