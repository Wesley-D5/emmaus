import {CHAPTERS,BOOKS} from '../../assets/js/lib/ref.js';
import {discover} from '../../assets/js/lib/discovery.js';
const args=process.argv.slice(2);
for(const {b,c} of CHAPTERS){
  if(args.length&&!args.includes(BOOKS[b].id))continue;
  const d=await discover(b,c);
  if(!d)throw Error('Missing question for '+BOOKS[b].id+' '+c);
  console.log(JSON.stringify({tr:'lessons',id:'discover-'+d.id,ch:c,label:d.title,lines:d.lines,key:d.key}));
}
