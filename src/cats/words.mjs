// What the studio calls things in Cat Atelier, as [Korean, English] or a function giving that.
export const words = {
  title:['고양이 의상실','Cat Atelier'],studio:['내 고양이들','My cats'],stage:['방','Room'],ready:['주문하신 옷이 완성됐어요!','Your order is ready!'],
  member:i=>[`고양이 ${i}`,`Cat ${i}`],members:['고양이','Cats'],group:i=>[`냥이네 ${i}`,`Cat family ${i}`],count:k=>[`${k}마리`,k>1?`${k} cats`:`${k} cat`],crowd:k=>[`고양이 ${k}마리`,`${k} cats`],
  memberName:['고양이 이름','Cat name'],groupName:['우리 집 이름','Family name'],
  create:['새 고양이 데려오기','Bring in a new cat'],solo:['한 마리','One cat'],opened:['새 방을 열었어요. 이전 고양이들은 내 고양이들에 있어요.','New room ready. Find your other cats in My cats.'],
  together:['다 같이 보기','See everyone'],groupShot:k=>[`고양이 ${k}마리가 모인 방`,`${k} cats in one room`],
  add:['고양이 추가','Add a cat'],joined:['새 고양이가 왔어요!','A new cat moved in!'],formation:['고양이가 두 마리 이상일 때 자리를 고를 수 있어요','Places show with two or more cats'],
  twin:['똑같은 고양이 하나 더','Copy this cat'],match:['이 옷을 모두에게 입히기','Dress everyone in this outfit'],leave:['이 고양이 빼기','Remove this cat'],left:who=>[`${who}, 다음에 또 만나요.`,`${who} left the room.`],
  teamChanged:['다른 창에서 이 방이 바뀌었어요.','This room changed in another tab.'],teamLoaded:['다른 창에서 수정한 방을 불러왔어요.','Loaded the room edited in another tab.'],
  today:['오늘의 의뢰','Today’s order'],picked:['고른 의뢰','Your pick'],chosen:['고른 의뢰','Chosen order'],newDay:([ko,en])=>[`날이 바뀌어 오늘의 의뢰 ‘${ko}’로 돌아왔어요.`,`A new day: back to today’s order, “${en}”.`],
  album:['다른 의뢰를 골라 완성해도 스탬프를 받아요. 오늘의 의뢰는 매일 한국 시간 오전 9시에 바뀌어요.','Pick any order to earn its stamp. Today’s order changes at 00:00 UTC.'],
  groups:['가족','Families'],people:['고양이','Cats'],looks:['옷장','Looks'],find:['가족이나 고양이 이름 검색','Find a family or cat'],
  library:['한 마리로 시작하고 +로 고양이를 더해요. 이 브라우저에만 저장돼요.','Start with one cat, then use + to add more. Saved in this browser only.'],
  onlyHere:['이 창에만 보관한 방은 창을 닫으면 사라져요. 완성에서 링크를 복사하세요.','Some rooms are only in this tab. Copy their links under Finish before closing it.'],
  original:['원본 꾸미기','Edit original'],copyHere:['이 방에 복사','Copy to this room'],copySolo:['새 방으로 복사','Copy to a new room'],toPeople:['고양이로','Cats'],
  full:['지금 방에 다섯 마리가 있어요. 새 방으로 복사할 수 있어요.','This room is full. You can copy to a new room.'],copyTip:['복사한 고양이는 따로 꾸밀 수 있어요.','Copies can be styled separately.'],
  askDelete:['이 방을 삭제할까요?','Delete this room?'],deleted:['방을 삭제했어요.','Room deleted.'],
  deleteFailed:['삭제하지 못했어요. 목록을 확인해 주세요.','Could not delete. Check the room list.'],
  deleteBody:(title,k)=>[`${title} 방과 고양이 ${k}마리를 삭제해요. 옷장에 보관한 룩은 남아요.`,`Remove ${title} and all cats (${k}). Saved looks stay in your closet.`],
  card:['포토카드','Photo card'],poster:['가족사진','Family photo'],paper:['종이인형','Paper doll'],sheet:['고양이 의상실 종이인형','Cat Atelier paper doll'],cut:['배경 없이','Cut-out'],needsTwo:['고양이가 두 마리 이상일 때 만들 수 있어요','Needs two or more cats'],
  guestJoin:['지금 방에 데려오거나 새 방에서 따로 꾸며요.','Bring them into this room or open a new one.'],guestNew:['새 방에서 시작해요. 지금 방도 그대로 남아요.','Start in a new room and keep your current one.'],
  joinHere:['이 방에 데려오기','Add to this room'],startSolo:['새 방에서 시작','Open a new room']
}
