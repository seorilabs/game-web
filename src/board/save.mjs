// One entry per game: settings, the game in progress as its moves, and wins, draws and losses by level.
export const key=game=>'seori:board:v1:'+game
const whole=(n,below=Infinity)=>Number.isSafeInteger(n)&&n>=0&&n<below
const plain=value=>value&&typeof value==='object'&&!Array.isArray(value)?value:{}

export const replay=(rules,{options,moves})=>moves.reduce(rules.play,rules.start(options))

// sizes: how many choices each setting has, for example {foe:4,side:3}.
export function openSave(game,storage,rules,sizes){
  const save={settings:{},game:null,record:null,blocked:false,choose,keep,count}

  function read(){
    let data={}
    try { const raw=storage().getItem(key(game)); try { data=plain(JSON.parse(raw)) } catch { /* Start over. */ } }
    catch { save.blocked=true; return null }
    return data
  }
  const settings=data=>Object.fromEntries(Object.keys(sizes).filter(k=>whole(plain(data.settings)[k],sizes[k])).map(k=>[k,data.settings[k]]))
  const record=data=>[0,1,2].map(i=>{ const row=data.record?.[i]; return Array.isArray(row)&&row.length===3&&row.every(n=>whole(n))?row:[0,0,0] })
  function round({game}){
    try { return whole(game.foe,4)&&whole(game.side,2)&&Array.isArray(game.moves)&&!rules.result(replay(rules,game))?game:null }
    catch { return null }
  }
  // Another tab may have saved since, so every change starts from what is stored now.
  function write(change){
    change(save)
    if(save.blocked) return
    const data=read()
    if(!data) return
    const now={settings:settings(data),game:data.game??null,record:record(data)}
    change(now)
    save.record=now.record
    try { storage().setItem(key(game),JSON.stringify(now)) } catch { save.blocked=true }
  }
  function choose(more){ write(to=>{ to.settings={...to.settings,...more} }) }
  function keep(game){ write(to=>{ to.game=game }) }
  function count(foe,outcome){ write(to=>{ to.record=to.record.map((row,i)=>i===foe?row.map((n,j)=>n+(j===outcome)):row) }) }

  const data=read()??{}
  Object.assign(save,{settings:settings(data),game:round(data),record:record(data)})
  return save
}
