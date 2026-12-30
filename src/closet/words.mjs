// What the studio calls things in Debut Closet, as [Korean, English] or a function giving that.
export const words = {
  title:['데뷔 옷장','Debut Closet'],studio:['내 작업실','Studio'],stage:['무대','Stage'],ready:['무대 준비 완료!','Ready for the stage!'],
  member:i=>[`멤버 ${i}`,`Member ${i}`],members:['멤버','Members'],group:i=>[`그룹 ${i}`,`Group ${i}`],count:k=>[`${k}명`,`${k} members`],crowd:k=>[`멤버 ${k}명`,`${k} members`],
  memberName:['멤버 이름','Member name'],groupName:['그룹 이름','Group name'],
  create:['새 인물 만들기','Create a solo'],solo:['솔로','Solo'],opened:['새 무대를 열었어요. 이전 팀은 내 작업실에 있어요.','New stage ready. Find your other teams in Studio.'],
  together:['단체로 보기','See the group'],groupShot:k=>[`멤버 ${k}명의 단체 무대`,`Group of ${k} on stage`],
  add:['멤버 추가','Add a member'],joined:['새 멤버가 왔어요!','A new member joined!'],formation:['멤버가 두 명 이상일 때 대형이 보여요','A formation shows with two or more members'],
  twin:['똑같은 멤버 하나 더','Copy this member'],match:['이 옷을 모두에게 입히기','Dress everyone in this outfit'],leave:['이 멤버 빼기','Remove this member'],left:who=>[`${who} 님을 뺐어요.`,`${who} left the group.`],
  teamChanged:['다른 창에서 팀이 바뀌었어요.','This team changed in another tab.'],teamLoaded:['다른 창에서 수정한 팀을 불러왔어요.','Loaded the team edited in another tab.'],
  today:['오늘의 컨셉','Today’s concept'],picked:['고른 컨셉','Your pick'],chosen:['고른 컨셉','Chosen concept'],newDay:([ko,en])=>[`날이 바뀌어 오늘의 컨셉 ‘${ko}’로 돌아왔어요.`,`A new day: back to today’s concept, “${en}”.`],
  album:['다른 컨셉을 골라 도전해도 스탬프를 받아요. 오늘의 컨셉은 매일 한국 시간 오전 9시에 바뀌어요.','Pick any concept to earn its stamp. Today’s concept changes at 00:00 UTC.'],
  groups:['그룹','Groups'],people:['인물','People'],looks:['옷장','Looks'],find:['그룹이나 멤버 이름 검색','Find a group or member'],
  library:['솔로로 시작하고 +로 멤버를 더해요. 이 브라우저에만 저장돼요.','Start solo, then use + to add members. Saved in this browser only.'],
  onlyHere:['이 창에만 보관한 팀은 창을 닫으면 사라져요. 완성에서 링크를 복사하세요.','Some teams are only in this tab. Copy their links under Finish before closing it.'],
  original:['원본 꾸미기','Edit original'],copyHere:['이 팀에 복사','Copy to this team'],copySolo:['솔로로 복사','Copy as solo'],toPeople:['인물로','People'],
  full:['지금 팀은 다섯 명이에요. 솔로로 복사할 수 있어요.','This group is full. You can copy as solo.'],copyTip:['복사한 인물은 따로 꾸밀 수 있어요.','Copies can be styled separately.'],
  askDelete:['이 팀을 삭제할까요?','Delete this group?'],deleted:['팀을 삭제했어요.','Group deleted.'],
  deleteFailed:['삭제하지 못했어요. 목록을 확인해 주세요.','Could not delete. Check the group list.'],
  deleteBody:(title,k)=>[`${title} 무대와 멤버 ${k}명을 삭제해요. 옷장에 보관한 룩은 남아요.`,`Remove ${title} and all members (${k}). Saved looks stay in your closet.`],
  card:['포토카드','Photo card'],poster:['단체 포스터','Group poster'],paper:['종이인형','Paper doll'],sheet:['데뷔 옷장 종이인형','Debut Closet paper doll'],cut:['배경 없이','Cut-out'],needsTwo:['멤버가 두 명 이상일 때 만들 수 있어요','Needs two or more members'],
  guestJoin:['현재 그룹에 추가하거나 솔로로 따로 꾸며요.','Add to this group or start a solo.'],guestNew:['새 무대에서 시작해요. 지금 팀도 그대로 남아요.','Start a new stage and keep your current team.'],
  joinHere:['이 팀에 추가','Add to group'],startSolo:['솔로로 시작','Start solo']
}
