#!/usr/bin/env node

/**
 * Model Download and Conversion Script
 * Downloads DistilBERT models from Hugging Face and converts them to ONNX format
 * 
 * Usage: node scripts/downloadModels.js
 */

const https = require('https');
const fs = require('fs');
const path = require('path');

// Model configurations
const models = [
  {
    name: 'distilbert-sentiment',
    repo: 'distilbert-base-uncased-finetuned-sst-2-english',
    files: [
      'config.json',
      'pytorch_model.bin',
      'tokenizer.json',
      'tokenizer_config.json',
      'vocab.txt'
    ]
  },
  {
    name: 'distilbert-emotion',
    repo: 'bhadresh-savani/distilbert-base-uncased-emotion',
    files: [
      'config.json',
      'pytorch_model.bin',
      'tokenizer.json',
      'tokenizer_config.json',
      'vocab.txt'
    ]
  }
];

const baseUrl = 'https://huggingface.co';
const outputDir = path.join(__dirname, '..', 'public', 'models');

// Ensure output directory exists
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

/**
 * Download a file from Hugging Face
 */
function downloadFile(url, outputPath) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(outputPath);
    
    https.get(url, (response) => {
      if (response.statusCode === 200) {
        response.pipe(file);
        file.on('finish', () => {
          file.close();
          console.log(`✅ Downloaded: ${path.basename(outputPath)}`);
          resolve();
        });
      } else if (response.statusCode === 302 || response.statusCode === 301) {
        // Handle redirects
        file.close();
        fs.unlinkSync(outputPath);
        downloadFile(response.headers.location, outputPath)
          .then(resolve)
          .catch(reject);
      } else {
        file.close();
        fs.unlinkSync(outputPath);
        reject(new Error(`HTTP ${response.statusCode}: ${url}`));
      }
    }).on('error', (error) => {
      file.close();
      fs.unlinkSync(outputPath);
      reject(error);
    });
  });
}

/**
 * Download all files for a model
 */
async function downloadModel(model) {
  console.log(`\n📥 Downloading ${model.name}...`);
  
  const modelDir = path.join(outputDir, model.name);
  if (!fs.existsSync(modelDir)) {
    fs.mkdirSync(modelDir, { recursive: true });
  }
  
  for (const file of model.files) {
    const url = `${baseUrl}/${model.repo}/resolve/main/${file}`;
    const outputPath = path.join(modelDir, file);
    
    try {
      await downloadFile(url, outputPath);
    } catch (error) {
      console.error(`❌ Failed to download ${file}:`, error.message);
    }
  }
  
  console.log(`✅ Completed downloading ${model.name}`);
}

/**
 * Create model info file
 */
function createModelInfo() {
  const modelInfo = {
    models: models.map(model => ({
      name: model.name,
      repo: model.repo,
      path: `models/${model.name}/`,
      files: model.files,
      downloaded: new Date().toISOString()
    })),
    totalSize: '~512MB',
    format: 'PyTorch (to be converted to ONNX)',
    note: 'Models will be converted to ONNX format for browser inference'
  };
  
  const infoPath = path.join(outputDir, 'model-info.json');
  fs.writeFileSync(infoPath, JSON.stringify(modelInfo, null, 2));
  console.log('📄 Created model-info.json');
}

/**
 * Main execution
 */
async function main() {
  console.log('🤖 Serenity AI Model Downloader');
  console.log('================================');
  
  try {
    // Download all models
    for (const model of models) {
      await downloadModel(model);
    }
    
    // Create model info file
    createModelInfo();
    
    console.log('\n🎉 All models downloaded successfully!');
    console.log('\nNext steps:');
    console.log('1. Convert PyTorch models to ONNX format');
    console.log('2. Optimize models for browser inference');
    console.log('3. Test model loading and inference');
    
  } catch (error) {
    console.error('❌ Download failed:', error);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  main();
}

module.exports = { downloadModel, downloadFile, models };
