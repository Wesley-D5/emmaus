// A content note never marks a lesson complete. The preference applies only
// to the handoff between recordings, not to an explicit Listen action.
import {h} from './dom.js';
import {settings,setSetting} from './store.js';

export function afterNote(course,id) {
  const start=course.lessons.findIndex(l=>l.id===id);
  if(start<0)return null;
  return course.lessons.slice(start+1).find(l=>!course.care?.[l.id])||null;
}

export function nextRecording(course,next) {
  if(!next||!course.care?.[next.id]||settings.lessonCare==='play')return next;
  return settings.lessonCare==='skip'?afterNote(course,next.id):null;
}

export function careSetting(course) {
  if(!course.care)return null;
  const select=h('select',{'aria-label':'When continuous play reaches a lesson with a content note'},
    h('option',{value:'pause'},'Pause before these lessons'),
    h('option',{value:'skip'},'Skip these lessons'),
    h('option',{value:'play'},'Play every lesson'));
  select.value=settings.lessonCare||'pause';
  select.onchange=()=>setSetting('lessonCare',select.value);
  const nums=course.lessons.flatMap((l,i)=>course.care[l.id]?[i+1]:[]);
  return h('div.school-care',
    h('label',h('b','Continuous play'),h('span','Content notes appear on lessons '+new Intl.ListFormat('en').format(nums.map(String))+'.'),select),
    h('small','Applies to courses on this device. You can always open a skipped lesson yourself.'));
}
