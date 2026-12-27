import assert from 'node:assert/strict'
import chemistry from './chemistry.mjs'
import core from './core.mjs'
import expansion from './expansion.mjs'
import curated from './curated.json' with {type:'json'}

// Combine overlapping subcategories from different publishers. The original
// family is preserved as the topic where the source had only one level.
const merges={
 heart:{
  'Heart anatomy & development':'Heart anatomy',
  'Cardiac & vascular physiology':{'Heart anatomy & electrophysiology':'Cardiac electrophysiology','Blood vessels & atherosclerosis':'Circulation & vascular disease'},
  'Cardiac muscle & hemodynamics':{'Calcium cycling & T-tubules':'Cardiac muscle','Sarcomeres & contraction':'Cardiac muscle','Structural heart disease':'Heart anatomy','Heart chambers & cardiac cycle':'Cardiac function','Pressure–volume loops':'Cardiac function'},
  'Coronary & vascular biology':{'Coronary arteries & perfusion':'Blood vessels','Microcirculation & venous valves':'Blood vessels','Angioplasty & stents':'Monitoring & treatment','Atherosclerotic plaques':'Circulation & vascular disease'},
  'Cardiac function':{'Conduction & action potentials':'Cardiac electrophysiology'}
 },
 organoid:{
  'Brain organoids':'Organoids by tissue',
  'Tumor organoids':'Organoids by tissue',
  'Organoids & tissue models':'3D cultures',
  'Tissue engineering':{'Organs on chips':'Organ-on-chip models'},
  'Organ chips & microfluidics':{'Organ chips':'Organ-on-chip models'},
  '3D culture & tissue assembly':'Tissue engineering'
 },
 anatomy:{
  'Eyes & ears':{'Hearing':'Ear, hearing & balance','Retina & photoreceptors':'Eye & vision','Eye anatomy':'Eye & vision'},
  'Muscle, bone & skin':{'Muscles & fibers':'Muscle physiology','Bone & cartilage':'Bones & joints','Skin & appendages':'Skin, hair & nails'},
  'Lungs & kidneys':{'Lungs & respiration':'Lungs & airways','Kidneys & nephrons':'Kidneys & urinary system'},
  'Nephron & urinary tract':'Kidneys & urinary system'
 },
 omics:{'Omics platforms':{'Spatial transcriptomics':'Spatial transcriptomics'}},
 imaging:{'Medical imaging':{'Animal imaging':'Preclinical imaging'}},
 genetics:{'Genome editing':'Genome engineering','Chromatin & repair':{'Chromatin & nucleosomes':'Chromatin & histones','DNA methylation':'Epigenetic regulation','Breaks & repair':'DNA replication & repair'}},
 signaling:{'Signal transduction':{'Protein modifications':'Molecular interactions','Signaling pathways':'Signaling pathways'}},
 immune:{'Hemostasis':'Clotting & hemostasis','Lymphatic organs':'Lymphoid organs','Blood cells':{'Erythrocytes':'Red blood cells','Hematopoiesis':'Blood formation'}},
 protein:{'Protein structure & design':'Protein structure'},
 pharma:{'Medicines & administration':'Drug administration'},
 engineering:{'Microfluidics':{'Chips & channels':'Microfluidic devices','Bioreactors':'Bioreactors & cell production'}},
 micro:{'Viruses':'Viruses & prions','Parasites':{'Helminths':'Parasitic worms','Malaria':'Protozoa','Leishmania & trypanosomes':'Protozoa'}},
 clinical:{'Disease & symptoms':{'Gastrointestinal disease':'Digestive disorders'}}
}

function unify([key,sub,topic]){
 if(key==='organoid'&&sub==='Organ chips & microfluidics'&&topic!=='Organ chips')
  return ['engineering','Microfluidic devices',topic]
 if(key==='met'&&sub===topic){
  if(/^Deoxyribonucleoside|^Dideoxy/.test(sub))sub='Deoxyribonucleosides & phosphates'
  else if(/^Ribonucleoside|monophosphate nucleotides/.test(sub))sub='Ribonucleosides & phosphates'
  else if(sub.endsWith('nucleosides'))sub='Modified nucleosides'
  else sub='Cyclic & modified nucleotides'
  topic=topic.replaceAll("'",'′').replace(/^(?:Deoxyr|R)ibonucleoside 5′-(\w)/,(_,c)=>'5′-'+c.toUpperCase())
  topic=topic.replace('Dideoxynucleosides','Dideoxyribonucleosides').replace('Phosphorothioate nucleotides','Phosphorothioates')
   .replace('Locked nucleic acid nucleosides','Locked nucleosides').replace(/^Cyclic (.+)-nucleotides$/,'$1-Cyclic')
   .replace('monophosphate nucleotides','Monophosphates')
 }
 const merge=merges[key]?.[sub]
 return [key,typeof merge==='string'?merge:merge?.[topic]??sub,topic]
}

// Every unique illustration has one primary path. Intern these paths so
// the browser can filter by subject without unpacking any artwork.
export function classifyLibrary(index){
 const manual=new Map(),topics=[],keys=new Map(),unmapped=[]
 function keyFor(raw){
  const path=unify(raw)
  const key=JSON.stringify(path)
  if(!keys.has(key)){
   keys.set(key,topics.length)
   topics.push(path)
  }
  return keys.get(key)
 }
 for(const [category,sub,topic,ids] of curated){
  const path=[category,sub,topic]
  for(const id of ids){
   assert(!manual.has(id),'Repeated icon '+id)
   manual.set(id,path)
  }
 }
 for(const row of index.items){
  const [id,name,,pack,,tags,,source]=row
  const classify=pack===1?expansion:id.startsWith('fs_ed_chm_')?chemistry:core
  const path=manual.get(id)??classify({id,name,collection:index.collections[source],tags})
  manual.delete(id)
  if(!Array.isArray(path)||path.length!==3||!path.every(p=>typeof p==='string'&&p.trim()&&!/undefined|^other$|^misc/i.test(p))){
   unmapped.push([id,name,path])
   continue
  }
  row[2]=keyFor(path)
 }
 assert.equal(unmapped.length,0,'Missing paths '+unmapped.length+' '+JSON.stringify(unmapped.slice(0,12)))
 assert.equal(manual.size,262,'Unexpected number of original illustrations')
 const originals=Object.fromEntries(Array.from(manual,([id,path])=>[id,keyFor(path)]))
 console.log('Classified '+(index.items.length+manual.size)+' illustrations in '+topics.length+' topics')
 return {...index,topics,originals}
}
