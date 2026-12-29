import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,readFileSync,rmSync,existsSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {build} from '../scripts/build.mjs'

test('Amberwatch ships its full pack, WebGL engine and audio without loading them on entry',t=>{
  const folder=mkdtempSync(join(tmpdir(),'arcade-amberwatch-'))
  t.after(()=>rmSync(folder,{recursive:true,force:true}))
  build(folder)
  const text=file=>readFileSync(join(folder,file),'utf8')
  const bytes=ext=>readFileSync(join(folder,'assets/amberwatch/amberwatch.'+ext))
  for(const lang of ['','ko/']){
    assert.match(text(lang+'index.html'),/<a class="feature" href="play\/amberwatch\/">/)
    const page=text(lang+'play/amberwatch/index.html')
    assert.match(page,/src="\/src\/amberwatch\/game.mjs"/)
    assert.doesNotMatch(page,/src="[^"]*amberwatch\.(js|wasm|pck)"/)
  }
  assert.equal(bytes('pck').toString('ascii',0,4),'GDPC')
  assert.equal(bytes('wasm').toString('hex',0,8),'0061736d01000000')
  assert.match(bytes('js').toString(),/startGame:/)
  for(const file of ['audio.worklet.js','audio.position.worklet.js']){
    assert.match(bytes(file).toString(),/registerProcessor/)
  }
  assert.match(text('assets/amberwatch/licenses.txt'),/Godot Engine 4.7.2/)
  assert.ok(!existsSync(join(folder,'vendor')))
})
