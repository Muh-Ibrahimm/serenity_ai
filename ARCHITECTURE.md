# Serenity AI - System Architecture

## High-Level Overview

```
┌───────────────────────────────────────────────────────────────────┐
│                        Serenity AI Extension                       │
│                   (Chrome Manifest V3, Privacy-First)              │
└───────────────────────────────────────────────────────────────────┘
                                   │
                    ┌──────────────┼──────────────┐
                    ▼              ▼              ▼
         ┌────────────────┐ ┌───────────┐ ┌──────────────┐
         │  Content Script│ │  Popup UI │ │  Background  │
         │  (page context)│ │  (React)  │ │    Script    │
         └────────────────┘ └───────────┘ └──────────────┘
                    │              │              │
                    └──────────────┼──────────────┘
                                   ▼
                    ┌──────────────────────────────┐
                    │      NLP Service Layer        │
                    │   (High-level AI APIs)       │
                    └──────────────────────────────┘
                                   │
        ┌──────────────────────────┼──────────────────────────┐
        ▼                          ▼                          ▼
┌───────────────┐        ┌──────────────────┐       ┌────────────┐
│   Sentiment   │        │     Emotion      │       │   Other    │
│   Analyzer    │        │     Detector     │       │  Analyzers │
└───────────────┘        └──────────────────┘       └────────────┘
        │                          │                          │
        └──────────────────────────┼──────────────────────────┘
                                   ▼
                    ┌──────────────────────────────┐
                    │   AI Inference Engine Core   │
                    │    (ONNX Runtime Web)        │
                    └──────────────────────────────┘
                                   │
                    ┌──────────────┼──────────────┐
                    ▼              ▼              ▼
            ┌──────────────┐ ┌────────┐  ┌──────────────┐
            │  Tokenizer   │ │  Cache │  │   Fallback   │
            │ (DistilBERT) │ │ (LRU)  │  │   (Regex)    │
            └──────────────┘ └────────┘  └──────────────┘
                    │              │              │
                    └──────────────┼──────────────┘
                                   ▼
                    ┌──────────────────────────────┐
                    │    ONNX Runtime (WASM)       │
                    │  • Sentiment Model (67MB)    │
                    │  • Emotion Model (67MB)      │
                    └──────────────────────────────┘
```

---

## Component Breakdown

### 1. Extension Layer (Chrome API)

```
Content Script        Popup UI            Background Script
    │                     │                       │
    ├─ Monitors pages     ├─ User dashboard      ├─ Event handlers
    ├─ Extracts text      ├─ Mood tracking       ├─ Alarms/timers
    ├─ Detects emotions   ├─ Settings UI         └─ Storage sync
    └─ Shows overlays     └─ Charts/stats
```

### 2. NLP Service Layer

```
                    ┌─────────────────────────┐
                    │     nlpService.ts       │
                    │  (Unified AI Interface) │
                    └─────────────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        ▼                     ▼                     ▼
┌──────────────┐    ┌──────────────────┐    ┌────────────┐
│ Sentiment    │    │    Emotion       │    │   Future   │
│ Analysis     │    │   Detection      │    │  Features  │
└──────────────┘    └──────────────────┘    └────────────┘
```

**Features:**
- High-level, easy-to-use APIs
- Consistent interfaces
- Error handling
- Type safety

### 3. AI Inference Engine

```
┌──────────────────────────────────────────────────────────────┐
│                   AI Inference Engine                         │
│                   (ai_inference.ts)                          │
├──────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌─────────────────┐         ┌─────────────────┐           │
│  │  Tokenizer      │         │   LRU Cache     │           │
│  │  - Tokenize     │────────▶│   - Get/Set     │           │
│  │  - Normalize    │         │   - Expiry      │           │
│  │  - Pad/Truncate │         │   - Eviction    │           │
│  └─────────────────┘         └─────────────────┘           │
│         │                             ▲                      │
│         ▼                             │                      │
│  ┌─────────────────┐         ┌───────┴─────────┐           │
│  │  ONNX Session  │         │   Check Cache   │           │
│  │  - Load Models  │◀────────│   before run    │           │
│  │  - Run Inference│         └─────────────────┘           │
│  │  - Softmax      │                                       │
│  └─────────────────┘                                       │
│         │                                                   │
│         ▼                                                   │
│  ┌─────────────────┐                                       │
│  │  Post-Process   │                                       │
│  │  - Apply labels │                                       │
│  │  - Confidence   │                                       │
│  │  - Sorting      │                                       │
│  └─────────────────┘                                       │
│         │                                                   │
│         ▼                                                   │
│    Return Result                                           │
│                                                             │
└──────────────────────────────────────────────────────────────┘
```

### 4. Tokenization Pipeline

```
Input Text: "I'm feeling great today!"
     │
     ▼
┌─────────────────────┐
│  1. Clean & Normalize│
│     - Lowercase      │
│     - Unicode norm   │
└─────────────────────┘
     │
     ▼
┌─────────────────────┐
│  2. Tokenize Words  │
│     - Split tokens  │
│     - Hash unknown  │
└─────────────────────┘
     │
     ▼
┌─────────────────────┐
│  3. Add Special     │
│     [CLS] ... [SEP] │
└─────────────────────┘
     │
     ▼
┌─────────────────────┐
│  4. Pad/Truncate    │
│     Max length: 512 │
└─────────────────────┘
     │
     ▼
┌─────────────────────┐
│  5. Convert to      │
│     BigInt64Array   │
└─────────────────────┘
     │
     ▼
Output: [101, 1045, 1005, 1049, 3110, 2307, 2651, 999, 102, 0, ...]
```

### 5. ONNX Inference Flow

```
Token IDs (BigInt64Array)
     │
     ▼
┌─────────────────────────────────┐
│  Create ONNX Tensor             │
│  - input_ids: [1, 512] int64    │
│  - attention_mask: [1, 512]     │
└─────────────────────────────────┘
     │
     ▼
┌─────────────────────────────────┐
│  Run ONNX Session               │
│  session.run({ input_ids, ... })│
└─────────────────────────────────┘
     │
     ▼
┌─────────────────────────────────┐
│  Extract Logits                 │
│  output: [1, num_labels]        │
└─────────────────────────────────┘
     │
     ▼
┌─────────────────────────────────┐
│  Apply Softmax                  │
│  Σ(exp(x_i)) / Σ(exp(x))       │
└─────────────────────────────────┘
     │
     ▼
┌─────────────────────────────────┐
│  Get Predictions                │
│  { label, confidence, scores }  │
└─────────────────────────────────┘
     │
     ▼
Return Result
```

### 6. Cache System

```
┌────────────────────────────────────────────────────────┐
│                    LRU Cache                            │
├────────────────────────────────────────────────────────┤
│                                                         │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐            │
│  │ Entry 1  │◀─│ Entry 2  │◀─│ Entry N  │            │
│  │ (newest) │  │          │  │ (oldest) │            │
│  └──────────┘  └──────────┘  └──────────┘            │
│       ▲                             │                  │
│       │                             │                  │
│       └─────────────────────────────┘                  │
│          (Evict when full)                            │
│                                                         │
│  Each Entry:                                           │
│  {                                                     │
│    key: string,        // Hash of normalized text     │
│    value: Result,      // Inference result            │
│    timestamp: number   // For TTL expiry              │
│  }                                                     │
│                                                         │
│  Operations:                                           │
│  • get(key) → Move to front, return value            │
│  • set(key, value) → Add to front, evict LRU if full │
│  • clearExpired() → Remove entries older than TTL    │
│                                                         │
└────────────────────────────────────────────────────────┘
```

### 7. Storage System

```
┌────────────────────────────────────────────────────────┐
│                   Storage Manager                       │
│                   (storage.ts)                         │
├────────────────────────────────────────────────────────┤
│                                                         │
│  ┌───────────────────────────────────────┐            │
│  │         In-Memory LRU Cache           │            │
│  │  Map<key, { value, timestamp }>       │            │
│  │  TTL: 1 minute                        │            │
│  └───────────────────────────────────────┘            │
│         │              ▲                               │
│         │              │                               │
│         ▼              │                               │
│  ┌───────────────────────────────────────┐            │
│  │     Chrome Storage API                │            │
│  │     (chrome.storage.local)            │            │
│  │     Persistent, encrypted             │            │
│  └───────────────────────────────────────┘            │
│         │              ▲                               │
│         │              │                               │
│         ▼              │ (fallback)                    │
│  ┌───────────────────────────────────────┐            │
│  │     Browser localStorage              │            │
│  │     (if chrome.storage unavailable)   │            │
│  └───────────────────────────────────────┘            │
│                                                         │
│  Read Path:                                            │
│  1. Check in-memory cache                             │
│  2. If miss, read from chrome.storage                 │
│  3. If miss, read from localStorage (fallback)        │
│  4. Cache result in memory                            │
│                                                         │
│  Write Path:                                           │
│  1. Write to chrome.storage                           │
│  2. Update in-memory cache                            │
│  3. Fallback to localStorage if needed               │
│                                                         │
└────────────────────────────────────────────────────────┘
```

### 8. Mood Tracking Flow

```
User logs mood
     │
     ▼
┌──────────────────┐
│  MoodContext     │
│  - Validate      │
│  - Add timestamp │
└──────────────────┘
     │
     ▼
┌──────────────────┐
│  Storage Manager │
│  - Get entries   │
│  - Append new    │
│  - Save to disk  │
└──────────────────┘
     │
     ▼
┌──────────────────┐
│  Mood Helpers    │
│  - Calc streak   │
│  - Calc average  │
│  - Find patterns │
└──────────────────┘
     │
     ▼
┌──────────────────┐
│  Update UI       │
│  - Dashboard     │
│  - Charts        │
│  - Achievements  │
└──────────────────┘
```

---

## Data Flow Example

### Analyzing User Input

```
User types: "I'm so happy today!"
     │
     ▼
┌─────────────────────────────────────┐
│  Content Script / Popup             │
│  Captures text input                │
└─────────────────────────────────────┘
     │
     ▼
┌─────────────────────────────────────┐
│  aiInference.infer(text)            │
│  Entry point for AI analysis        │
└─────────────────────────────────────┘
     │
     ├─────────────────┬───────────────┐
     ▼                 ▼               ▼
┌──────────┐    ┌──────────┐    ┌──────────┐
│  Cache?  │    │Tokenize  │    │Fallback? │
│  Check   │───▶│  Text    │    │  Check   │
└──────────┘    └──────────┘    └──────────┘
     │                 │               │
     │ (miss)          ▼               │ (model fail)
     │          ┌──────────┐          │
     │          │  ONNX    │          │
     │          │ Inference│          │
     │          └──────────┘          │
     │                 │               │
     └─────────────────┼───────────────┘
                       ▼
            ┌────────────────────┐
            │  Process Results   │
            │  - Sentiment       │
            │  - Emotion         │
            │  - Confidence      │
            └────────────────────┘
                       │
                       ▼
            ┌────────────────────┐
            │   Cache Result     │
            │   for future use   │
            └────────────────────┘
                       │
                       ▼
            ┌────────────────────┐
            │   Return to Caller │
            │   {                │
            │     sentiment: {   │
            │       label: 'positive',
            │       confidence: 0.95
            │     },             │
            │     emotion: {     │
            │       dominantEmotion: 'joy',
            │       confidence: 0.89
            │     }              │
            │   }                │
            └────────────────────┘
                       │
                       ▼
            ┌────────────────────┐
            │   UI Update        │
            │   - Show result    │
            │   - Update mood    │
            │   - Track stats    │
            └────────────────────┘
```

---

## Memory Layout

```
┌─────────────────────────────────────────────────────────┐
│                    Browser Memory                        │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  Extension Context (~5MB)                               │
│  ├─ React UI                                            │
│  ├─ Context providers                                   │
│  └─ Event handlers                                      │
│                                                          │
│  ONNX Runtime (~5MB)                                    │
│  ├─ WASM module                                         │
│  ├─ Execution provider                                  │
│  └─ Graph optimizer                                     │
│                                                          │
│  Models (loaded on demand)                              │
│  ├─ Sentiment Model (~67MB)                            │
│  │   └─ Weights, biases, graph                         │
│  └─ Emotion Model (~67MB)                              │
│      └─ Weights, biases, graph                         │
│                                                          │
│  Caches (~2MB)                                          │
│  ├─ AI Cache (LRU, 200 entries)                        │
│  │   └─ ~10KB per entry                                │
│  └─ Storage Cache (LRU, 100 entries)                   │
│      └─ ~5KB per entry                                 │
│                                                          │
│  Working Memory (~10MB)                                 │
│  ├─ Tokenizer buffers                                  │
│  ├─ Tensor allocations                                 │
│  └─ Inference scratch space                            │
│                                                          │
│  TOTAL: ~140-150MB (peak, both models loaded)          │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

---

## Performance Characteristics

### Inference Timeline

```
Cold Start (First Call):
0ms ────────────────────────────────────────────────▶ 250ms
      │         │           │             │
      ▼         ▼           ▼             ▼
   Load      Compile    Tokenize      Inference
   Model     Graph      Text          + Cache
   (100ms)   (50ms)     (5ms)         (95ms)

Warm Call (Model Loaded):
0ms ──────────────────────────────────▶ 30ms
      │         │           │
      ▼         ▼           ▼
   Tokenize  Inference  Post-process
   (5ms)     (20ms)     (5ms)

Cached Call:
0ms ─▶ 1ms
      │
      ▼
   Lookup & Return
```

### Cache Hit Rate Over Time

```
Queries:  0    50   100   150   200   250
           │    │    │     │     │     │
Hit Rate:  0%   40%  70%   85%   95%   98%
           │    │    │     │     │     │
           ▼    ▼    ▼     ▼     ▼     ▼
Speed:     250ms 150ms 60ms  30ms  10ms  2ms
```

---

## Error Handling Strategy

```
┌────────────────────────────────────┐
│   AI Inference Call                │
└────────────────────────────────────┘
               │
               ▼
       ┌───────────────┐
       │ Check Cache   │
       └───────────────┘
               │
          ┌────┴────┐
          │ Hit?    │
          └────┬────┘
               │
        ┌──────┴──────┐
        │             │
       YES           NO
        │             │
        ▼             ▼
   Return        ┌─────────────┐
   Cached        │ Load Model  │
   Result        └─────────────┘
                      │
                 ┌────┴────┐
                 │ Success?│
                 └────┬────┘
                      │
               ┌──────┴──────┐
               │             │
              YES           NO
               │             │
               ▼             ▼
          ┌─────────┐   ┌──────────┐
          │Inference│   │ Fallback │
          └─────────┘   │  (Regex) │
               │        └──────────┘
          ┌────┴────┐        │
          │Success? │        │
          └────┬────┘        │
               │             │
        ┌──────┴──────┐      │
        │             │      │
       YES           NO      │
        │             │      │
        ▼             ▼      │
   Return        Fallback◀───┘
   Result        (Regex)
        │             │
        └──────┬──────┘
               ▼
          Cache Result
               │
               ▼
          Return to Caller
```

**Error Handling Levels:**
1. **Cache Level**: Fast path, no errors
2. **Model Level**: Graceful fallback to regex
3. **Inference Level**: Return defaults with low confidence
4. **Result Level**: Never fails, always returns valid data

---

## Security & Privacy Architecture

```
┌─────────────────────────────────────────────────────────┐
│                   Privacy Boundaries                     │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  User's Browser (100% Local)                            │
│  ┌────────────────────────────────────────────────┐    │
│  │                                                 │    │
│  │  Extension Isolated Context                    │    │
│  │  ├─ Content script (sandboxed)                │    │
│  │  ├─ Popup UI (isolated)                       │    │
│  │  └─ Background script (service worker)        │    │
│  │                                                 │    │
│  │  AI Processing (In-Memory Only)               │    │
│  │  ├─ Tokenization                              │    │
│  │  ├─ Inference                                 │    │
│  │  └─ Results (cached in RAM)                   │    │
│  │                                                 │    │
│  │  Storage (Encrypted)                          │    │
│  │  ├─ chrome.storage.local (encrypted)          │    │
│  │  └─ No sensitive data stored                  │    │
│  │                                                 │    │
│  └────────────────────────────────────────────────┘    │
│                                                          │
│  ╔══════════════════════════════════════════╗          │
│  ║  NO DATA LEAVES THIS BOUNDARY            ║          │
│  ║  • No network requests                   ║          │
│  ║  • No telemetry                          ║          │
│  ║  • No tracking                           ║          │
│  ║  • No external APIs                      ║          │
│  ╚══════════════════════════════════════════╝          │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

---

## Development Workflow

```
┌──────────────┐
│  Developer   │
└──────────────┘
       │
       ▼
┌──────────────┐
│  npm install │
└──────────────┘
       │
       ▼
┌────────────────────┐
│ npm run download-  │
│     models         │
└────────────────────┘
       │
       ▼
┌──────────────┐
│  npm run dev │  ──────┐
└──────────────┘        │
       │                │
       ▼                ▼
┌──────────────┐  ┌────────────┐
│  Vite Dev    │  │  HMR       │
│  Server      │◀─│  (Hot      │
└──────────────┘  │  Reload)   │
       │          └────────────┘
       ▼
┌──────────────┐
│  Chrome      │
│  Extension   │
│  (Dev Mode)  │
└──────────────┘
       │
       ▼
┌──────────────┐
│  Test in     │
│  Browser     │
└──────────────┘
       │
       ▼
┌──────────────┐
│  npm run     │
│  build       │
└──────────────┘
       │
       ▼
┌──────────────┐
│  Production  │
│  Build       │
│  (dist/)     │
└──────────────┘
```

---

**Architecture designed for: Privacy, Performance, Maintainability**
