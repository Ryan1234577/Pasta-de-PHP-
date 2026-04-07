const fs = require('fs');

function saveStringToJson(filePath, content) {
    const jsonData = {
        example: content
    };

    // stringify 会自动处理换行、引号、反斜杠转义
    fs.writeFileSync(filePath, JSON.stringify(jsonData, null, 2), 'utf-8');

    console.log(`✅ 写入完成：${filePath}`);
}

const content = fs.readFileSync('temp.js', 'utf-8');
saveStringToJson('temp.json', content);
