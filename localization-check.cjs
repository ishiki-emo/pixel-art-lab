const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const tsv=fs.readFileSync(__dirname+'/localization-en.tsv','utf8'),context=vm.createContext({LOCALIZATION_EN_TSV:tsv});
vm.runInContext(fs.readFileSync(__dirname+'/localization.js','utf8'),context);
const t=(s,lang='en')=>context.PixelI18n.translate(s,lang),seen=new Map();
for(const line of tsv.trim().split(/\r?\n/)){
 const tab=line.indexOf('\t');assert(tab>0,'Invalid dictionary entry: '+line);const ja=line.slice(0,tab),en=line.slice(tab+1).replace(/\\u0020/g,' ');
 assert(en.length>0);assert(!/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(en),'Untranslated entry: '+ja);
 if(seen.has(ja))assert.equal(seen.get(ja),en,'Conflicting translation: '+ja);seen.set(ja,en);
 assert.equal(t(ja),en);assert.equal(t(ja,'ja'),ja);
}
assert.equal(t('ドット絵比較ラボ'),'Pixel Art Lab');assert.equal(t('1手進める'),'Next step');
assert.equal(t('0 / 2,325 手'),'0 / 2,325 steps');
assert.equal(t('PNG・JPEG・WebP・BMPの画像を選んでください。'),'Choose a PNG, JPEG, WebP or BMP image.');
for(const label of ['現在の仕上がり','線で表す','柔らかく','輪郭を検討','目・口の関係も整える','画像や条件が変わったため録画を中止しました。'])assert(!/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(t(label)));
const data={id:'sprite',pattern:'bayer',title:'小キャラ'};t(data.title);assert.equal(data.id,'sprite');assert.equal(data.pattern,'bayer');assert.equal(data.title,'小キャラ');
assert.equal(t('640x480 / RGB333 / R34'),'640x480 / RGB333 / R34');
console.log('PASS: '+seen.size+' English translations, dictionary consistency, Japanese identity, dynamic counters and stable processing identifiers.');
