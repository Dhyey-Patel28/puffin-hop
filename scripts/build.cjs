// Joins the engine files into one browser script. They share a scope, so order matters.
const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),source=path.join(root,'src/engine');
const order=['art','steering','rules','long-swim','courses','save','tilt','audio','title','menus','hud','ocean','scene'];
const body=order.map(name=>'/* '+name+' */\n'+fs.readFileSync(path.join(source,name+'.js'),'utf8').replaceAll('\r','')).join('\n');
const script='window.mountTides=function(cvs,bridge){\n'+body+'\nreturn tidesAPI()\n};\n';
new Function(script);
fs.writeFileSync(path.join(root,'public/tides.js'),script);
console.log('Built public/tides.js, '+Math.round(script.length/1024)+' KB');
