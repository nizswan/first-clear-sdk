// Export in a temporary project copy. No editor metadata or signing settings enter the zip.
import {execFileSync} from 'node:child_process'
import {existsSync,cpSync,copyFileSync,mkdtempSync,readFileSync,writeFileSync,rmSync,mkdirSync,readdirSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {tmpdir} from 'node:os'

export function godot(root) {
 const bin=process.env.GODOT||'godot',temp=mkdtempSync(join(tmpdir(),'fc-godot-'))
 try{
  const project=join(temp,'source'),out=join(temp,'web')
  mkdirSync(out)
  cpSync(root,project,{recursive:true,filter:p=>!/[\\/]\.(godot|git|env)|export_credentials/.test(p)})
  const preset=readFileSync(join(project,'export_presets.cfg'),'utf8')
  if(process.env.GODOT_WEB_TEMPLATE){
   writeFileSync(join(project,'export_presets.cfg'),preset.replace('custom_template/release=""',()=> 'custom_template/release='+JSON.stringify(resolve(process.env.GODOT_WEB_TEMPLATE))))
  }
  const run=(...args)=>execFileSync(bin,['--headless','--path',project,...args],{stdio:'inherit',timeout:120000})
  run('--import')
  const notice=join(temp,'notices.gd')
  writeFileSync(notice,`extends SceneTree
func _init():
    var file = FileAccess.open(OS.get_cmdline_user_args()[0], FileAccess.WRITE)
    file.store_string(JSON.stringify({"Godot": Engine.get_license_text(), "copyright": Engine.get_copyright_info(), "licenses": Engine.get_license_info()}, "  "))
    file.close()
    quit()
`)
  run('--script',notice,'--',join(out,'notices.json'))
  run('--export-release','Web',join(out,'index.html'))
  const html=readFileSync(join(out,'index.html'),'utf8')
  const config=JSON.parse(html.match(/const GODOT_CONFIG = (.+);/)?.[1]||'null')
  if(config?.executable!=='index'||!html.includes('const GODOT_THREADS_ENABLED = false'))throw Error('Use the single-threaded Web preset and stock HTML shell')
  rmSync('dist',{force:true,recursive:true})
  mkdirSync('dist')
  for(const name of readdirSync(out))if(/^index(?:\.audio(?:\.position)?\.worklet)?\.(?:js|wasm|pck)$/.test(name))copyFileSync(join(out,name),join('dist',name))
  copyFileSync(join(out,'notices.json'),'dist/notices.json')
  copyFileSync('sdk.js','dist/sdk.js')
  copyFileSync('scripts/godot.html','dist/index.html')
  const sound=existsSync(join(project,'fc-audio.js'))
  if(sound)copyFileSync(join(project,'fc-audio.js'),'dist/fc-audio.js')
  writeFileSync('dist/boot.js',`import './sdk.js'
${sound?"import './fc-audio.js'":""}
const canvas=document.querySelector('canvas'), status=document.querySelector('output')
const engine=new Engine({... ${JSON.stringify(config)},canvas,args:["--audio-driver","Dummy"],persistentPaths:[],canvasResizePolicy:2,focusCanvas:false})
engine.startGame({onProgress:(done,total)=>{if(total)status.textContent='Loading '+Math.floor(done*100/total)+'%'}})
 .then(()=>{status.remove()}).catch(err=>{status.textContent='WebGL 2 is required.'; console.error(err)})
`)
 }finally{rmSync(temp,{recursive:true,force:true})}
}
