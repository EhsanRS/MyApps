// Match FigSmith chemistry series by scaffold, structural IDs and source collections.
const title = (s='') => !s ? '' : s[0].toUpperCase() + s.slice(1)
function groups(table) {
  const result = Object.create(null)
  for (const [section, entries] of Object.entries(table)) {
    for (const [keys, topic] of Object.entries(entries)) {
      for (const key of keys.split(' ')) result[key] = [section, topic]
    }
  }
  return result
}
const scaffolds = groups({
  'Kinase inhibitors': {
    aminothiazole:'2-Aminothiazoles', anilinopyrimidine:'2-Anilinopyrimidines',
    anilinoquinazoline:'4-Anilinoquinazolines', diarylurea:'Diarylureas',
    indolinone:'Indolinones', quinoxaline:'Quinoxalines'
  },
  'Fused kinase scaffolds': {
    azaindole:'7-Azaindoles', imidazopyridazine:'Imidazopyridazines', indazole:'Indazoles',
    pyrazolopyrimidine:'Pyrazolopyrimidines', pyrrolopyrimidine:'Pyrrolopyrimidines'
  },
  'HDAC, PARP & cereblon ligands': {
    benzamide_hdac:'Aminoanilides', cinnamyl:'Cinnamoyl hydroxamates',
    hydroxamate:'Benzyl hydroxamates', phthalazinone:'Phthalazinones',
    isoindolinone:'Isoindolinones', phthalimide:'Phthalimides'
  },
  'Pain & inflammation scaffolds': {
    aminoamide:'Local anesthetic amides', anilidopiperidine:'Anilidopiperidines',
    anthranilate:'Fenamates', arylpropionic:'Arylpropionic acids', diarylpyrazole:'Diarylpyrazoles'
  },
  'Anti-infective scaffolds': {
    aminoquinoline:'Aminoquinolines', benzimidazole:'Benzimidazoles', diaminopyrimidine:'Diaminopyrimidines',
    fluoroquinolone:'Quinolones', oxazolidinone:'Oxazolidinones', salicylanilide:'Salicylanilides',
    sulfonamide_antibac:'Sulfanilamides', triazole_antifungal:'Antifungal triazoles'
  },
  'Adrenergic & vascular scaffolds': {
    arylethanolamine:'Arylethanolamines', beta:'Beta blockers', biphenyl:'Biphenyltetrazoles',
    quinazoline:'Alpha-1 blockers', dihydropyridine:'Dihydropyridines', benzothiazine:'Thiazides',
    sulfonamide_ca:'Carbonic anhydrase inhibitors'
  },
  'Clotting & platelet scaffolds': {coumarin:'Hydroxycoumarins', thienopyridine:'Thienopyridines'},
  'Metabolic & endocrine scaffolds': {
    fibrate:'Fibrates', statin:'Statins', sulfonylurea:'Sulfonylureas',
    thiazolidinedione:'Thiazolidinediones', triazole_aromatase:'Aromatase inhibitor triazoles'
  },
  'Monoamine receptor scaffolds': {
    benzamide_d2d3:'Methoxybenzamides', butyrophenone:'Butyrophenones', dibenzazepine:'Dibenzazepines',
    phenethylamine:'Phenethylamines', phenothiazine:'Phenothiazines',
    phenylpiperazine:'Arylpiperazines', tryptamine:'Tryptamines'
  },
  'Sedative & anticonvulsant scaffolds': {
    barbiturate:'Barbiturates', benzodiazepine:'Benzodiazepines',
    hydantoin:'Hydantoins', imidazopyridine:'Imidazopyridines'
  }
})
function pha({collection}, [a,b,c]) {
  if (a === 'sar') return scaffolds[b] ?? scaffolds[b+'_'+c]
  return ['Named drugs', {
    Analgesic:'Analgesics & NSAIDs', Antimicrobial:'Antimicrobials', Metabolic:'Metabolic & endocrine',
    CNS:'Neuropharmacology', Cardiovascular:'Cardiovascular', Oncology:'Oncology & immunology'
  }[collection.split(' ')[1]]]
}
const probes = groups({
  'Activity-based probes':{
    acrylamide:'Acrylamides', aomk:'Acyloxymethyl ketones', beta:'Beta-lactams & lactones',
    'chloroacetamide iodoacetamide':'Haloacetamides', 'cyanamide propargylamide':'Cyanamides & propargylamides',
    'epoxysuccinate fumarate':'Epoxysuccinates & fumarates', fluorophosphonate:'Fluorophosphonates',
    'fluorosulfate sulfonyl':'Fluorosulfates & sulfonyl probes', vinyl:'Vinyl probes'
  }
})
const probeFamilies = groups({
  'Fluorescent & luminescent sensors':{
    biosensor:'Biosensor substrates', fp:'Fluorescent protein chromophores',
    luciferin:'Luciferins', sensor:'Fluorogenic sensors', rotor:'Molecular rotors'
  },
  'Aromatic fluorophores':{
    dansyl:'Dansyl dyes', naphthalimide:'Naphthalimides', nbd:'NBD dyes',
    phenoxazine:'Phenoxazines', polycyclic:'Polycyclic dyes'
  },
  'Self-labeling ligands':{
    benzylcytosine:'Benzylcytosines', benzylguanine:'Benzylguanines', chloroalkane:'Chloroalkanes',
    pyp:'PYP ligands', s:'AdoMet analogs', trimethoprim:'Trimethoprim ligands'
  },
  'Photoaffinity probes':{
    aliph:'Aliphatic diazirines', aryl:'Aryl photocrosslinkers', benzophenone:'Benzophenones',
    diaryltetrazole:'Diaryltetrazoles'
  },
  'PROTAC recruiters':{
    dcaf15:'DCAF15', dcaf16:'DCAF16', iap:'IAP', keap1:'KEAP1', mdm2:'MDM2', rnf114:'RNF114'
  }
})
function prb({id}, [a,b,c,d,e]) {
  switch(a) {
    case 'protac':
      if (b==='crbn') return ['Cereblon PROTAC linkers', title(c)+' '+d.toUpperCase()+(e.startsWith('peg')?' · PEG':' · non-PEG')]
      if (b==='vhl') return ['VHL PROTAC linkers', c==='vh032'?'VH032 '+d:c==='f'?'Fluoro VH032':'Methyl VH032']
      return probeFamilies[b]
    case 'xlink':
      if(b==='homo') return ['Homobifunctional crosslinkers', ({sulfo:'Sulfo-NHS',nhs:'NHS',pfp:'PFP',tfp:'TFP'})[c] ?? title(c)]
      return ['Heterobifunctional crosslinkers', (c==='sulfo'?'Sulfo-NHS':c.toUpperCase())+(id.includes('_peg')?' · PEG':' · non-PEG')]
    case 'adc': return ['ADC linkers', b==='pep'?(id.includes('val_ala')?'Val-Ala':'Val-Cit'):({unhindered:'Disulfides',monomethyl:'Monomethyl disulfides',dimethyl:'Dimethyl disulfides',tetrameth:'Tetramethyl disulfides'})[d]]
    case 'abpp': return probes[b]
    case 'affinity': return ['Affinity tags', b!=='biotin'?'Desthiobiotin':id.includes('peg')?'Biotin with PEG':'Biotin without PEG']
    case 'chelator': return ['Chelators',b==='bf'?({bpy:'Bipyridine',oxine:'Oxine'})[c]??c.toUpperCase():'Parent chelators']
    case 'bodipy': return ['BODIPY dyes',b==='tm'?'Tetramethyl · '+c:title(b)]
    case 'cyanine':return ['Cyanine dyes', title(b)]
    case 'coumarin3':return ['Coumarin dyes','3-Substituted coumarins']
    case 'coumarin':return ['Coumarin dyes', title(b.replace(/coumarin$/,''))]
    case 'xanthene':return ['Xanthene dyes', ({azetidinyl:'Azetidinyl rhodamines',dbf:'Dibromofluorescein',dcf:'Dichlorofluorescein',dff:'Difluorofluorescein',diacetyl:'Fluorescein diacetate',rhodamine110:'Rhodamine 110',silicon:'Silicon rhodamines',ter:'Tetraethylrhodamine',tmr:'Tetramethylrhodamine',tokyogreen:'Tokyo Green'})[b]??title(b)]
    default:return probeFamilies[a]??probeFamilies[b]
  }
}

function org({tags}, [a,b,c,d]) {
  const family=tags.split('FIGSMITH:').pop()
  const topic=title(family.replaceAll('-',' '))
  switch(a) {
    case 'fg':
      if (/^(alkene|alkyne|allene)$/.test(family)) return ['Unsaturated hydrocarbons',topic]
      if (/^(acyl|alcohol|aldehyde|ketone|ester|carboxylic|anhydride|carbonate|epoxide)/.test(family)) return ['Carbonyls & oxygen groups',topic]
      if (/bor|phosph|silane/.test(family)) return ['Boron, phosphorus & silicon groups',topic]
      if (/sulf|thio/.test(family)) return ['Sulfur groups',topic]
      return ['Nitrogen groups',topic]
    case 'ring':
      if (['pyr','pym','bz'].includes(b)) {
        const ring={pyr:'Pyridines',pym:'Pyrimidines',bz:'Benzenes'}[b]
        return ['Six-membered aromatic rings',ring+(/^[0-9]$/.test(d)?' · '+c+','+d:' · monosubstituted')]
      }
      if (/fused|bridged|spiro/.test(family)) return ['Fused & bridged rings',({benzimid:'Benzimidazoles',benzofuran:'Benzofurans',benzothiophene:'Benzothiophenes',benzox:'Benzoxazoles',benzthiaz:'Benzothiazoles',indazole:'Indazoles',indole:'Indoles',naph:'Naphthalenes',quin:'Quinolines'})[b]??topic]
      if (/5-membered-aromatic|disubstituted-furan/.test(family)) return ['Five-membered aromatic rings',({ '123triazole':'Triazoles','124triazole':'Triazoles','134oxadiazole':'Oxadiazoles','134thiadiazole':'Thiadiazoles','1':'Azoles'})[b]??title(b)]
      if (family==='6-membered-aromatic') return ['Six-membered aromatic rings',({pdz:'Pyridazines',pyz:'Pyrazines',triazine:'Triazines'})[b]??'Six-membered aromatic cores']
      return ['Single-ring frameworks',({azetidine:'Azetidines',pyrr:'Pyrrolidines',pip:'Piperidines'})[b]??topic+' rings']
    case 'cat': return ['Organocatalysts & auxiliaries',({evans:'Evans auxiliaries',squaramide:'Squaramides',
      thiourea:'Thioureas',prolinamide:'Prolinamides'})[b]??'Small-molecule catalysts']
    case 'lig':
      if (b==='bpy44') return ['Ligands', /^(me|et|ipr|tbu)$/.test(c)?'4-Alkyl bipyridines':'4-Aryl, halo & polar bipyridines']
      if (b==='biaryl') return ['Ligands',d==='2p'?'2′-Substituted biaryl phosphines':'Biaryl phosphines']
      return ['Ligands',({phen29:'2,9-Phenanthrolines',phen47:'4,7-Phenanthrolines',salen:'Salen ligands'})[b]??(family.includes('phosphine')?'Phosphine ligands':'Chelating ligands')]
    case 'pg': return ['Reagents & protecting groups', /^(boc|alloc|fmoc|cbz)$/.test(b)?'Carbamates':
      /^(ts|ms|tf)$/.test(b)?'Sulfonyl groups':/^(ac|bz|piv|tfa)$/.test(b)?'Acyl groups':'Benzyl & trityl groups']
    case 'warhead': return ['Covalent warheads', ({'sufex-warhead':'Sulfur fluoride exchange'})[family]??title(family.replace('-warhead','').replaceAll('-',' '))]
    case 'click': return ['Bioorthogonal chemistry',({azide:'Azides', bcn:'BCN', dbco:'DBCO', dibo:'DIBO', cyclopropene:'Cyclopropenes',
      norbornene:'Norbornenes',propargyl:'Propargyl groups',tco:'Trans-cyclooctenes',tetrazine:'Tetrazines',
      triazole14:'1,4-Triazole adducts',triazole15:'1,5-Triazole adducts'})[b]]
    case 'solv':case 'buf':return ['Solvents & buffers',a==='buf'?'Buffers':'Solvents']
    case 'coup':case 'reag':return ['Reagents & protecting groups',a==='coup'?'Coupling reagents':'Synthetic reagents']
  }
}

const natural = groups({
  'Quinones & phenazines':{phz:'Phenazines'},
  'Polyketides & plant metabolites':{phr:'Acylphloroglucinols',pyr:'2-Pyrones',cyt:'Cytokinins'},
  'Phenolics & lignans':{phen:'Phenolic acid conjugates',stil:'Stilbenes'}
})
function substitution(value) {
  const [,position,group]=value.match(/^(\d+)(.*)$/)??['','','']
  const term={h:'H',br:'bromo',me:'methyl',oh:'hydroxy',ome:'methoxy',oac:'acetoxy',oso3h:'sulfooxy',
    prenyl:'prenyl',propyl:'propyl',pentyl:'pentyl',et:'ethyl',vinyl:'vinyl',cooh:'carboxy'}[group]
  return term?position+'-'+term:value
}
function nat({tags}, parts) {
  const [a,b,c,d,e]=parts
  const tag=tags.split(' ')[0]
  switch(a) {
    case 'alk':return ['Alkaloids', /indole|carboline/.test(tag)?'Indole alkaloids':'Alkaloid cores']
    case 'amd':return ['Natural amides', title(parts.at(-1))+' series']
    case 'bcr':return ['Beta-carbolines',substitution(c)]
    case 'ind':return ['Indole alkaloids',substitution('5'+c)+' tryptamines']
    case 'isoq':return ['Tetrahydroisoquinolines',({h:'1-H',bn:'1-Benzyl',p:'4-Substituted benzyl',me:'1-Methyl',et:'1-Ethyl',isobutyl:'1-Isobutyl',veratryl:'1-Veratryl'})[c]]
    case 'quin':return ['Quinolines',substitution(c)]
    case 'pur':return ['Xanthines',substitution(c)]
    case 'aq':case 'bq':case 'nq':return ['Quinones & phenazines',({aq:'Anthraquinones',bq:'Benzoquinones',nq:'Naphthoquinones'})[a]+' · '+substitution(c)]
    case 'pk':return /quinone/.test(tag)?['Quinones & phenazines','Natural quinones']:['Polyketides & plant metabolites','Microbial & plant metabolites']
    case 'chal':return ['Phenolics & lignans',c==='4ph'?'4′-H chalcones':'4′-Hydroxychalcones']
    case 'coum':return ['Coumarins',substitution(e)]
    case 'flav':return ['Flavones',substitution(d)]
    case 'flvl':return ['Flavonols',substitution(d)]
    case 'flvn':return ['Flavanones',substitution(c)]
    case 'isof':return ['Isoflavones',substitution(d)]
    case 'poly':return ['Phenolics & lignans', /flav|anthocyan/.test(tag)?'Natural flavonoids':'Phenols, coumarins & lignans']
    case 'cym':return ['Cymene derivatives',substitution(c)+' · '+substitution(d)]
    case 'dit':return ['Abietane diterpenes',substitution(c)]
    case 'iso':return ['Isoprenoids',c.toUpperCase()+' isoprenoids']
    case 'terp':
      if (b==='est') return ['Terpene esters & ethers',({alpha:'Alpha-terpinyl',terpinen:'Terpinen-4-yl'})[c]??title(c)]
      return ['Terpenes & terpenoids', /monoterpen|hemiterp/.test(tag)?'Hemiterpenes & monoterpenes':'Sesquiterpenes & higher terpenes']
    default:return natural[a]
  }
}

function sentence(s) {
  return s.replace(/\b[A-Z][a-z]+/g, (m,i)=>i===0?m:m.toLowerCase())
}
function lip({collection:group,id}, [a,b,c]) {
  const topic=sentence(group)
  if (a==='hp' && b!=='tag') {
    const family={cer:'Ceramides',sm:'Sphingomyelins',pc:'Phosphatidylcholine',pe:'Phosphatidylethanolamine',
      pg:'Phosphatidylglycerol',pa:'Phosphatidic acid',pi:'Phosphatidylinositol',ps:'Phosphatidylserine',
      pip:'PIP',pip2:'PIP2',pip3:'PIP3',ext:'Phosphatidylcholine'}
    const section=/^(cer|sm)$/.test(b)?'Sphingolipids':/^(pi|pip|pip2|pip3)$/.test(b)?'Inositol phospholipids':
      /^(pc|pe|ext)$/.test(b)?'Choline & ethanolamine lipids':'Anionic phospholipids'
    return [section, family[b]+(b==='ext'?' · extended series':c==='16'?' · C16':' · C8–15')]
  }
  if (group.startsWith('Bile')) return ['Bile acids & conjugates', a==='mcba'?'Microbial conjugates':
    /^(ala|glyco|leu|phe|tauro)$/.test(b)?'Amino acid conjugates': /^(me|et)$/.test(b)?'Bile acid esters':'Bile acids & amides']
  if (a==='dag') return ['Glycerolipids','1,'+c+'-Diacylglycerols']
  if (a==='mufa') return ['Monounsaturated fatty acids',(id.endsWith('cis')?'Cis':'Trans')+(Number(b.slice(1))<=16?' · C10–16':' · C17–24')]
  if (a==='pufa') return ['Polyunsaturated fatty acids',b==='hairpin'?'Hairpin structures':/^c\d+$/.test(b)?(Number(b.slice(1))<19?'C14–18 series':'C19–22 series'):'Named fatty acids']
  if (a==='nacyl') return ['N-acyl lipids', title(b==='gaba'?'GABA':b)+' conjugates']
  if (a==='hfa') return ['Modified fatty acids', Number.parseInt(b)<6?'2–5-Hydroxy acids':'Hydroxy acids from position 6']
  if (group.startsWith('Fatty Acid Esters')) return ['Fatty acid derivatives',({fame:'Methyl',faee:'Ethyl',fape:'Propyl',faie:'Isopropyl',fabe:'Butyl'})[a]+' esters']
  if (group.startsWith('Lyso-')) return ['Lysophospholipids',a.toUpperCase()]
  if (group.startsWith('Omega-3')) return ['Oxylipins', a==='hdohe'?'HDoHEs':'Omega-3 oxylipins & HEPEs']
  if (group==='Prostaglandin Derivatives') return ['Prostanoids',a.slice(0,3).toUpperCase()+' derivatives']
  for (const [pattern,section] of [
    [/Thromboxane|Prostaglandin|Prostacyclin|Isoprostane/,'Prostanoids'],
    [/Oxylipins|Leukotrienes|Resolving/,'Oxylipins'],
    [/Triacyl|Monoacyl/,'Glycerolipids'],
    [/Ether Lipids|Plasmalogens/,'Ether phospholipids'],
    [/ceramide|sphing/i,'Sphingolipids'],
    [/Sterol|sterol|Oxysterol|Cholesteryl/,'Sterols & esters'],
    [/steroid|Estrogens|Androgens|Pregnanes/i,'Steroid hormones & antagonists'],
    [/Vitamin/,'Fat-soluble vitamins'],
    [/Ubiquinone|Isoprenoid/,'Isoprenoids & quinones'],
    [/Saturated|Branched|Conjugated|Acetylenic|Carbocyclic/,'Fatty acid structures'],
    [/Dicarboxylic|Epoxy|Oxo Fatty/,'Modified fatty acids'],
    [/Endocannabinoid/,'N-acyl lipids'],
    [/Acyl|Fatty|Aldehydes|Wax/,'Fatty acid derivatives']
  ]) if (pattern.test(group)) return [section,topic]
}

const nucleotides=groups({
  'Ribonucleosides & phosphates':{ribo:'Ribonucleosides',mp2:'2′-Monophosphates',mp3:'3′-Monophosphates',
    mp5:'5′-Monophosphates',dp5:'5′-Diphosphates',tp5:'5′-Triphosphates'},
  'Deoxyribonucleosides & phosphates':{deoxy:'Deoxyribonucleosides',dd:'Dideoxyribonucleosides',
    dmp5:'5′-Monophosphates',ddp5:'5′-Diphosphates',dtp5:'5′-Triphosphates'},
  'Cyclic & modified nucleotides':{amps:'Phosphorothioates',cmp23:'2′,3′-Cyclic',cmp35:'3′,5′-Cyclic',
    cdmp35:'Cyclic deoxynucleotides',f2_mp:'2′-Fluoro monophosphates',ome2_mp:'2′-O-Methyl monophosphates'},
  'Modified nucleosides':{f2:'2′-Fluoro',moe2:'2′-O-Methoxyethyl',ome2:'2′-O-Methyl',
    ara:'Arabinonucleosides',az3:'Azidonucleosides',lna:'Locked nucleosides'}
})
function met({collection:group,id}, parts) {
  const [a,b,c]=parts
  if (a==='nuc') return nucleotides[parts.slice(2).join('_')]
  if (a==='dip'||(a==='ac'&&b==='dip')||a==='dkp') {
    const first=parts[a==='dkp'?1:parts.length-2]
    return [({dip:b==='nh2'?'Amidated dipeptides':'L-dipeptides',ac:c==='nh2'?'Capped dipeptides':'Acetylated dipeptides',dkp:'Cyclic dipeptides'})[a],
      title(first)+(a==='dkp'?' diketopiperazines':' at N-terminus')]
  }
  if(a==='ptm') return ['Modified dipeptides',({cme:'Methylcysteine',kac:'Acetyllysine',kme1:'Methyllysine',
    kme2:'Dimethyllysine',ksucc:'Succinyllysine',ntyr:'Nitrotyrosine',pser:'Phosphoserine',pthr:'Phosphothreonine',ptyr:'Phosphotyrosine',stry:'Sulfotyrosine'})[c]]
  const topic=sentence(group)
  for(const [pattern,section] of [
    [/Tripeptides/,'Tripeptides'],[/Dipeptides/,'Modified dipeptides'],
    [/Acyl Phosphates|Thioester CoA|Acylcarnitine|Enoyl/,'Acyl carriers & intermediates'],
    [/^Acyl|^N-Acyl|^S-Acyl/,'Acyl conjugates'],
    [/Amino Acid/,'Amino acids & derivatives'],
    [/^Lyso|Monoacyl/,'Lipid intermediates'],
    [/Phase II|Mercapturic/,'Metabolic conjugates'],
    [/Nucleotide|Nucleobases|Purine/,'Bases & nucleotide donors'],
    [/Acids$|Acids, /,'Organic acids'],
    [/Sugar|Alditol|Pentose|Glycolysis/,'Carbohydrate metabolism'],
    [/TCA|Branched|Vitamin|Urea|Folate|Neurotransmitter/,'Central metabolism & cofactors']
  ]) if(pattern.test(group)) return [section,topic]
}


const nucleosides = groups({
  'Ribose & arabinose analogs':{
    ribo:'Ribofuranosides',ara:'Arabinofuranosides','1cn':'1′-Cyano','2cme':'2′-C-Methyl',
    '2moe':'2′-O-Methoxyethyl','2ome':'2′-O-Methyl',lna:'Locked nucleic acids'
  },
  'Deoxy & fluoro analogs':{
    '2deoxy':'2′-Deoxy',dd:'Dideoxy',d4:'Didehydro dideoxy','3azido':'3′-Azido',
    '2':'2′,2′-Difluoro','2f_2cme':'2′-Fluoro-2′-C-methyl','2f_ara':'Fluoroarabinose','2f_ribo':'Fluororibose'
  },
  'Acyclic & ring-modified analogs':{
    acyclic_dhpm:'Dihydroxypropoxymethyl', acyclic_hem:'Hydroxyethoxymethyl', pme:'Phosphonomethoxyethyl',
    pmp:'Phosphonomethoxypropyl', carbocyclic_ene:'Cyclopentene',carbocyclic_exomethylene:'Exomethylene cyclopentane',l:'L-Oxathiolane'
  }
})
function gly({collection:group,id}, [a,b,c,d]) {
  if (a==='nuc') {
    if (id.includes('_protide_')) return ['Phosphoramidate prodrugs',({ribo:'Ribose',ara:'Arabinose','2deoxy':'Deoxyribose'})[b]]
    return nucleosides[b]??nucleosides[b+'_'+c]
  }
  if (group==='Monosaccharides (Haworth & Chair)') {
    const section=id.endsWith('_chair')?'Monosaccharides in chair form':'Haworth projections'
    const sugar=/_(glc|gluc)/.test(id)?'glucose family':/_(gal)/.test(id)?'galactose family':
      /_(man)/.test(id)?'mannose family':b==='l'?'L-sugars':'D-sugars'
    return [section,(a==='alpha'?'Alpha':'Beta')+' · '+sugar]
  }
  if (a==='disacch') return ['Disaccharides',(b==='alpha'?'Alpha':'Beta')+' · '+c.toUpperCase()+'-'+(({gala:'GalA',galnac:'GalNAc',glca:'GlcA',glcn:'GlcN',glcnac:'GlcNAc'})[d]??title(d))]
  if (group.startsWith('Glycosaminoglycan')) return ['Glycosaminoglycans',({cs:'Chondroitin sulfate',ds:'Dermatan sulfate',ha:'Hyaluronan',hs:'Heparan sulfate',ks:'Keratan sulfate'})[a]]
  if (a==='cgly') return ['C-glycosides',({ '5s':'5-Thio', '6d':'6-Deoxy','6f':'6-Fluoro','6sme':'6-Methylthio',alpha:'Alpha-D-glucose',beta:'Beta-D-'+title(d)})[b]]
  if (a==='gly') {
    const residue=/^\d+$/.test(b)?b+'-'+c:b
    const section=/phenyl|naphthyl|tolyl|benzyl|mu|indoxyl/.test(residue)?'Aromatic glycosides':'Aliphatic glycosides'
    return [section,b==='4'&&c==='mu'?'4-Methylumbelliferyl':title(residue)]
  }
  if (group.startsWith('Iminosugars')) return ['Iminosugars',a!=='imino'?'Named iminosugars':({'6f':'6-Fluoro DNJ','6s':'6-O-Sulfo DNJ',fagomine:'Fagomine',isofagomine:'Isofagomine'})[b]??b.toUpperCase()]
  if (group.startsWith('Sugar-Nucleotides')) return ['Glycosyl donors',a!=='donor'?'CMP sugars':
    /^(prenyl|geranyl|glycosyl)$/.test(b)?title(b)+' donors':b.toUpperCase()+' sugars']
  if (group.startsWith('Cyclitols')) return ['Cyclitols & inositols',/_p\d+$/.test(id)?'Inositol phosphates':
    a==='myo'?'Myo-inositol derivatives':'Cyclitols & pyrophosphates']
  if (group.startsWith('Cyclic')) return ['Cyclic nucleotides',a==='c23mp'?'2′,3′-Cyclic':'3′,5′-Cyclic']
  if (group.startsWith('N-Glycan')||group.startsWith('Disaccharides')) return ['Glycan motifs & oligosaccharides',a==='nglycan'?'N-glycans':a==='oglycan'?'O-glycans':'Named glycans & sugars']
  return ['Sugar acids & alditols',group.startsWith('Alditols')?'Sugar alcohols, acids & anhydrosugars':'Sialic & ulosonic acids']
}


const inorganic=groups({
  'Porous frameworks':{mof:'MOF linkers',cof:'COF linkers',zif:'ZIF linkers'},
  'Main-group compounds':{'boron b':'Boron','phosphorus p':'Phosphorus','silicon si':'Silicon','selenium se':'Selenium','sn as arsenic':'Arsenic & tin'},
  'Hosts & electrolytes':{elec:'Battery electrolytes',host:'Host molecules',viologen:'Viologens'},
  'Metalloporphyrins & clusters':{cluster:'Iron–sulfur clusters'},
  'Charged & conjugated polymers':{pani:'Polyanilines',pedot:'PEDOT',ppv:'Polyphenylene vinylenes',zwitterionic:'Zwitterionic polymers',pbae:'Polybeta-amino esters'},
  'Polyamides & related polymers':{polyamide:'Polyamides',polyimide:'Polyimides',polyurea:'Polyureas',polyurethane:'Polyurethanes',
    polypeptide:'Polypeptides',polypeptoid:'Polypeptoids',polyester:'Polyester amides'},
  'Heteroatom polymers':{polydisulfide:'Polydisulfides',polyphosphazene:'Polyphosphazenes',ppo:'Polyphenylene oxides',pps:'Polyphenylene sulfides',
    polysaccharide:'Polysaccharides',polytriazole:'Polytriazoles',polyanhydride:'Polyanhydrides',polycarbonate:'Polycarbonates'},
  'Vinyl & cyclic polymers':{polynorbornene:'Polynorbornenes',polystyrene:'Polystyrenes'}
})
const ligand=groups({
  'Coordination ligands':{acac:'Acetylacetonates',aminophenol:'Aminophenols',bpy:'Bipyridines',catecholate:'Catecholates',cp:'Cyclopentadienyl',
    di:'Disubstituted ligands',dithiolene:'Dithiolenes',fi:'Phenoxyimines',nacnac:'Diketiminates',nhc:'N-heterocyclic carbenes',oxine:'Oxines',
    pcp:'PCP pincers',pdi:'PDI pincers',phen:'Phenanthrolines',phosphine:'Phosphines',pnp:'PNP pincers',ppy:'Phenylpyridines',salen:'Salen ligands',tpy:'Terpyridines'}
})
function ino({id,tags},[a,b,c,d]) {
  const family=tags.split(' ')[1]
  switch(a) {
    case 'oct':return ['Octahedral complexes',b==='hex'?(/^(co|cr|cu|fe|mn|ni|ti|v)$/.test(c)?'First-row homoleptic':'Heavy metal homoleptic'):
      ({cis:'Cis',trans:'Trans',mer:'Meridional',fac:'Facial',mono:'Monosubstituted'})[b]]
    case 'sq':return ['Square planar complexes', b==='tris'?'Trisammine':title(b)+' · '+({cn:'CN',co:'CO',his:'histidine',nr3:'NR₃',oh2:'H₂O',ph3:'PH₃',pph:'PPh₃',pr3:'PR₃',nh2:'NH₂',nh3:'NH₃'})[d]]
    case 'tbp':return ['Trigonal bipyramidal complexes',title(c)+' complexes']
    case 'tet':return ['Tetrahedral complexes',b==='hom'?'Homoleptic':title(c)+' · '+b.toUpperCase()]
    case 'porphyrin':return ['Metalloporphyrins & clusters',title(b)+' porphyrins']
    case 'lig':return ligand[b]??['Coordination ligands',/phosphine|dpp/.test(id)?'Substituted phosphines':'Chelates & ancillary ligands']
    case 'mof':case 'cof':case 'zif':return ['Porous frameworks',a.toUpperCase()+' · '+(/^(2|3|4|5)$/.test(b)?b+'-substituted imidazoles':/^(bdc|bdp|bpdc|bdba|ppd)$/.test(b)?b.toUpperCase():title(b))]
    case 'il':return ['Ionic liquids', /mim$/.test(b)?(/^(ho|mo|cn)/.test(b)?'Functional imidazolium':'Alkyl & benzyl imidazolium'):
      /pyr$/.test(b)?'Pyridinium':/^(pyrr|morph|pip)/.test(b)?'Cyclic ammonium':'Ammonium & phosphonium']
    case 'lnp':return ['Ionizable lipids',b==='ester'?title(d):'Lipid nanoparticle components']
    case 'polysiloxane':return ['Heteroatom polymers', /^(allyl|butyl|ethyl|hexyl|methyl|octyl|propyl|vinyl)$/.test(b)?'Alkyl & alkenyl siloxanes':'Functional siloxanes']
    case 'poly':
      if (family==='polyester') return ['Polyesters',b==='ester'?'Ester series':title(b)+' polyesters']
      if (/^poly(meth)?acryl/.test(family)) return ['Acrylic polymers',title(family)]
      if (family==='conducting_polymer') return ['Charged & conjugated polymers','Conducting polymers']
      if (family==='polyether'||family==='polyoxazoline') return ['Heteroatom polymers',title(family)]
      return ['Vinyl & cyclic polymers', family==='vinyl_polymer'?'Vinyl polymers':'Polymer repeat units']
  }
  if (inorganic[a]) return inorganic[a]
  if (/site|his|rubredoxin/.test(id)) return ['Metal complexes & ions','Metal binding sites']
  if (/pt_|platin|pd_/.test(id)) return ['Metal complexes & ions','Platinum & palladium']
  if (/carbonyl|cat|_rh_|_ir_/.test(id)) return ['Metal complexes & ions','Metal carbonyls & catalysts']
  return ['Metal complexes & ions','Coordination compounds & ions']
}

const classifiers={gly,ino,lip,met,nat,org,pha,prb}

export default function classify(row) {
  const family=row.id.slice(10,13)
  const parts=row.id.slice(14).split('_')
  const result=classifiers[family](row,parts)
  if (result?.length===2 && result.every(x=>x&&!x.includes('undefined'))) return [family,...result]
  const collection=row.collection.split(': ').pop().replaceAll('/',' & ')
  return [family,result?.[0]??sentence(collection),sentence(collection)]
}
