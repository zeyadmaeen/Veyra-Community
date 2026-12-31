require('node:child_process').spawn(require('electron'),['desktop.cjs'],{cwd:__dirname,stdio:'inherit',env:{...process.env,VEYRA_NODE:process.execPath}})
