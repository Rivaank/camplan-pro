/**
 * CamPlan Pro — First-time Setup Script
 * Run once: node setup.js
 * Downloads all vendor libraries so the app works 100% offline after this.
 */

const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const VENDOR_DIR = path.join(__dirname, 'vendor');

const LIBS = [
    {
        name: 'pdfjs.js',
        url: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',
        desc: 'PDF.js (renderer)'
    },
    {
        name: 'pdfjs-worker.js',
        url: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js',
        desc: 'PDF.js (worker)'
    },
    {
        name: 'jspdf.js',
        url: 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
        desc: 'jsPDF (export)'
    },
    {
        name: 'tailwind.js',
        url: 'https://cdn.tailwindcss.com',
        desc: 'Tailwind CSS'
    }
];

function download(url, dest) {
    return new Promise((resolve, reject) => {
        const file = fs.createWriteStream(dest);
        const protocol = url.startsWith('https') ? https : http;
        
        const request = protocol.get(url, (response) => {
            // Follow redirects
            if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
                file.close();
                if (fs.existsSync(dest)) fs.unlinkSync(dest);
                const redirectUrl = new URL(response.headers.location, url).href;
                return download(redirectUrl, dest).then(resolve).catch(reject);
            }
            if (response.statusCode !== 200) {
                file.close();
                reject(new Error(`HTTP ${response.statusCode} for ${url}`));
                return;
            }
            response.pipe(file);
            file.on('finish', () => { file.close(); resolve(); });
        });
        request.on('error', (err) => { file.close(); if (fs.existsSync(dest)) fs.unlinkSync(dest); reject(err); });
        file.on('error', (err) => { file.close(); if (fs.existsSync(dest)) fs.unlinkSync(dest); reject(err); });
    });
}

async function main() {
    console.log('\n🎯 CamPlan Pro — Setup\n' + '='.repeat(40));
    
    // 1. Create vendor dir
    if (!fs.existsSync(VENDOR_DIR)) {
        fs.mkdirSync(VENDOR_DIR, { recursive: true });
        console.log('✓ Created vendor/ directory');
    }

    // 2. Download vendor libraries
    console.log('\n📦 Downloading libraries (one-time, for offline use)...\n');
    
    for (const lib of LIBS) {
        const dest = path.join(VENDOR_DIR, lib.name);
        if (fs.existsSync(dest) && fs.statSync(dest).size > 1000) {
            console.log(`  ✓ ${lib.desc} — already present`);
            continue;
        }
        process.stdout.write(`  ↓ ${lib.desc}... `);
        try {
            await download(lib.url, dest);
            const sizeKB = Math.round(fs.statSync(dest).size / 1024);
            console.log(`done (${sizeKB}KB)`);
        } catch (err) {
            console.log(`FAILED\n    Error: ${err.message}`);
            console.log('    ⚠️  You can retry with: node setup.js');
        }
    }

    // 3. Install npm deps (Electron)
    console.log('\n⚡ Installing Electron...\n');
    try {
        execSync('npm install', { stdio: 'inherit', cwd: __dirname });
        console.log('\n✓ npm install complete');
    } catch (err) {
        console.error('\n⚠️  npm install failed. Try running it manually: npm install');
    }

    console.log('\n' + '='.repeat(40));
    console.log('✅ Setup complete! Start the app with:\n');
    console.log('   npm start\n');
}

main().catch(console.error);
