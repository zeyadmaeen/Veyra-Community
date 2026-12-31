module.exports=require('node:fs').existsSync(require('node:path').join(__dirname,'runtime','ollama.exe'))?'http://127.0.0.1:11539':'http://127.0.0.1:11434'
