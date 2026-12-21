import fs from 'fs';

if (fs.existsSync('test-results')) {
    fs.rmSync('test-results', {
        recursive: true,
        force: true
    });
}

console.log('test-results cleaned.');