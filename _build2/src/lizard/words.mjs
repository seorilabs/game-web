// What Lizard Closet calls the animals on stage and the families they form.
export const WORDS={
  title:['도마뱀 옷장','Lizard Closet'],paper:['도마뱀 옷장 종이인형','Lizard Closet paper doll'],ready:['외출 준비 완료!','Ready to head out!'],
  studio:['내 작업실','Studio'],stage:['무대','Stage'],today:['오늘의 컨셉','Today’s concept'],picked:['고른 컨셉','Your pick'],chosen:['고른 컨셉','Chosen concept'],
  newDay:(ko,en)=>[`날이 바뀌어 오늘의 컨셉 ‘${ko}’로 돌아왔어요.`,`A new day: back to today’s concept, “${en}”.`],
  album:['다른 컨셉을 골라 도전해도 스탬프를 받아요. 오늘의 컨셉은 매일 한국 시간 오전 9시에 바뀌어요.','Pick any concept to earn its stamp. Today’s concept changes at 00:00 UTC.'],
  member:i=>[`도마뱀 ${i}`,`Lizard ${i}`],group:i=>[`가족 ${i}`,`Family ${i}`],members:['도마뱀','Lizards'],groups:['가족','Families'],people:['도마뱀','Lizards'],
  solo:['한 마리','Just one'],fresh:['새 무대','New'],count:n=>[n+'마리',n+' lizards'],guests:n=>[`도마뱀 ${n}마리`,`${n} lizards`],memberName:['도마뱀 이름','Lizard name'],groupName:['가족 이름','Family name'],
  create:['새 도마뱀 만들기','Start a new lizard'],add:['도마뱀 추가','Add a lizard'],added:['새 식구가 왔어요!','A new lizard joined!'],
  seeGroup:['다 함께 보기','See the family'],stageOf:n=>[`도마뱀 ${n}마리가 함께 있는 모습`,`Family of ${n} together`],formation:['두 마리 이상일 때 대형이 보여요','A formation shows with two or more lizards'],
  copyMember:['똑같은 도마뱀 하나 더','Copy this lizard'],removeMember:['이 도마뱀 빼기','Remove this lizard'],removed:who=>[`${who}, 잘 가요!`,`Goodbye, ${who}!`],
  newStage:['새 도마뱀이 왔어요. 이전 가족은 내 작업실에 있어요.','A new lizard is here. Find your other families in Studio.'],
  changedElsewhere:['다른 창에서 가족이 바뀌었어요.','This family changed in another tab.'],loadedElsewhere:['다른 창에서 수정한 가족을 불러왔어요.','Loaded the family edited in another tab.'],
  find:['가족이나 도마뱀 이름 검색','Find a family or lizard'],
  onlyHere:['이 창에만 보관한 가족은 창을 닫으면 사라져요. 완성에서 링크를 복사하세요.','Some families are only in this tab. Copy their links under Finish before closing it.'],
  savedHere:['한 마리로 시작하고 +로 식구를 더해요. 이 브라우저에만 저장돼요.','Start with one, then use + to add more. Saved in this browser only.'],
  copyHere:['이 가족에 복사','Copy to this family'],copySolo:['따로 복사','Copy on its own'],backToPeople:['도마뱀으로','Lizards'],
  full:['지금 가족은 다섯 마리예요. 따로 복사할 수 있어요.','This family is full. You can copy it on its own.'],copies:['복사한 도마뱀은 따로 꾸밀 수 있어요.','Copies can be styled separately.'],
  deleteAsk:['이 가족을 삭제할까요?','Delete this family?'],deleteWhat:(title,n)=>[title+' 무대와 도마뱀 '+n+'마리를 삭제해요. 옷장에 보관한 룩은 남아요.','Remove '+title+' and every lizard in it ('+n+'). Saved looks stay in your closet.'],
  deleted:['가족을 삭제했어요.','Family deleted.'],notDeleted:['삭제하지 못했어요. 목록을 확인해 주세요.','Could not delete. Check the family list.'],
  poster:['가족 포스터','Family poster'],posterNeeds:['두 마리 이상일 때 만들 수 있어요','Needs two or more lizards'],
  joinHow:['현재 가족에 추가하거나 따로 꾸며요.','Add to this family or style it on its own.'],newHow:['새 무대에서 시작해요. 지금 가족도 그대로 남아요.','Start a new stage and keep your current family.'],
  join:['이 가족에 추가','Add to family'],startSolo:['따로 꾸미기','Start on its own']
}
