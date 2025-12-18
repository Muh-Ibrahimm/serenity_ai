# Serenity AI - Setup Checklist

## ✅ Quick Start Checklist

### 1. Prerequisites
- [ ] Node.js 18+ installed (check: `node --version`)
- [ ] npm installed (check: `npm --version`)
- [ ] Chrome browser installed (latest version)
- [ ] Git installed (optional, for cloning)

### 2. Installation Steps

```bash
# 1. Navigate to project directory
cd "D:\serenity ai"

# 2. Install dependencies (if not already done)
npm install

# 3. Build the extension
npm run build

# 4. Verify build output
# Check that dist/ folder contains:
#   - manifest.json
#   - popup.html
#   - background.js
#   - contentScript.js
#   - icons/ folder
#   - assets/ folder
```

### 3. Load Extension in Chrome

- [ ] Open Chrome browser
- [ ] Navigate to `chrome://extensions/`
- [ ] Enable "Developer mode" (toggle in top-right corner)
- [ ] Click "Load unpacked" button
- [ ] **Important**: Select the `D:\serenity ai\dist` folder (NOT the root folder)
- [ ] Extension should appear with name "Serenity AI - Emotional Wellness Tracker"
- [ ] Verify extension icon appears in Chrome toolbar

### 4. First Launch

- [ ] Click the extension icon in Chrome toolbar
- [ ] Grant consent for emotion detection
- [ ] (Optional) Configure settings:
  - [ ] Enable/disable auto-detection
  - [ ] Set up website whitelist/blacklist
  - [ ] Choose theme (light/dark)

### 5. Test Basic Features

- [ ] **Manual Mood Logging**: 
  - Click extension icon
  - Select a mood
  - Add a note (optional)
  - Verify entry appears in history

- [ ] **Automatic Detection**:
  - Visit a website with text input (e.g., Twitter, Gmail)
  - Type an emotional message (e.g., "I'm feeling really happy today!")
  - Wait 2-3 seconds after typing
  - Check for notification in bottom-right corner

- [ ] **Dashboard**:
  - Click extension icon
  - Navigate to "Dashboard" tab
  - Verify mood chart displays
  - Check calendar view shows entries
  - View mood distribution

- [ ] **Settings**:
  - Open Settings page
  - Test pause/resume detection
  - Try exporting data
  - Check AI performance metrics

### 6. AI Model Status

The extension uses lightweight regex-based detection by default for instant feedback. Full AI models are optional:

- [ ] **Sentiment Model**: DistilBERT SST-2 (~67MB)
  - Status: Lazy-loaded (downloads on first analysis)
  - Fallback: Regex-based detection

- [ ] **Emotion Model**: DistilBERT Emotion (~67MB)
  - Status: Lazy-loaded (downloads on first analysis)
  - Fallback: Regex-based detection

**Note**: Models download automatically on first use. First analysis may take 2-3 seconds. Subsequent analyses are cached and instant.

## 🐛 Troubleshooting

### Extension Won't Load

**Problem**: "Manifest file is missing or unreadable"

**Solution**: Make sure you selected the `dist` folder, not the root project folder.

```
✅ Correct: D:\serenity ai\dist
❌ Wrong:   D:\serenity ai
```

### Build Errors

**Problem**: `npm run build` fails

**Solutions**:
1. Clear node_modules and reinstall:
   ```bash
   Remove-Item -Recurse -Force node_modules
   npm install
   ```

2. Clear build cache:
   ```bash
   Remove-Item -Recurse -Force dist
   npm run build
   ```

### No Notifications Appearing

**Problem**: Typing text doesn't trigger emotion detection

**Solutions**:
1. Check if detection is enabled: Open popup → Settings → Verify "Enable Emotion Detection" is ON
2. Check website permissions: Some sites may be blocked (check whitelist/blacklist)
3. Wait 2-3 seconds after typing: Detection is debounced to avoid UI blocking

### Slow Performance

**Problem**: Extension feels sluggish

**Solutions**:
1. Clear cache: Settings → Clear Data
2. Reduce detection frequency: Settings → Adjust detection delay
3. Disable AI models: Settings → Use regex fallback only

### Data Not Persisting

**Problem**: Mood history disappears after closing Chrome

**Solutions**:
1. Check Chrome sync is enabled
2. Verify storage permissions are granted
3. Check Chrome storage quota: `chrome://extensions/` → Extension details → Storage

## 📊 Verification Checklist

Run these tests to ensure everything works:

### Core Functionality
- [ ] Extension loads without errors
- [ ] Popup opens and displays correctly
- [ ] Manual mood logging works
- [ ] Dashboard shows mood history
- [ ] Charts and calendar render properly
- [ ] Settings save and persist

### AI Features
- [ ] Sentiment detection works (type positive/negative text)
- [ ] Emotion detection works (type emotional text)
- [ ] Notifications appear after typing
- [ ] AI confidence scores display
- [ ] Cache improves performance on repeated text

### Privacy Features
- [ ] No network requests during analysis (check DevTools Network tab)
- [ ] Data exports to JSON
- [ ] Data can be cleared completely
- [ ] Pause/resume detection works

### UI/UX
- [ ] Theme toggle works (light/dark)
- [ ] Responsive design adapts to window size
- [ ] Smooth animations and transitions
- [ ] No console errors (check DevTools Console)

## 🎯 Success Criteria

Your extension is working correctly if:

✅ Extension loads in Chrome without errors  
✅ Popup interface is responsive and functional  
✅ Mood logging stores entries persistently  
✅ Dashboard visualizes mood trends with charts  
✅ Text analysis triggers notifications  
✅ Settings persist across sessions  
✅ No data leaves the device (check Network tab)  

## 📚 Next Steps

Once setup is complete:

1. **Read the Documentation**:
   - [README.md](./README.md) - Full project overview
   - [ARCHITECTURE.md](./ARCHITECTURE.md) - System design
   - [AI_INFERENCE_README.md](./AI_INFERENCE_README.md) - AI system details

2. **Customize Settings**:
   - Configure website whitelist/blacklist
   - Adjust notification frequency
   - Set wellness reminders

3. **Start Tracking**:
   - Use the extension daily
   - Log moods manually or let auto-detection work
   - Review weekly trends in dashboard

4. **Privacy Check**:
   - Open Chrome DevTools (F12)
   - Go to Network tab
   - Type emotional text
   - Verify: **NO network requests during analysis**

## 🆘 Getting Help

If you encounter issues:

1. **Check Console**: Open DevTools → Console tab for error messages
2. **Check Network**: DevTools → Network tab to verify no data leaks
3. **Check Storage**: `chrome://extensions/` → Extension → Storage
4. **Reinstall**: Remove extension and reload from `dist` folder
5. **Rebuild**: Run `npm run build` again

## 📝 Development Mode

For developers making changes:

```bash
# Start dev server with hot reload
npm run dev

# In another terminal, watch for changes
npm run build -- --watch

# Load extension from dist/ folder
# Reload extension after each build
```

**Note**: You must reload the extension in Chrome after each build (`chrome://extensions/` → Reload button).

---

**🎉 You're all set! Enjoy using Serenity AI for your mental wellness journey.**
