// Gomoku on 15 x 15: black first, five or more in a row wins, no forbidden moves.
export const SIZE=15
export const WAYS=[[1,0],[0,1],[1,1],[1,-1]]
export const name=i=>'abcdefghijklmno'[i%SIZE]+(Math.floor(i/SIZE)+1)
export const spot=move=>/^[a-o]([1-9]|1[0-5])$/.test(move)?(move.slice(1)-1)*SIZE+move.charCodeAt(0)-97:-1

// The board holds 0 for empty, 1 for black and 2 for white.
export const start=()=>({board:new Uint8Array(SIZE*SIZE),turn:0,count:0,last:-1})

export function result({board,count,last}){
  const mine=board[last]
  for(const [dx,dy] of last<0?[]:WAYS){
    const line=[]
    for(let k=-SIZE;k<=SIZE;k++){
      const x=last%SIZE+dx*k,y=Math.floor(last/SIZE)+dy*k
      if(x<0||y<0||x>=SIZE||y>=SIZE) continue
      if(board[y*SIZE+x]===mine) line.push(name(y*SIZE+x))
      else if(k<0) line.length=0
      else break
    }
    if(line.length>=5) return {winner:mine-1,reason:'five',line}
  }
  return count===SIZE*SIZE?{winner:null,reason:'full'}:null
}

export const moves=state=>result(state)?[]:Array.from(state.board.keys()).filter(i=>!state.board[i]).map(name)

export function play(state,move){
  const i=spot(move)
  if(i<0||state.board[i]||result(state)) throw Error('bad move '+move)
  const board=state.board.slice()
  board[i]=state.turn+1
  return {board,turn:1-state.turn,count:state.count+1,last:i}
}
