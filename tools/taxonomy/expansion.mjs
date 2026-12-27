// Expansion IDs carry a pack code and a family code. More specific
// families take priority where a code covers multiple subjects.
const families = new Map()
const viralCollections = new Map()
function group(pack, category, subcategory, topics) {
  for (const [codes, topic] of Object.entries(topics)) {
    const path = [category, subcategory, topic]
    if (pack === 'vr') viralCollections.set(codes, path)
    else for (const code of codes.split(' ')) families.set(pack + '_' + code, path)
  }
}

export default function classify({ id, collection, tags }) {
  const [, , pack, first, second] = id.split('_', 5)
  if (pack === 'vr3') return viralCollections.get(collection)
  const family = pack.slice(0, 2) + '_' + first
  if (family === 'ch_adc' && String(tags).includes('adc_payload')) return families.get('ch_adc_payload')
  return families.get(family + '_' + second) ?? families.get(family)
}

group('sc', 'omics', 'Single-cell capture & barcoding', {
  ff: 'Flow-focusing chips', 'tjunc coflow ymerge': 'Droplet junctions & channels',
  drop: 'Droplets & doublets', gel: 'Barcoded gel beads', microwell: 'Microwell capture',
  polya: 'mRNA capture & template switching', hash: 'Sample hashing', splitpool: 'Split-pool indexing'
})
group('sc', 'omics', 'Single-cell assays', {
  cite: 'CITE-seq & antibody tags', epi3d: 'Epigenetics & 3D genome',
  multiome: 'RNA & chromatin multiome', perturb: 'Perturb-seq',
  tn5: 'ATAC-seq & CUT&Tag', vdj: 'Immune repertoires'
})
group('sc', 'omics', 'Single-cell analysis', {
  qc: 'Count matrices & quality control', integ: 'Batch integration', umap: 'UMAP & cell clusters',
  lin: 'Lineage tracing', ptime: 'Pseudotime & cell fate', splice: 'RNA velocity phase portraits',
  vel: 'RNA velocity trajectories'
})
group('sc', 'omics', 'Spatial capture arrays', {
  bead: 'Bead arrays', fiducial: 'Capture slides & fiducials',
  hex: 'Hexagonal spot arrays', sq: 'Square capture grids'
})
group('sc', 'omics', 'In situ transcriptomics', {
  'merfish seqfish': 'MERFISH & seqFISH', padlock: 'Padlock probes & RCA',
  smfish: 'smFISH & amplified FISH', subcell: 'Subcellular RNA localization'
})
group('sc', 'omics', 'Spatial molecular profiling', {
  sepi: 'Spatial epigenomics', sprot: 'Spatial proteomics', msi: 'Mass spectrometry imaging'
})
group('sc', 'omics', 'Spatial analysis & tissue maps', {
  cnh: 'Cellular neighborhoods', niche: 'Tissue niches', lr: 'Ligand–receptor interactions',
  deconv: 'Spot deconvolution', s3d: '3D spatial atlases', seg: 'Cell segmentation',
  svg: 'Spatial gene expression', voronoi: 'Voronoi & adjacency maps'
})

group('cv', 'heart', 'Cardiac electrophysiology', {
  ap: 'Cardiac action potentials', cond: 'Conduction system',
  ecg: 'ECG rhythms & arrhythmias', morph: 'ECG morphology & ischemia'
})
group('cv', 'heart', 'Cardiac muscle & hemodynamics', {
  sarc: 'Sarcomeres & contraction', cicr: 'Calcium cycling & T-tubules',
  heart: 'Heart chambers & cardiac cycle', pv: 'Pressure–volume loops',
  struct: 'Structural heart disease'
})
group('cv', 'heart', 'Heart valves & repair', {
  valve: 'Valve anatomy & prostheses', tavr: 'Aortic valve replacement', teer: 'Mitral valve repair'
})
group('cv', 'heart', 'Coronary & vascular biology', {
  cor: 'Coronary arteries & perfusion', plaque: 'Atherosclerotic plaques',
  pci: 'Angioplasty & stents', micro: 'Microcirculation & venous valves'
})
group('cv', 'anatomy', 'Lungs & airways', {
  bronch: 'Bronchial tree', muco: 'Airway epithelium & cilia', alv: 'Alveoli & gas exchange',
  bar: 'Blood–gas barrier & surfactant', pleura: 'Pleura & diaphragm',
  emph: 'Emphysema', fib: 'Fibrosis & interstitial disease'
})
group('cv', 'anatomy', 'Respiratory physiology', {
  o2hb: 'Oxygen–hemoglobin curves', spiro: 'Spirometry', vq: 'Ventilation & perfusion'
})
group('cv', 'clinical', 'Respiratory & renal support', {
  vent: 'Mechanical ventilation', ecmo: 'ECMO', hd: 'Hemodialysis & CRRT', pd: 'Peritoneal dialysis'
})
group('cv', 'anatomy', 'Kidney & glomerular filtration', {
  kid: 'Kidney sections & pathology', gfb: 'Filtration barrier & podocytes',
  gfr: 'Glomerular blood flow & GFR', jga: 'Juxtaglomerular feedback',
  raas: 'Renin–angiotensin system'
})
group('cv', 'anatomy', 'Nephron & urinary tract', {
  neph: 'Nephron maps & diuretics', cc: 'Loop of Henle & osmolality',
  tr: 'Proximal tubule & ascending limb', cd: 'Distal tubule & collecting duct',
  ab: 'Acid–base balance & obstruction'
})

group('sy', 'organoid', 'Organ-on-chip models', {
  heart: 'Heart-on-chip', lung: 'Lung-on-chip', kidney: 'Kidney-on-chip', gut: 'Gut-on-chip',
  liver: 'Liver-on-chip', bbb: 'Blood–brain barrier chips', barrier: 'Epithelial barrier chips',
  body: 'Multi-organ chips', tumor: 'Tumor-on-chip'
})
group('sy', 'organoid', '3D culture & tissue assembly', {
  acoustic_bioassembly: 'Acoustic bioassembly', spheroid: 'Spheroid & organoid arrays',
  perfusion: 'Perfusion bioreactors'
})
group('sy', 'engineering', '3D bioprinting', {
  dlp: 'Projection bioprinting', extrusion: 'Extrusion bioprinting',
  inkjet: 'Inkjet bioprinting', volumetric: 'Volumetric bioprinting'
})
group('sy', 'engineering', 'Microfluidic devices', {
  droplet: 'Droplet generators', ewod: 'Digital microfluidics', micromixer: 'Micromixers',
  quake: 'Microvalves & pumps', xmas: 'Gradient generators', lab: 'Lab-on-a-disc',
  paper: 'Paper microfluidics', flow: 'Continuous flow reactors', cell_free: 'Cell-free microreactors'
})
group('sy', 'engineering', 'Cell trapping & sorting', {
  acousto: 'Acoustic & electric traps', cell_trap: 'Hydrodynamic traps',
  dld: 'Pillar arrays', spiral: 'Spiral sorters'
})
group('sy', 'engineering', 'Biosensors & chip assays', {
  impedance: 'Impedance biosensors', optical: 'Oxygen & pH sensors',
  teer: 'Barrier resistance electrodes', qpcr: 'PCR chips'
})
group('sy', 'lab', 'Laboratory automation', {
  acoustic_dispenser: 'Acoustic dispensers', liquid: 'Robotic liquid handling',
  plate: 'Automated plate handling', hcs: 'High-content plate imaging',
  magbead: 'Magnetic bead extraction', cart: 'CAR-T processors', colony: 'Colony pickers'
})

group('an', 'nature', 'Invertebrate models', {
  'dros polytene': 'Drosophila', 'eye leg wing': 'Imaginal discs', celegans: 'C. elegans',
  'hydra planarian': 'Hydra & planarian regeneration', 'octopus tardigrade': 'Octopus & tardigrade'
})
group('an', 'nature', 'Vertebrate models', {
  axolotl: 'Axolotl', xenopus: 'Xenopus', 'zebrafish killifish': 'Zebrafish & killifish',
  'balbc c57bl6 nod fvb outbred dorsal rearing naked rabbit bat': 'Rodents, rabbits & bats',
  'canine porcine ovine allometric': 'Large animal models',
  'macaque marmoset nhp primate': 'Nonhuman primates'
})
group('an', 'development', 'Embryonic development', {
  'blastocyst cleavage embryo gastrula implantation': 'Early development & implantation',
  chick: 'Chick embryos', zf: 'Zebrafish embryos', hox: 'Hox genes & body axes',
  'clock somite wavefront': 'Somites & segmentation', nc: 'Neural crest',
  'aortic arch pharyngula pouch': 'Pharyngeal arches & pouches',
  'limb interdigital zpa': 'Limb development', 'kidney nephron': 'Kidney development'
})
group('an', 'heart', 'Heart anatomy & development', {
  'heart_cloop heart_sloop heart_linear heart_septation heart_morph': 'Heart looping & septation',
  'heart_2chamber heart_3chamber heart_4chamber heart_evo heart_reptile': 'Vertebrate heart anatomy'
})
group('an', 'anatomy', 'Body plans & comparative anatomy', {
  human: 'Human body maps', 'avian gill mammal': 'Gills & lungs',
  'comparative hindgut monogastric rodent ruminant': 'Vertebrate digestion'
})
group('an', 'neuro', 'Brain & spinal atlases', {
  coronal: 'Coronal mouse brain', 'mouse sagittal': 'Sagittal mouse brain',
  'rexed spinal': 'Spinal cord'
})
group('an', 'lab', 'Animal research', {
  'elevated morris open three y rotarod': 'Behavioral assays',
  'calorimetry metabolic': 'Metabolic cages', 'gnotobiotic isolator': 'Gnotobiotic isolators',
  'optogenetic stereotaxic rfid telemetry': 'Implants & monitoring',
  'anastomosis parabiosis sham tracer': 'Parabiosis & shared circulation'
})
group('an', 'pharma', 'Preclinical delivery', {
  'icv intranasal ip iv po retro sc osmotic': 'Animal dosing routes & pumps'
})
group('an', 'imaging', 'Preclinical imaging', {
  'biolum ex longitudinal nir optical': 'Optical imaging & bioluminescence',
  'microct micropet mri pet': 'Small-animal CT, PET & MRI',
  'cleared clearing lightsheet': 'Tissue clearing & light sheets'
})
group('an', 'lab', 'Histology & sectioning', {
  'cryostat cryosection fresh oct isopentane': 'Frozen tissue sections',
  'microtome waterbath': 'Paraffin sections', tma: 'Tissue microarrays'
})
group('an', 'organoid', 'Organoid transplantation', {
  'cholangiocyte cortical hepatic hepatocyte intestinal islet liver subcut': 'Organoid engraftment'
})
group('an', 'cancer', 'Tumor models', {
  'humanized metastatic orthotopic pdx': 'Mouse tumor models'
})

group('ai', 'data', 'Sequence models', {
  ar: 'Autoregressive generation', attn: 'Attention mechanisms', mh: 'Multi-head attention',
  'rope alibi sinusoid': 'Positional encoding', mlm: 'Masked language models',
  lora: 'Fine-tuning & adapters', axial: 'Axial attention', msa: 'Sequence alignments', phylo: 'Phylogenetic trees'
})
group('ai', 'protein', 'Protein structure prediction', {
  cofold: 'Complex co-folding', contact: 'Contact maps', evoformer: 'Evoformer',
  pae: 'Predicted aligned error', plddt: 'pLDDT confidence', rama: 'Ramachandran plots',
  cryoem: 'Cryo-EM maps', funnel: 'Folding energy landscapes', md: 'Molecular dynamics'
})
group('ai', 'protein', 'Computational protein design', {
  binder: 'Protein binders', invfold: 'Inverse folding', ipa: 'Invariant point attention',
  motif_scaf: 'Motif scaffolding', se3: 'Structure diffusion', sym: 'Symmetric assemblies'
})
group('ai', 'data', 'Molecular modeling & design', {
  bo: 'Bayesian optimization', dbtl: 'Design–build–test–learn cycles', eqff: 'Neural force fields',
  gnn: 'Molecular graph networks', pocket: 'Binding pockets', scaf: 'Scaffold hopping'
})
group('ai', 'data', 'Genomic prediction', {
  dna: 'DNA language models', enh: 'Enhancer maps', motif_sal: 'Motif attribution',
  splice: 'Splicing prediction', vep: 'Variant effects', escape: 'Antigenic escape maps'
})
group('ai', 'omics', 'Single-cell AI', {
  grn: 'Gene regulatory networks', mm: 'Multimodal integration',
  perturb: 'Perturbation prediction', scfm: 'Single-cell foundation models'
})

group('dt', 'data', 'Distributions & comparisons', {
  beeswarm: 'Beeswarm plots', raincloud: 'Raincloud plots', ridgeline: 'Ridgeline plots',
  split: 'Split violin plots', small: 'Small multiples & horizon charts', qq: 'Q–Q plots',
  bland: 'Bland–Altman plots', loess: 'LOESS regression'
})
group('dt', 'data', 'Model evaluation', {
  calibration: 'Calibration curves', confusion: 'Confusion matrices', pr: 'Precision–recall curves',
  roc: 'ROC curves', shap: 'SHAP plots', pca: 'PCA & embeddings', scree: 'Scree plots'
})
group('dt', 'data', 'Omics plots', {
  circos: 'Circos plots', clustered: 'Clustered heatmaps', flow: 'Flow cytometry gates',
  ma: 'MA plots', manhattan: 'Manhattan plots', oncoprint: 'OncoPrints',
  sc: 'Single-cell dot plots', volcano: 'Volcano plots'
})
group('dt', 'data', 'Networks & set diagrams', {
  causal: 'Causal graphs', chord: 'Chord diagrams', pathway: 'Pathway maps',
  ppi: 'Interaction networks', sankey: 'Sankey diagrams', upset: 'UpSet plots', venn: 'Venn & Euler diagrams'
})
group('dt', 'data', 'Kinetics & dynamics', {
  bifurcation: 'Bifurcation diagrams', phase: 'Phase portraits', dose: 'Dose–response curves',
  lineweaver: 'Lineweaver–Burk plots', michaelis: 'Saturation curves', spatial: 'Spatial statistics'
})
group('dt', 'data', 'Clinical plots', {
  forest: 'Forest plots', kaplan: 'Survival curves', swimmer: 'Swimmer plots', waterfall: 'Waterfall plots'
})
group('cl', 'data', 'Clinical plots', {
  forest: 'Forest plots', km: 'Survival curves', swimmer: 'Swimmer plots', waterfall: 'Waterfall plots',
  spider: 'Spider plots', diag: 'Diagnostic performance', ctcae: 'Adverse events'
})
group('cl', 'clinical', 'Clinical trials', {
  consort: 'Participant flow', design: 'Study designs', interim: 'Interim analyses',
  master: 'Master protocols', phase1: 'Phase I studies', pipeline: 'Trial phases',
  'rand blind': 'Randomization & blinding', reg: 'Regulatory review'
})
group('cl', 'clinical', 'Clinical imaging & radiotherapy', {
  mri: 'MRI', slice: 'Image slices', us: 'Ultrasound', 'linac proton': 'Radiotherapy',
  'carm dexa mammo': 'X-ray imaging', 'ct pet petct spect': 'CT, PET & SPECT'
})
group('cl', 'clinical', 'Digital health', {
  cgm: 'Glucose monitors', ecg: 'Wearable ECG', ppg: 'Photoplethysmography',
  ring: 'Smart rings', telem: 'Remote monitoring', ehr: 'Electronic health records', fed: 'Federated learning'
})
group('cl', 'clinical', 'Diagnostics & specimens', {
  bio: 'Biobanks', poc: 'Point-of-care testing', iso: 'Isothermal amplification',
  lfa: 'Lateral flow assays', mfc: 'Microfluidic diagnostics'
})
group('cl', 'clinical', 'Surgical equipment', { endo: 'Endoscopy', robot: 'Robotic surgery' })
group('cl', 'pharma', 'Drug administration', {
  inh: 'Inhalers', inj: 'Injections', iv: 'Intravenous infusion'
})
group('cl', 'pharma', 'Pharmacokinetics & dynamics', {
  pk: 'Pharmacokinetic curves', pkpd: 'PK–PD models', tw: 'Therapeutic windows', dr: 'Dose–response curves'
})

group('np', 'neuro', 'Neuronal anatomy', {
  ax: 'Axons & transport', int: 'Interneurons', purk: 'Purkinje cells', pyr: 'Pyramidal cells'
})
group('np', 'neuro', 'Synapses & plasticity', {
  ch: 'Neuronal ion channels', plast: 'Synaptic plasticity', spine: 'Dendritic spines',
  syn_tripartite: 'Tripartite synapses', ves: 'Synaptic vesicles', 'ej nmj': 'Electrical & neuromuscular junctions'
})
group('np', 'neuro', 'Glia & brain barriers', {
  ast: 'Astrocytes', bbb: 'Blood–brain barrier', cns: 'Meninges & cerebrospinal fluid',
  mg: 'Microglia', mye: 'Myelin & nodes', oligo: 'Oligodendrocytes'
})
group('np', 'neuro', 'Neural circuits', {
  bg: 'Basal ganglia', cb: 'Cerebellum', ctx: 'Cortical layers', hipp: 'Hippocampus',
  scn: 'Circadian circuits', sens: 'Sensory circuits', tc: 'Thalamocortical circuits', conn: 'Connectomics'
})
group('np', 'neuro', 'Neural activity & imaging', {
  ap: 'Potentials & synaptic currents', ca2p: 'Calcium & two-photon imaging',
  opto: 'Optogenetics', pc: 'Patch clamp', spk: 'Spike trains', 'mep fp': 'Microendoscopy & photometry'
})
group('np', 'neuro', 'Neural interfaces', {
  bci: 'Brain–computer interfaces', ecog: 'Electrocorticography', eeg: 'EEG',
  mea: 'Electrode arrays', silp: 'Neural probes'
})
group('np', 'neuro', 'Neurodegeneration', {
  ab: 'Amyloid beta', syn: 'Alpha-synuclein', tau: 'Tau pathology', path: 'Neuropathology'
})
group('np', 'organoid', 'Brain organoids', { org: 'Brain organoids' })

group('oc', 'cancer', 'Tumor microenvironment', {
  angio: 'Angiogenesis', caf: 'Cancer-associated fibroblasts', ecm: 'Extracellular matrix',
  hev: 'High endothelial venules', hypoxia: 'Tumor hypoxia', metab: 'Tumor metabolism',
  spatial: 'Spatial tumor profiling', tme: 'Tumor architecture', vasc: 'Tumor vasculature'
})
group('oc', 'cancer', 'Tumor immunology', {
  mdsc: 'Myeloid suppressor cells', tam: 'Tumor macrophages', til: 'Tumor-infiltrating lymphocytes',
  tls: 'Tertiary lymphoid structures', treg: 'Regulatory T cells',
  'anti bispecific car cd24 cd47 eat fcgr1 macrophage mhc1 phagosome ps qpctl sirpa slamf7 stc1 trogocytosis': 'Phagocytosis checkpoints'
})
group('oc', 'cancer', 'Invasion & metastasis', {
  emt: 'Epithelial–mesenchymal transition', extra: 'Extravasation', intra: 'Intravasation',
  inv: 'Local invasion', pmn: 'Premetastatic niches'
})
group('oc', 'cancer', 'Liquid biopsy', {
  ctc: 'Circulating tumor cells', ctdna: 'Circulating tumor DNA', ev: 'Extracellular vesicles',
  lb: 'Liquid biopsy assays', meth: 'DNA methylation biomarkers'
})
group('oc', 'cancer', 'Tumor signaling & cell death', {
  mapk: 'MAPK signaling', pi3k: 'PI3K & AKT', rtk: 'Receptor tyrosine kinases',
  ddr: 'DNA damage response', cupro: 'Cuproptosis', ferro: 'Ferroptosis', icd: 'Immunogenic cell death'
})
group('oc', 'cancer', 'Cancer therapy & resistance', {
  adc: 'Antibody–drug conjugates', clone: 'Clonal evolution', dtp: 'Drug-tolerant cells',
  neovax: 'Neoantigen vaccines', rlt: 'Radioligand therapy', sl: 'Synthetic lethality'
})
group('oc', 'organoid', 'Tumor organoids', { pdo: 'Patient-derived organoids' })
group('oc', 'cancer', 'Tumor models', { pdx: 'Patient-derived xenografts' })

group('en', 'metabolism', 'Insulin & glucose regulation', {
  bet: 'Beta-cell secretion', glc: 'Glucagon & glucose production', imo: 'Incretin physiology',
  inc: 'Incretin receptors', ins: 'Insulin signaling & resistance', isl: 'Pancreatic islets'
})
group('en', 'metabolism', 'Adipose tissue & muscle', {
  acm: 'Adipose inflammation', adk: 'Adipokines & appetite', adp: 'Adipocyte types',
  msk: 'Muscle glucose uptake', myo: 'Myokines & exercise', ucp: 'Thermogenesis'
})
group('en', 'metabolism', 'Endocrine axes', {
  adr: 'Adrenal glands', hpa: 'Stress & adrenal axis', hpg: 'Gonadal hormones',
  hpt: 'Thyroid axis', cir: 'Circadian clocks', pp: 'Pineal & homeostatic hormones'
})
group('en', 'metabolism', 'Liver & gut metabolism', {
  ba: 'Bile acids', gut: 'Gut–liver axis', hsc: 'Stellate cells & fibrosis',
  kup: 'Kupffer cells & inflammation', lip: 'Hepatic lipogenesis', liv: 'Liver lobules',
  msl: 'Fatty liver disease', ket: 'Fasting & ketogenesis'
})
group('en', 'cells', 'Cellular maintenance', {
  aut: 'Autophagy', mit: 'Mitophagy', mtr: 'mTOR & AMPK nutrient sensing',
  pro: 'Proteostasis & proteasomes', upr: 'Unfolded protein response'
})
group('en', 'cells', 'Aging & senescence', {
  epi: 'Epigenetic clocks', hal: 'Hallmarks of aging', nad: 'NAD+ & sirtuins',
  par: 'Systemic aging factors', sasp: 'Senescence secretome', sen: 'Senescence markers',
  sly: 'Senotherapeutics', stc: 'Stem cell exhaustion', tel: 'Telomere attrition'
})

group('ep', 'genetics', '3D genome organization', {
  ab: 'Chromatin compartments', cohesin: 'Cohesin & loop extrusion',
  ctcf: 'CTCF boundaries', hic: 'Hi-C & topological domains',
  lad: 'Lamina-associated domains', mit: 'Mitotic chromosomes',
  'architectural chromatin multiway nested': 'Loops & chromatin hubs'
})
group('ep', 'genetics', 'Chromatin & histones', {
  fiber: 'Chromatin fibers', epi: 'Histone modifications', hp1: 'HP1 & heterochromatin',
  hrec: 'Histone recycling', nuc: 'Nucleosomes', 'sub var': 'Histone variants & subcomplexes',
  prc1: 'Polycomb PRC1', prc2: 'Polycomb PRC2', remodel: 'Chromatin remodeling'
})
group('ep', 'genetics', 'Transcriptional regulation', {
  atac: 'Chromatin accessibility', ep: 'Enhancer–promoter loops', erna: 'Enhancer RNA',
  pioneer: 'Pioneer factors', pol2: 'RNA polymerase II', se: 'Super-enhancers', track: 'Genomic tracks'
})
group('ep', 'genetics', 'Epigenetic regulation', {
  cpg: 'CpG methylation', 'tet tet1 tet2 tet3': 'TET demethylation',
  imp: 'Genomic imprinting', lnc: 'Long noncoding RNA', te: 'Transposable elements',
  tesil: 'Transposon silencing', xist: 'X chromosome inactivation'
})
group('ep', 'genetics', 'Alternative DNA structures', {
  cruciform: 'Cruciforms & hairpins', g4: 'G-quadruplexes', imotif: 'i-motifs',
  'hdna slipped': 'Triplexes & slipped DNA', zdna: 'Z-DNA', rloop: 'R-loops'
})
group('ep', 'genetics', 'Replication & telomeres', {
  repfork: 'Replication forks', telo: 'Shelterin & telomeres', telom: 'Telomerase'
})

group('ge', 'pharma', 'Genome editor delivery', {
  aav: 'AAV vectors', evlp: 'Virus-like particles', intein: 'Split inteins',
  lenti: 'Lentiviral vectors', lnp: 'Lipid nanoparticles', nonviral: 'Nonviral carriers'
})
group('ge', 'genetics', 'Base & prime editing', {
  abe: 'Adenine base editing', cbe: 'Cytosine base editing', bewin: 'Editing windows',
  'aybe cgbe cgbe1 daf gtbe ggbe': 'Base transversions', ddcbe: 'DdCBE',
  'taled mitobe': 'Mitochondrial base editing',
  'pe pe1 pe2 pe3 pe3b pe3max pe4 pe4max pe5 pe5max pe6a pe6b pe6c pe6d pe6g pe7 pemax': 'Prime editors',
  epegrna: 'Prime editing guide RNA', twinpe: 'Twin prime editing'
})
group('ge', 'genetics', 'Programmable nucleases', {
  cas12a: 'Cas12a', 'cas12f cas12j cas12b cas12i cas12 cas12i1 cas12i2 cas12i3 cas12l cas12m': 'Cas12 variants',
  'cas13 cas13a cas13d cas13b cas13bt cas13x1 cas13y': 'Cas13', fanzor: 'Fanzor', 'tnpb iscb tnpbmax': 'TnpB & IscB'
})
group('ge', 'genetics', 'Recombination & integration', {
  bridge: 'Bridge RNA', cast: 'CRISPR transposases', paste: 'PASTE integration',
  cre: 'Cre recombinase', recomb: 'Site-specific recombinases', safeharbor: 'Safe harbor loci'
})
group('ge', 'genetics', 'DNA repair & editing outcomes', {
  hdr: 'Homology-directed repair', mmej: 'Microhomology end joining',
  nhej: 'Nonhomologous end joining', repair: 'DNA repair pathways',
  ot: 'Off-target profiling', qc: 'Editing quality control'
})
group('ge', 'genetics', 'Epigenome editing & control', {
  crisproff: 'CRISPRoff', crispron: 'CRISPRon', histone: 'Histone editing',
  loop3d: 'Chromatin loop editing', 'crispra crispri': 'CRISPR activation & repression',
  ctrl: 'Inducible control', mplex: 'Multiplex editing'
})

group('pr', 'protein', 'Binding & biophysics', {
  bioph: 'Solution biophysics', bli: 'Biolayer interferometry', spr: 'Surface plasmon resonance',
  itc: 'Calorimetry', saxs: 'Small-angle X-ray scattering'
})
group('pr', 'imaging', 'Cryo-electron microscopy', {
  cem_2d: '2D classification', cem_3d: '3D reconstruction', cem_fsc: 'Resolution & validation',
  cem_grid: 'Cryo-EM grids', cem_plunge: 'Vitrification', 'cem_pick cem_ctf': 'Particle picking & CTF',
  cet: 'Cryo-electron tomography', fib: 'Cryo-FIB', sta: 'Subtomogram averaging'
})
group('pr', 'protein', 'X-ray crystallography', {
  diff: 'Diffraction', edens: 'Electron density', xloop: 'Crystal mounting', xrd: 'Crystallization'
})
group('pr', 'lab', 'Mass spectrometry', {
  dda: 'Data-dependent acquisition', dia: 'Data-independent acquisition',
  esi: 'Electrospray ionization', maldi: 'MALDI', ims: 'Ion mobility',
  orbital: 'Orbital traps', qtof: 'Time of flight', quad: 'Quadrupoles', ms1: 'MS1 spectra', ms2: 'MS2 fragmentation'
})
group('pr', 'protein', 'Structural mass spectrometry', {
  hdx: 'Hydrogen–deuterium exchange', native: 'Native MS', topdown: 'Top-down MS', xlms: 'Cross-linking MS'
})
group('pr', 'protein', 'Quantitative proteomics', {
  iso: 'Isobaric tags', silac: 'Isotope labeling', lc: 'Peptide chromatography',
  phospho: 'Phosphopeptide enrichment', ubiq: 'Ubiquitin enrichment',
  prep: 'Proteomics sample preparation', scprot: 'Single-cell proteomics'
})

group('mb', 'micro', 'Industrial microorganisms', {
  bacillus: 'Bacillus', cyanobacteria: 'Cyanobacteria', ecoli: 'E. coli', yeast: 'Yeasts',
  pseudomonas: 'Pseudomonas', 'acetogen methanotroph': 'Acetogens & methanotrophs',
  probiotic: 'Probiotics', quorum: 'Quorum sensing'
})
group('mb', 'engineering', 'Metabolic engineering', {
  bmc: 'Bacterial microcompartments', cofactor: 'Cofactor balance', fba: 'Metabolic flux',
  mfc: 'Microbial fuel cells', pha: 'Biopolymer production', valve: 'Metabolic control',
  'nrps pks': 'Peptide & polyketide synthases'
})
group('mb', 'engineering', 'Synthetic biology', {
  biosafety: 'Biocontainment', cellfree: 'Cell-free systems', dbtl: 'Biofoundries',
  dcas9: 'CRISPR gene regulation', gce: 'Genetic code expansion', microdroplet: 'Droplet screening',
  pace: 'Directed evolution', protocell: 'Protocells', sbol3: 'SBOL genetic parts',
  recombinase: 'Recombinase systems'
})
group('mb', 'engineering', 'Genetic circuits', {
  logic: 'Logic gates', optogenetics: 'Light-controlled circuits', toggle: 'Genetic switches',
  'oscillator repressilator': 'Oscillators'
})
group('mb', 'engineering', 'Bioreactors & cell production', {
  bioreactor: 'Stirred tanks', cho: 'CHO cell production', wave: 'Rocking bioreactors',
  perfusion: 'Perfusion systems', 'airlift pbr': 'Airlift & photobioreactors'
})
group('mb', 'lab', 'Bioprocess purification', {
  fplc: 'Protein chromatography', polish: 'Polishing steps', tff: 'Tangential flow filtration',
  viral: 'Viral clearance', 'lyo spray': 'Freeze & spray drying'
})
group('rn', 'engineering', 'Genetic circuits', {
  gate: 'Logic gates', motif: 'Regulatory motifs', osc: 'Oscillators', toggle: 'Genetic switches',
  opto: 'Light-controlled circuits', ribocasc: 'RNA cascades', 'sbol chassis recomb': 'Circuit components',
  txtl: 'Cell-free expression'
})
group('rn', 'genetics', 'RNA structure & switches', {
  aptamer: 'Aptamers', pknot: 'Pseudoknots', rg4: 'RNA G-quadruplexes',
  ribosw_on: 'Activating riboswitches', ribosw_off: 'Repressive riboswitches',
  ribozyme: 'Ribozymes', rnatherm: 'RNA thermometers', toehold: 'Toehold switches',
  'kissing origami': 'Kissing loops & RNA origami'
})
group('rn', 'genetics', 'RNA processing & transport', {
  lariat: 'Lariats', m6a: 'RNA methylation', splice: 'Splicing', 'decay granule': 'Decay & RNA granules',
  'export traffic': 'RNA export & transport', mrna: 'Capping & polyadenylation', polysome: 'Polysomes'
})
group('rn', 'pharma', 'Therapeutic RNA', {
  mrna_linear: 'Linear mRNA', circrna: 'Circular RNA', 'sarna tarna': 'Amplifying RNA',
  lnp: 'Lipid nanoparticles', 'galnac asgpr': 'GalNAc targeting', 'aoc lipophilic ev': 'Conjugates & vesicles',
  sup: 'Suppressor tRNA'
})
group('rn', 'genetics', 'RNA silencing & editing', {
  ago2: 'Argonaute', aso: 'Antisense oligonucleotides', sso: 'Splice switching',
  'adar adar1 adar2': 'ADAR editing', 'sirna dicer': 'siRNA & Dicer',
  'cas13 dcas13 cas13a cas13b cas13d cas13x cas7': 'RNA-targeting CRISPR'
})
group('sb', 'cells', 'Cytoskeleton & motors', {
  actin: 'Actin filaments', mt: 'Microtubules', dynein: 'Dynein', fa: 'Focal adhesions',
  if: 'Intermediate filaments', kinesin1: 'Kinesin', 'myosin5 myosin2 myosin2a myosin2b': 'Myosin'
})
group('sb', 'cells', 'Centrosomes & cell division', {
  centriole: 'Centrioles', centrosome: 'Centrosomes', cohesin: 'Cohesin', spindle: 'Mitotic spindle'
})
group('sb', 'cells', 'Cilia & flagella', {
  axoneme: 'Axonemes', cilium: 'Cilia', 'ift ifta iftb': 'Intraflagellar transport'
})
group('sb', 'cells', 'Vesicle trafficking', {
  snare: 'SNARE fusion', clathrin: 'Clathrin', dynamin: 'Dynamin', golgi: 'Golgi apparatus',
  'caveola macropino': 'Caveolae & macropinocytosis', 'copi copii': 'COPI & COPII vesicles',
  endo: 'Endosomes', mvb: 'Multivesicular bodies'
})
group('sb', 'cells', 'Lysosomes & lipid storage', {
  ld: 'Lipid droplets', lyso: 'Lysosomes', perox: 'Peroxisomes', tfeb: 'TFEB signaling'
})
group('sb', 'cells', 'Endoplasmic reticulum', {
  erpm: 'Plasma membrane contacts', mam: 'Mitochondrial contacts', rer: 'Rough ER', ser: 'Smooth ER', sec61: 'Sec61 translocation'
})
group('sb', 'cells', 'Nuclear transport', { npc: 'Nuclear pores', ran: 'Ran transport cycle' })
group('sb', 'cells', 'Biomolecular condensates', {
  llps_wetting: 'Droplet wetting', 'llps_aging llps_gel llps_maturation': 'Condensate maturation',
  'llps_janus llps_triple llps_nucleolus': 'Multiphase condensates',
  llps: 'Phase separation & fusion', phase: 'Phase diagrams', rnp: 'RNA granules'
})
group('pl', 'nature', 'Plant anatomy & transport', {
  cell: 'Plant cells', cellwall: 'Cell walls', pd: 'Plasmodesmata', root: 'Root architecture',
  casparian: 'Root endodermis', stoma: 'Stomata', phloem: 'Phloem', xylem: 'Xylem', venation: 'Leaf venation'
})
group('pl', 'nature', 'Plant development', {
  auxin: 'Auxin', hormone: 'Plant hormones', sam: 'Shoot meristems', floral: 'Floral development',
  flower: 'Flower anatomy', fert: 'Pollination & fertilization', seed: 'Seeds & germination'
})
group('pl', 'nature', 'Photosynthesis', {
  antenna: 'Light harvesting', c3: 'C3 plants', c4: 'C4 plants', cam: 'CAM plants', calvin: 'Calvin cycle',
  'chloroplast plastid': 'Chloroplasts & plastids', curve: 'Photosynthetic response curves',
  'rubisco photoresp': 'Rubisco & photorespiration', 'carboxysome pyrenoid': 'Carbon concentration',
  thylakoid: 'Thylakoids', zscheme: 'Photosynthetic electron transport'
})
group('pl', 'nature', 'Plant interactions & stress', {
  'amf ecm': 'Mycorrhizae', nodule: 'Root nodules', 'immunity nlr': 'Plant immunity', stress: 'Environmental stress'
})
group('pl', 'nature', 'Plant biotechnology', {
  agro: 'Agrobacterium', biolistic: 'Plant transformation & culture', hydro: 'Hydroponics',
  pheno: 'Plant phenotyping', pbr: 'Algal cultivation'
})
group('pl', 'nature', 'Carbon & ecosystems', {
  agrofor: 'Agroforestry', bluec: 'Coastal blue carbon', ccus: 'Carbon capture', soc: 'Soil organic carbon'
})
group('el', 'chem', 'Electrochemical measurements', {
  '3elec': 'Three-electrode cells', cv: 'Cyclic voltammetry', eis: 'Impedance spectroscopy',
  hcell: 'H-cells', 'rrde rde': 'Rotating electrodes', secm: 'Electrochemical microscopy',
  spec: 'Operando spectroscopy', 'tafel bv evans': 'Electrode kinetics', pourbaix: 'Pourbaix diagrams',
  edlc: 'Double layers', marcus: 'Electron transfer'
})
group('el', 'chem', 'Energy storage & conversion', {
  'li na k': 'Metal-ion batteries', ssb: 'Solid-state batteries', rfb: 'Flow batteries',
  'pem pemfc pemwe aemwe aem aemfc dmfc': 'Membrane fuel cells & electrolysis',
  'soec sofc pcec pcfc r': 'Ceramic fuel cells & electrolysis',
  co2rr: 'Carbon dioxide reduction', nrr: 'Nitrogen reduction'
})
group('el', 'chem', 'Catalysis & porous materials', {
  biocat: 'Biocatalysis', chiral: 'Asymmetric catalysis', 'hetcat sabatier': 'Heterogeneous catalysis',
  nano: 'Nanocatalysts', sac: 'Single-atom catalysts', surf: 'Surface reactions',
  xcoup: 'Cross-coupling', 'mof cof': 'Porous frameworks', zeo: 'Zeolites'
})
group('el', 'chem', 'Photochemistry & solar energy', {
  mphoto: 'Flow photochemistry', photo: 'Photoelectrochemistry', predox: 'Photoredox catalysis',
  solar: 'Solar cells', sws: 'Solar water splitting'
})
group('el', 'chem', 'Green chemistry', {
  dac: 'Direct air capture', gmet: 'Green chemistry metrics', gsep: 'Green separations',
  lca: 'Life cycle assessment', mech: 'Mechanochemistry', 'mw sono': 'Microwaves & sonochemistry',
  scco2: 'Supercritical carbon dioxide', upcyc: 'Polymer upcycling'
})

group('ch', 'pharma', 'Antibody–drug conjugates', {
  adc_pep: 'Peptide linkers', adc: 'Conjugate linkers', adc_payload: 'Drug payloads'
})
group('ch', 'pharma', 'Protein degraders', {
  crbn_linker: 'Cereblon linkers', 'crbn het': 'Cereblon ligands',
  glue: 'Molecular glues', 'vhl e3': 'VHL & E3 ligands'
})
group('ch', 'chem', 'Macrocycles & cyclic peptides', {
  cyc_tetra: 'Cyclic tetrapeptides', cyc_penta: 'Cyclic pentapeptides', 'cyc stapled rcm': 'Constrained peptides',
  'benzomacrolactam macrolactam': 'Macrolactams', benzomacrolactone: 'Macrolactones'
})
group('ch', 'chem', 'Medicinal chemistry scaffolds', {
  bio3d: 'Saturated bioisosteres', fl: 'Fluorinated building blocks'
})
group('ch', 'chem', 'Click chemistry & conjugation', {
  clk_pal: 'Photoaffinity labels', 'clk_tz clk_stco clk_tco clk_dtco': 'Tetrazines & cyclooctenes',
  'clk_bcn clk_dbco clk_dibo clk_difo2 clk_difo3 clk_barac': 'Strained cycloalkynes',
  clk: 'Conjugation handles & tags'
})
group('ch', 'chem', 'Covalent warheads', {
  'cov_alpha cov_acrylamide': 'Acrylamides & derivatives',
  'cov_boronic cov_pinacol cov_benzoxaborole': 'Boron compounds',
  'cov_fluorosulfate cov_sulfonyl cov_sufex': 'Sulfur fluorides',
  'cov_butynamide cov_propiolamide cov_vinyl': 'Alkynes & vinyl groups',
  cov: 'Reactive groups & inhibitors'
})
group('ch', 'pharma', 'Lipid nanoparticles', {
  lnp_asym: 'Asymmetric lipids', lnp_lipidoid: 'Lipidoids', lnp_ketal: 'Ketal lipids', lnp: 'Delivery & helper lipids'
})
group('ch', 'pharma', 'Radiopharmaceuticals', {
  rad_f18: 'Fluorine-18 tracers', 'rad_dota rad_dotaga rad_nota rad_noda': 'Macrocyclic chelators',
  rad: 'Chelators & targeting ligands'
})

// Virion IDs start with individual species names. The collection gives the shared subject.
group('vr', 'micro', 'Virus structure', {
  'Viral Capsid Architecture': 'Viral capsids', 'Large Capsids & Fiber Spikes': 'Large capsids & spikes',
  'Coronavirus & Nidovirus Virions': 'Coronaviruses & nidoviruses', 'Rhabdovirus Bullet Virions': 'Rhabdoviruses',
  'Filovirus Filamentous Virions': 'Filoviruses', 'Pleomorphic, Flavivirus & Poxvirus Virions': 'Pleomorphic & enveloped viruses',
  'Lentivirus & Retrovirus Virions': 'Retroviruses', 'Influenza & Orthomyxovirus Virions': 'Influenza viruses',
  'Subviral Agents, Viroids & Prions': 'Viroids, prions & subviral agents'
})
group('vr', 'micro', 'Viral life cycle', {
  'Reverse Transcription & Proviral Integration': 'Reverse transcription & integration',
  'Viral Polymerases & Genome Replication': 'Genome replication',
  'Viral Receptor Attachment & Entry': 'Attachment & entry',
  'Viral Budding & ESCRT Scission': 'Budding & release',
  'Antigenic Drift, Shift & Viral Evolution': 'Viral evolution',
  'Viral Replication Organelles & DMVs': 'Replication organelles',
  'Viral Membrane Fusion Machines': 'Membrane fusion'
})
group('vr', 'micro', 'Bacteriophages', {
  'Bacteriophage Lifecycles & Host Defense': 'Phage life cycles',
  'Siphovirus, Podovirus & Filamentous Phages': 'Short-tailed & filamentous phages',
  'Myovirus Contractile Bacteriophages': 'Contractile tails'
})
group('vr', 'immune', 'Innate antiviral immunity', {
  'cGAS-STING Antiviral DNA Sensing': 'cGAS–STING', 'Intrinsic Antiviral Restriction Factors': 'Restriction factors',
  'Interferon & ISG Antiviral State': 'Interferons', 'RIG-I / MDA5 & MAVS Antiviral Filaments': 'RIG-I, MDA5 & MAVS',
  'Endosomal Viral TLR Sensors': 'Endosomal Toll-like receptors',
  'Complement Activation Cascades': 'Complement activation', 'Complement C5b-9 MAC Lytic Pore': 'Membrane attack complex'
})
group('vr', 'immune', 'Adaptive antiviral immunity', {
  'Neutralizing & bnAb Fab Footprints': 'Neutralizing antibodies',
  'Class-Switch Recombination & AID Editing': 'Class switching',
  'Antibody Isotypes & Engineered Formats': 'Antibody isotypes & formats',
  'Germinal Center & Affinity Maturation': 'Germinal centers',
  'MHC-Peptide-TCR Viral Recognition': 'Antigen recognition',
  'V(D)J Recombination & Immune Repertoire': 'V(D)J recombination'
})
group('vr', 'pharma', 'Vaccines & antivirals', {
  'Nanoparticle Mosaic Vaccine Scaffolds': 'Nanoparticle vaccines',
  'mRNA-LNP & Next-Gen Vaccine Platforms': 'RNA vaccines', 'Antiviral Mechanisms of Action': 'Antiviral drugs'
})
group('vr', 'lab', 'Virology labs', {
  'Virology & Serology Neutralization Assays': 'Neutralization assays',
  'BSL-3 & BSL-4 High-Containment Biosafety': 'High-containment laboratories'
})
group('vr', 'micro', 'Epidemiology & surveillance', {
  'SEIR & R0 Epidemiological Modeling': 'Epidemic models',
  'Genomic Epidemiology & Phylodynamics': 'Genomic epidemiology',
  'Wastewater & Environmental Surveillance': 'Wastewater surveillance'
})
