// src/ai/tfEmotion.js
// Dynamic TFJS/USE loading with keyword fallback so the app can run without TFJS installed

let tf; // loaded dynamically
let use; // loaded dynamically
let model; // USE model
let classifier; // small dense classifier

// Simple keyword fallback
const KEYWORDS = {
  happy: ['happy', 'joy', 'joyful', 'great', 'awesome', 'amazing', 'love', 'lovely', 'excited', 'glad'],
  sad: ['sad', 'unhappy', 'down', 'depressed', 'worst', 'lonely', 'cry', 'tears', 'miserable'],
  angry: ['angry', 'mad', 'furious', 'hate', 'hating', 'annoyed', 'irritated', 'rage', 'livid']
};

function fallbackAnalyze(text = '') {
  const t = (text || '').toLowerCase();
  const scores = { happy: 0, sad: 0, angry: 0 };
  for (const [emo, list] of Object.entries(KEYWORDS)) {
    list.forEach(k => {
      if (t.includes(k)) scores[emo]++;
    });
  }
  const max = Math.max(...Object.values(scores));
  if (max <= 0) return 'neutral';
  const winners = Object.entries(scores).filter(([, v]) => v === max).map(([k]) => k);
  if (winners.includes('happy')) return 'happy';
  if (winners.includes('sad')) return 'sad';
  return winners[0] || 'neutral';
}

async function loadDeps() {
  if (tf && use) return true;
  try {
    // These dynamic imports prevent build failures if packages aren't installed
    tf = (await import('@tensorflow/tfjs')).default || (await import('@tensorflow/tfjs'));
    use = (await import('@tensorflow-models/universal-sentence-encoder')).default || (await import('@tensorflow-models/universal-sentence-encoder'));
    return true;
  } catch {
    return false;
  }
}

export async function initTfEmotion() {
  if (model && classifier) return;
  const ok = await loadDeps();
  if (!ok) return; // no TFJS available, keep fallback path

  model = await use.load();

  const data = [
    { text: 'I am so happy today', label: 'happy' },
    { text: 'I feel great and joyful', label: 'happy' },
    { text: 'I am sad and lonely', label: 'sad' },
    { text: 'This is the worst day ever', label: 'sad' },
    { text: 'I am angry and furious', label: 'angry' },
    { text: 'I hate this situation', label: 'angry' },
    { text: 'It is just a normal day', label: 'neutral' },
    { text: 'Nothing special today', label: 'neutral' }
  ];
  const labels = ['happy', 'sad', 'angry', 'neutral'];

  const embArrays = await Promise.all(
    data.map(async d => (await model.embed(d.text)).array())
  );
  const xs = tf.concat(embArrays.map(e => tf.tensor(e)));
  const ys = tf.tensor(
    data.map(d => {
      const one = [0, 0, 0, 0];
      one[labels.indexOf(d.label)] = 1;
      return one;
    })
  );

  classifier = tf.sequential();
  classifier.add(tf.layers.dense({ units: 8, activation: 'relu', inputShape: [512] }));
  classifier.add(tf.layers.dense({ units: labels.length, activation: 'softmax' }));
  classifier.compile({ optimizer: 'adam', loss: 'categoricalCrossentropy' });
  await classifier.fit(xs, ys, { epochs: 25, batchSize: 4 });
}

export async function analyzeEmotion(text) {
  // Try TF path first; fall back if unavailable
  try {
    await initTfEmotion();
    if (model && classifier) {
      const emb = await model.embed(text || '');
      const pred = classifier.predict(emb);
      const idx = pred.argMax(-1).dataSync()[0];
      const emotions = ['happy', 'sad', 'angry', 'neutral'];
      return emotions[idx] ?? 'neutral';
    }
  } catch {}
  return fallbackAnalyze(text);
}
