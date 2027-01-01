import test from 'node:test';
import assert from 'node:assert/strict';
import {courseDraft,isCourses} from '../src/course-import.js';
test('OCR-01 liste française : titres, puces, sauts de lignes et quantités',()=>{
 assert.deepEqual(courseDraft('LISTE DE COURSES\n\n- 2 bouteilles de lait\r\n• 6 œufs\n☐ Pain\n1. Beurre\n1,5 kg de pommes').items,['2 bouteilles de lait','6 œufs','Pain','Beurre','1,5 kg de pommes']);
});
test('OCR-02 doublons en cours ignorés, articles terminés réimportables',()=>{
 const existing=[{title:'Épinards',list:'courses',done:false},{title:'Pain',list:'Courses',done:true},{title:'Lait',list:'Maison',done:false}];
 assert.deepEqual(courseDraft('EPINARDS\nPain\n pain \nLait\n2 lait',existing),{items:['Pain','Lait','2 lait'],duplicates:2});assert(isCourses(' COURSES '));
});
test('OCR-03 lignes vides, limites et texte saisi sans transformation destructive',()=>{
 assert.deepEqual(courseDraft('  \nCourses :'),{items:[],duplicates:0});
 assert.throws(()=>courseDraft('x'.repeat(201)),/200 caractères/);
 assert.throws(()=>courseDraft(Array.from({length:101},(_,i)=>'Article '+i).join('\n')),/100 nouveaux/);
 assert.deepEqual(courseDraft('2 x <produit>\na & b').items,['2 x <produit>','a & b']);
});
