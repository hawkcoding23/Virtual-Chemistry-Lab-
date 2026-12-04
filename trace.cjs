const fs=require("fs");
const src=fs.readFileSync("src/components/ui/PreparationPanel.jsx","utf8");
const lines=src.split("\n");
let stack=[];
for(let i=99;i<lines.length;i++){
  const line=lines[i];
  const cleaned=line.replace(/\{[^}]*\}/g,"{}").replace(/`[^`]*`/g,"``");
  const re=/<\/?([A-Za-z][A-Za-z0-9.]*)([^>]*?)(\/?)>/g;
  let m;
  while((m=re.exec(cleaned))){
    const full=m[0]; const name=m[1]; const selfClose=m[3]==="/";
    if(full.startsWith("</")){
      const top=stack.pop();
      if(top!==name) console.log("MISMATCH line",i+1,"close",name,"top",top,"|",JSON.stringify(line.trim().slice(0,70)));
    } else if(!selfClose){
      stack.push(name);
    }
  }
}
console.log("FINAL stack:",stack.join(">"));