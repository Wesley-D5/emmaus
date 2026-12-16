// Validate the study links without sending browsers to outside publishers.
import assert from 'node:assert/strict';
import {COURSE_IDS,loadAllCourses} from '../assets/js/content/courses/index.js';
import {courseSources} from '../assets/js/content/course-sources.js';

const courses=await loadAllCourses();
assert.deepEqual(courses.map(c=>c.id),COURSE_IDS);
assert.deepEqual(Object.keys(courseSources).sort(),[...COURSE_IDS].sort(),'Reading list coverage');
let groups=0,links=0;
const unique=new Set();
for(const {id,title} of courses){
  const src=courseSources[id];
  assert.equal(src.title,title,'Check the title for '+id);
  assert(src.rows.length,id);
  const seen=new Set();
  for(const [topic,items] of src.rows){
    assert(topic.trim()&&items.length,id);
    for(const [label,href] of items){
      const url=new URL(href);
      assert(!/\s|https?:.*https?:/i.test(href),'Check URL '+href);
      assert(label.trim()&&url.protocol==='https:'&&!url.username&&!url.password,href);
      assert(!seen.has(href),'Repeated link in '+id+' · '+href);
      seen.add(href);
      links++;
      unique.add(href);
    }
    groups++;
  }
}
console.log(courses.length+' courses · '+groups+' reading topics · '+links+' citations · '+unique.size+' different sources');
