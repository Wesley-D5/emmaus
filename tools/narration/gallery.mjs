import {BOOKS} from '../../assets/js/lib/books.js';
import {galleryAlbums} from '../../assets/js/lib/gallery-script.js';
const wanted=process.argv.slice(2);
for(const book of BOOKS){
  if(wanted.length&&!wanted.includes(book.id))continue;
  for(const album of galleryAlbums(book))console.log(JSON.stringify(album));
}
