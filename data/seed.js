// Seed data for NIJMR / NexorPub Portal
// Covers: Published Papers, Issues, Journals, Manuscripts (Author & Editorial), Reviewers, Editorial Board, Blogs, Messages

const INITIAL_DATA = {
  journals: [
    {
      id: 'nijmr',
      name: 'NIJMR',
      fullName: 'Nexoresha International Journal of Multidisciplinary Research',
      area: 'Multidisciplinary',
      issn: '2583-3480',
      frequency: 'Monthly',
      impactFactor: '4.8',
      avgDecisionDays: 21,
      description: 'Flagship peer-reviewed, open-access multidisciplinary journal publishing original research across computing, earth sciences, life sciences, physics, and social innovation.',
      accent: '#4A151B'
    },
    {
      id: 'computing-frontiers',
      name: 'Computing Frontiers',
      fullName: 'Computing Frontiers',
      area: 'Computer science',
      issn: '2583-3499',
      frequency: 'Monthly',
      impactFactor: '5.1',
      avgDecisionDays: 19,
      description: 'Algorithms, distributed systems, machine learning, graph neural networks, and sustainable edge computing.',
      accent: '#1D3C2B'
    },
    {
      id: 'earth-climate',
      name: 'Earth & Climate',
      fullName: 'Earth & Climate',
      area: 'Earth science',
      issn: '2583-3502',
      frequency: 'Monthly',
      impactFactor: '4.6',
      avgDecisionDays: 22,
      description: 'Urban microclimates, coastal ecology, hydrological resilience, and climate adaptation modeling.',
      accent: '#234734'
    },
    {
      id: 'molecular-systems',
      name: 'Molecular Systems',
      fullName: 'Molecular Systems',
      area: 'Life sciences',
      issn: '2583-3510',
      frequency: 'Monthly',
      impactFactor: '4.9',
      avgDecisionDays: 20,
      description: 'Cellular dynamics, tissue regeneration, single-cell transcriptomics, and computational biology.',
      accent: '#5A1A22'
    },
    {
      id: 'applied-physics',
      name: 'Applied Physics',
      fullName: 'Applied Physics',
      area: 'Physics',
      issn: '2583-3529',
      frequency: 'Monthly',
      impactFactor: '4.4',
      avgDecisionDays: 23,
      description: 'Photonics, thin-film optical sensing, metamaterials, and layered light-transport systems.',
      accent: '#3B2C1E'
    }
  ],

  issues: [
    { id: 'v8-i12', volume: 8, issue: 12, month: 'December', year: 2026, label: 'December 2026', articleCount: 42, isCurrent: true },
    { id: 'v8-i11', volume: 8, issue: 11, month: 'November', year: 2026, label: 'November 2026', articleCount: 38, isCurrent: false },
    { id: 'v8-i10', volume: 8, issue: 10, month: 'October', year: 2026, label: 'October 2026', articleCount: 35, isCurrent: false },
    { id: 'v8-i9', volume: 8, issue: 9, month: 'September', year: 2026, label: 'September 2026', articleCount: 36, isCurrent: false },
    { id: 'v7-i12', volume: 7, issue: 12, month: 'December', year: 2025, label: 'December 2025', articleCount: 40, isCurrent: false },
    { id: 'v7-i11', volume: 7, issue: 11, month: 'November', year: 2025, label: 'November 2025', articleCount: 34, isCurrent: false }
  ],

  papers: [
    {
      id: 'art-101',
      manuscriptId: 'NP-2610',
      title: 'Graph neural networks for predicting urban traffic at scale',
      authors: ['Isha Mehta', 'Kabir Rao', 'Li Chen'],
      journal: 'Computing Frontiers',
      area: 'Computer science',
      issueId: 'v8-i12',
      publishedDate: '2026-12-24',
      displayDate: '24 Dec 2026',
      year: 2026,
      reads: 4826,
      doi: '10.5281/nijmr.2026.81201',
      keywords: ['Graph neural networks', 'Urban mobility', 'Traffic forecasting', 'Spatio-temporal'],
      abstract: 'Rapid urbanization places unprecedented demand on metropolitan road networks. We introduce a hierarchical spatio-temporal graph neural network that captures dynamic corridor congestion across 14,000 intersections in real time while reducing inference latency by 43% compared with transformer baselines.'
    },
    {
      id: 'art-102',
      manuscriptId: 'NP-2611',
      title: 'How coastal forests buffer cities from extreme heat',
      authors: ['Tara Bose', 'Daniel Park'],
      journal: 'Earth & Climate',
      area: 'Earth science',
      issueId: 'v8-i12',
      publishedDate: '2026-12-21',
      displayDate: '21 Dec 2026',
      year: 2026,
      reads: 3210,
      doi: '10.5281/nijmr.2026.81202',
      keywords: ['Coastal forests', 'Urban heat island', 'Evapotranspiration', 'Microclimate'],
      abstract: 'Using five years of thermal satellite imagery and ground-level sensor transects across twelve port cities, this study quantifies how intact mangrove and coastal woodland belts lower peak daytime land-surface temperatures by up to 3.8 °C within 2.5 kilometers inland.'
    },
    {
      id: 'art-103',
      manuscriptId: 'NP-2612',
      title: 'Mapping cell states during early tissue regeneration',
      authors: ['Zoya Khan', 'Mira Iyer', 'Sam Roy'],
      journal: 'Molecular Systems',
      area: 'Life sciences',
      issueId: 'v8-i12',
      publishedDate: '2026-12-18',
      displayDate: '18 Dec 2026',
      year: 2026,
      reads: 2307,
      doi: '10.5281/nijmr.2026.81203',
      keywords: ['Tissue regeneration', 'Single-cell RNA-seq', 'Cell plasticity', 'Lineage tracing'],
      abstract: 'Single-cell multi-omic profiling reveals transient progenitor states that emerge within 12 hours of epithelial injury. We reconstruct a probabilistic lineage map identifying three conserved transcriptional switches required for scar-free repair.'
    },
    {
      id: 'art-104',
      manuscriptId: 'NP-2614',
      title: 'Light transport in layered optical materials',
      authors: ['Alex Lin', 'Aditya Choudhary'],
      journal: 'Applied Physics',
      area: 'Physics',
      issueId: 'v8-i12',
      publishedDate: '2026-12-15',
      displayDate: '15 Dec 2026',
      year: 2026,
      reads: 1945,
      doi: '10.5281/nijmr.2026.81204',
      keywords: ['Photonics', 'Layered media', 'Radiative transfer', 'Optical coatings'],
      abstract: 'We derive an analytical transfer-matrix formulation for anisotropic multilayered dielectric stacks, validated against interferometric measurements across the visible and near-infrared spectrum.'
    },
    {
      id: 'art-105',
      manuscriptId: 'NP-2608',
      title: 'Federated learning under intermittent rural connectivity',
      authors: ['Rohan Verma', 'Nadia Al-Mansoor'],
      journal: 'Computing Frontiers',
      area: 'Computer science',
      issueId: 'v8-i12',
      publishedDate: '2026-12-11',
      displayDate: '11 Dec 2026',
      year: 2026,
      reads: 1780,
      doi: '10.5281/nijmr.2026.81205',
      keywords: ['Federated learning', 'Edge AI', 'Delay-tolerant networks', 'Compression'],
      abstract: 'An asynchronous gradient-quantization protocol enables collaborative medical imaging models to train reliably across rural clinics experiencing 60% packet loss and multi-hour link outages.'
    },
    {
      id: 'art-106',
      manuscriptId: 'NP-2605',
      title: 'Monsoon variability and groundwater recharge in semi-arid basins',
      authors: ['S. Krishnan', 'Elena Popova'],
      journal: 'Earth & Climate',
      area: 'Earth science',
      issueId: 'v8-i12',
      publishedDate: '2026-12-06',
      displayDate: '06 Dec 2026',
      year: 2026,
      reads: 1624,
      doi: '10.5281/nijmr.2026.81206',
      keywords: ['Hydrology', 'Groundwater recharge', 'Monsoon', 'Semi-arid'],
      abstract: 'Combining GRACE satellite gravimetry with 400 piezometric wells, we demonstrate that short-duration extreme rainfall events contribute disproportionately less to deep aquifer recharge than steady moderate monsoons.'
    },
    {
      id: 'art-107',
      manuscriptId: 'NP-2598',
      title: 'Quantum dot photodetectors for low-light spectroscopy',
      authors: ['Henrik Lindqvist', 'Priya Nair'],
      journal: 'Applied Physics',
      area: 'Physics',
      issueId: 'v8-i11',
      publishedDate: '2026-11-22',
      displayDate: '22 Nov 2026',
      year: 2026,
      reads: 1412,
      doi: '10.5281/nijmr.2026.81101',
      keywords: ['Quantum dots', 'Photodetectors', 'Spectroscopy', 'Nanomaterials'],
      abstract: 'Colloidal PbS quantum dot arrays passivated with halide ligands achieve external quantum efficiencies exceeding 78% at 1310 nm with dark currents below 2 nA/cm2.'
    },
    {
      id: 'art-108',
      manuscriptId: 'NP-2591',
      title: 'Metabolic rewiring in drought-tolerant millet cultivars',
      authors: ['Kavita Deshmukh', 'omar Farooq'],
      journal: 'Molecular Systems',
      area: 'Life sciences',
      issueId: 'v8-i11',
      publishedDate: '2026-11-14',
      displayDate: '14 Nov 2026',
      year: 2026,
      reads: 1290,
      doi: '10.5281/nijmr.2026.81102',
      keywords: ['Pearl millet', 'Drought tolerance', 'Metabolomics', 'Crop resilience'],
      abstract: 'Targeted LC-MS metabolomics identifies proline and raffinose family oligosaccharide accumulation kinetics that distinguish high-yield dryland millet varieties under prolonged soil moisture deficit.'
    },
    {
      id: 'art-109',
      manuscriptId: 'NP-2584',
      title: 'Zero-knowledge proofs for verifiable academic credentialing',
      authors: ['Marcus Vance', 'Ananya Sen'],
      journal: 'Computing Frontiers',
      area: 'Computer science',
      issueId: 'v8-i10',
      publishedDate: '2026-10-19',
      displayDate: '19 Oct 2026',
      year: 2026,
      reads: 2150,
      doi: '10.5281/nijmr.2026.81001',
      keywords: ['Zero-knowledge proofs', 'Digital credentials', 'Privacy', 'Cryptography'],
      abstract: 'We present a lightweight zk-SNARK verification scheme allowing graduates to prove degree conferral and GPA thresholds without revealing full academic transcripts.'
    },
    {
      id: 'art-110',
      manuscriptId: 'NP-2576',
      title: 'Estuarine sediment carbon sequestration under sea-level rise',
      authors: ['Claire Moreau', 'Ravi Kulkarni'],
      journal: 'Earth & Climate',
      area: 'Earth science',
      issueId: 'v8-i9',
      publishedDate: '2026-09-12',
      displayDate: '12 Sep 2026',
      year: 2026,
      reads: 1185,
      doi: '10.5281/nijmr.2026.80901',
      keywords: ['Blue carbon', 'Estuaries', 'Sea-level rise', 'Sediment cores'],
      abstract: 'Radiometric dating of 36 estuarine sediment cores reveals vertical accretion rates that outpace regional sea-level rise when tidal marsh vegetation remains undisturbed.'
    },
    {
      id: 'art-111',
      manuscriptId: 'NP-2520',
      title: 'Benchmarking multilingual retrieval-augmented generation pipelines',
      authors: ['Devika Menon', 'Jonas Weber'],
      journal: 'Computing Frontiers',
      area: 'Computer science',
      issueId: 'v7-i12',
      publishedDate: '2025-12-18',
      displayDate: '18 Dec 2025',
      year: 2025,
      reads: 3490,
      doi: '10.5281/nijmr.2025.71201',
      keywords: ['RAG', 'Multilingual NLP', 'Information retrieval', 'Evaluation'],
      abstract: 'An open benchmark across 14 South Asian and European languages evaluating dense retrieval, cross-lingual reranking, and citation faithfulness in scientific QA.'
    },
    {
      id: 'art-112',
      manuscriptId: 'NP-2512',
      title: 'Urban aerosol dispersion in street canyons with green facades',
      authors: ['Lucas Meyer', 'Fatima Zahra'],
      journal: 'Earth & Climate',
      area: 'Earth science',
      issueId: 'v7-i11',
      publishedDate: '2025-11-09',
      displayDate: '09 Nov 2025',
      year: 2025,
      reads: 1520,
      doi: '10.5281/nijmr.2025.71101',
      keywords: ['Air quality', 'Green infrastructure', 'CFD', 'Street canyons'],
      abstract: 'Large-eddy simulations coupled with wind-tunnel validation show how porous vegetated facades alter vortex shedding and reduce pedestrian-level PM2.5 concentrations by 19%.'
    }
  ],

  savedPaperIds: ['art-102'],

  manuscripts: [
    {
      id: 'NP-2648',
      regId: '102648',
      title: 'Energy-aware scheduling for distributed edge networks',
      journal: 'Computing Frontiers',
      area: 'Computer science',
      articleType: 'Research article',
      authorName: 'Arjun Patel',
      authorEmail: 'arjun.patel@iitb.example.edu',
      affiliation: 'Institute of Technology, Mumbai',
      coAuthors: ['Sneha Kulkarni'],
      abstract: 'We propose an energy-proportional task scheduler for heterogeneous edge clusters that jointly optimizes battery longevity and tail-latency SLAs under bursty IoT workloads.',
      keywords: ['Edge computing', 'Energy efficiency', 'Task scheduling'],
      fileName: 'edge-scheduling-v1.docx',
      status: 'Decision due',
      submittedDate: '2026-12-04',
      updatedDate: '2026-12-24',
      assignedReviewers: ['Anya Rao', 'Leo Kim'],
      reviews: [
        {
          reviewer: 'Anya Rao',
          recommendation: 'Minor revision',
          comments: 'Strong empirical evaluation on real edge testbeds. Please clarify the thermal throttling assumptions in Section 4.2 and add a comparison with DVFS-aware baselines.',
          date: '2026-12-22'
        },
        {
          reviewer: 'Leo Kim',
          recommendation: 'Accept',
          comments: 'Well-written manuscript with reproducible scripts and clear ablation studies. Ready for publication after minor typographical fixes.',
          date: '2026-12-23'
        }
      ],
      editorNote: 'Both peer review reports have been received. Editorial decision is pending.',
      feePaid: false,
      formsSubmitted: false
    },
    {
      id: 'NP-2651',
      regId: '102651',
      title: 'Acoustic monitoring of coral reef biodiversity',
      journal: 'Earth & Climate',
      area: 'Earth science',
      articleType: 'Research article',
      authorName: 'Meera Nair',
      authorEmail: 'meera.nair@ocean.example.org',
      affiliation: 'Marine Ecology Lab, Kochi',
      coAuthors: ['Thomas Bell'],
      abstract: 'Passive underwater hydrophone arrays paired with self-supervised bioacoustic embeddings distinguish healthy vs. bleached reef soundscapes with 92% accuracy.',
      keywords: ['Bioacoustics', 'Coral reefs', 'Biodiversity'],
      fileName: 'coral-acoustics-v1.docx',
      status: 'Screening',
      submittedDate: '2026-12-23',
      updatedDate: '2026-12-23',
      assignedReviewers: [],
      reviews: [],
      editorNote: 'Initial editorial screening in progress. Formatting and plagiarism checks passed.',
      feePaid: false,
      formsSubmitted: false
    },
    {
      id: 'NP-2637',
      regId: '102637',
      title: 'Protein folding dynamics in crowded cellular environments',
      journal: 'Molecular Systems',
      area: 'Life sciences',
      articleType: 'Research article',
      authorName: 'Dr. Vikram Rao',
      authorEmail: 'v.rao@biochem.example.edu',
      affiliation: 'Centre for Cellular Studies',
      coAuthors: [],
      abstract: 'Coarse-grained molecular dynamics simulations quantify how macromolecular crowding shifts folding free-energy barriers for nascent multi-domain proteins.',
      keywords: ['Protein folding', 'Macromolecular crowding', 'Molecular dynamics'],
      fileName: 'protein-folding-v1.docx',
      status: 'In review',
      submittedDate: '2026-12-10',
      updatedDate: '2026-12-18',
      assignedReviewers: ['Maya Das', 'Nisha Roy'],
      reviews: [],
      editorNote: 'Invitations sent to 2 subject reviewers. Review reports awaited.',
      feePaid: false,
      formsSubmitted: false
    },
    {
      id: 'NP-2640',
      regId: '102640',
      title: 'Optical sensing in thin films',
      journal: 'Applied Physics',
      area: 'Physics',
      articleType: 'Research article',
      authorName: 'Elena Rostova',
      authorEmail: 'elena.rostova@photonics.example.edu',
      affiliation: 'National Photonics Institute',
      coAuthors: ['K. Subramanian'],
      abstract: 'Ultra-thin chalcogenide films exhibit high-sensitivity refractive index shifts suitable for label-free biosensing at room temperature.',
      keywords: ['Thin films', 'Optical sensing', 'Biosensors'],
      fileName: 'optical-sensing-v2.docx',
      status: 'Accepted',
      submittedDate: '2026-11-28',
      updatedDate: '2026-12-20',
      assignedReviewers: ['Ivan Lee', 'Abel Cole'],
      reviews: [
        {
          reviewer: 'Ivan Lee',
          recommendation: 'Accept',
          comments: 'Clean experimental setup and convincing sensitivity benchmarks.',
          date: '2026-12-16'
        }
      ],
      editorNote: 'Manuscript accepted! Please complete the publication fee and author undertaking/copyright forms to schedule publication.',
      feePaid: false,
      formsSubmitted: false
    },
    {
      id: 'NP-2621',
      regId: '102621',
      title: 'Adaptive routing for smart city networks',
      journal: 'Computing Frontiers',
      area: 'Computer science',
      articleType: 'Research article',
      authorName: 'Arjun Patel',
      authorEmail: 'arjun.patel@iitb.example.edu',
      affiliation: 'Institute of Technology, Mumbai',
      coAuthors: [],
      abstract: 'Reinforcement-learning-guided packet routing reduces municipal sensor network congestion during emergency response events.',
      keywords: ['Smart cities', 'Adaptive routing', 'Reinforcement learning'],
      fileName: 'adaptive-routing-v1.docx',
      status: 'Revision',
      submittedDate: '2026-11-15',
      updatedDate: '2026-12-19',
      assignedReviewers: ['Anya Rao'],
      reviews: [
        {
          reviewer: 'Anya Rao',
          recommendation: 'Minor revision',
          comments: 'Please include packet-drop sensitivity curves for 500+ node topologies and upload your revised manuscript by 2 January 2027.',
          date: '2026-12-18'
        }
      ],
      editorNote: 'Revision requested: Upload your revised manuscript and response to reviewers by 2 January 2027.',
      feePaid: false,
      formsSubmitted: false
    },
    {
      id: 'NP-2653',
      regId: '102653',
      title: 'Preliminary note on synthetic dataset bias',
      journal: 'NIJMR',
      area: 'Multidisciplinary',
      articleType: 'Short communication',
      authorName: 'Samir Gupta',
      authorEmail: 'samir@example.org',
      affiliation: 'Independent Researcher',
      coAuthors: [],
      abstract: 'A brief empirical note examining distributional drift in synthetic benchmark corpora.',
      keywords: ['Synthetic data', 'Dataset bias'],
      fileName: 'synthetic-bias.docx',
      status: 'Rejected',
      submittedDate: '2026-12-12',
      updatedDate: '2026-12-17',
      assignedReviewers: [],
      reviews: [],
      editorNote: 'Declined at editorial screening due to insufficient empirical validation and scope mismatch.',
      feePaid: false,
      formsSubmitted: false
    },
    {
      id: 'NP-2614',
      regId: '102614',
      title: 'Light transport in layered optical materials',
      journal: 'Applied Physics',
      area: 'Physics',
      articleType: 'Research article',
      authorName: 'Alex Lin',
      authorEmail: 'alex.lin@optics.example.edu',
      affiliation: 'Pacific Optics Lab',
      coAuthors: ['Aditya Choudhary'],
      abstract: 'We derive an analytical transfer-matrix formulation for anisotropic multilayered dielectric stacks, validated against interferometric measurements across the visible and near-infrared spectrum.',
      keywords: ['Photonics', 'Layered media', 'Radiative transfer'],
      fileName: 'light-transport-final.docx',
      status: 'Published',
      submittedDate: '2026-10-29',
      updatedDate: '2026-12-15',
      assignedReviewers: ['Ivan Lee', 'Abel Cole'],
      reviews: [
        {
          reviewer: 'Ivan Lee',
          recommendation: 'Accept',
          comments: 'Rigorous derivation and clear experimental agreement.',
          date: '2026-11-20'
        }
      ],
      editorNote: 'Published in Volume 8, Issue 12 (December 2026). Certificates and confirmation letters are ready.',
      doi: '10.5281/nijmr.2026.81204',
      issueId: 'v8-i12',
      publishedDate: '2026-12-15',
      feePaid: true,
      formsSubmitted: true
    }
  ],

  reviewers: [
    { id: 'rev-1', name: 'Anya Rao', role: 'Associate editor', area: 'Computer science', affiliation: 'IIIT Bangalore', activeCount: 2, email: 'anya.rao@nijmr.org' },
    { id: 'rev-2', name: 'Leo Kim', role: 'Subject reviewer', area: 'Computer science', affiliation: 'KAIST Distributed Systems Lab', activeCount: 1, email: 'leo.kim@nijmr.org' },
    { id: 'rev-3', name: 'Maya Das', role: 'Subject reviewer', area: 'Life sciences', affiliation: 'NCBS Bengaluru', activeCount: 1, email: 'maya.das@nijmr.org' },
    { id: 'rev-4', name: 'Ella Hart', role: 'Subject editor', area: 'Earth science', affiliation: 'ETH Zurich Climate Group', activeCount: 0, email: 'ella.hart@nijmr.org' },
    { id: 'rev-5', name: 'Nisha Roy', role: 'Subject reviewer', area: 'Life sciences', affiliation: 'University of Toronto', activeCount: 1, email: 'nisha.roy@nijmr.org' },
    { id: 'rev-6', name: 'Abel Cole', role: 'Subject editor', area: 'Physics', affiliation: 'Imperial College London', activeCount: 1, email: 'abel.cole@nijmr.org' },
    { id: 'rev-7', name: 'Ivan Lee', role: 'Subject editor', area: 'Physics', affiliation: 'NUS Photonics Centre', activeCount: 1, email: 'ivan.lee@nijmr.org' }
  ],

  editorialBoard: [
    { name: 'Prof. Mira Shah', title: 'Editor-in-chief', area: 'Multidisciplinary & Research Ethics', affiliation: 'Nexoresha Academic Council' },
    { name: 'Dr. Anya Rao', title: 'Associate editor', area: 'Computer science & AI Systems', affiliation: 'IIIT Bangalore' },
    { name: 'Dr. Ella Hart', title: 'Subject editor', area: 'Earth & Climate Sciences', affiliation: 'ETH Zurich' },
    { name: 'Dr. Abel Cole', title: 'Subject editor', area: 'Applied Physics & Photonics', affiliation: 'Imperial College London' },
    { name: 'Dr. Ivan Lee', title: 'Subject editor', area: 'Optical Materials & Engineering', affiliation: 'National University of Singapore' }
  ],

  blogs: [
    {
      id: 'blogOne',
      title: 'Writing an abstract across disciplines',
      date: '14 Dec 2026',
      readTime: '4 min read',
      author: 'Prof. Mira Shah',
      excerpt: 'How to structure background, methodology, quantitative findings, and broader significance for a multidisciplinary readership.',
      content: [
        'A strong multidisciplinary abstract bridges specialist rigor and broad accessibility. Readers outside your immediate subfield should grasp why the problem matters within the first two sentences.',
        'Aim for 150 to 250 words structured around four clear beats: context, gap, method, and key quantitative result. Avoid undefined acronyms and cite specific improvements rather than vague adjectives.',
        'Finally, choose 4 to 6 indexing keywords that complement—rather than duplicate—words already present in your title.'
      ]
    },
    {
      id: 'blogTwo',
      title: 'Responding to reviewer comments',
      date: '02 Dec 2026',
      readTime: '5 min read',
      author: 'Dr. Anya Rao',
      excerpt: 'Practical templates for organizing point-by-point rebuttals, highlighting manuscript changes, and addressing methodological critiques.',
      content: [
        'Treat every peer review report as a collaborative stress test of your argument. Begin your response letter by thanking the editors and reviewers for their time, then summarize the major revisions made.',
        'Number every comment and respond point-by-point. Quote the exact section or line range where changes appear in the revised manuscript.',
        'When you respectfully disagree with a suggestion, support your rationale with additional data, citations, or sensitivity analyses rather than assertions.'
      ]
    },
    {
      id: 'blogThree',
      title: 'Before you upload a manuscript',
      date: '19 Nov 2026',
      readTime: '3 min read',
      author: 'NIJMR Editorial Office',
      excerpt: 'A pre-submission checklist covering anonymization for double-blind review, figure resolution, ethical disclosures, and author metadata.',
      content: [
        'Because NIJMR operates double-blind peer review, ensure your main manuscript file omits author names, institutional affiliations, and self-identifying grant numbers.',
        'Verify that all figures are legible at 300 DPI, tables use editable text rather than screenshots, and references follow a consistent citation style.',
        'Double-check corresponding author email addresses and co-author name spellings, as these are used directly for DOI registration and publication certificates.'
      ]
    }
  ],

  messages: [
    {
      id: 'msg-1',
      paperId: 'NP-2621',
      subject: 'Revision deadline reminder — NP-2621',
      from: 'NIJMR Editorial Office',
      date: '2026-12-19',
      body: 'Dear Arjun Patel, reviewers have requested minor revisions for "Adaptive routing for smart city networks". Please upload your revised manuscript and response letter by 2 January 2027.'
    },
    {
      id: 'msg-2',
      paperId: 'NP-2640',
      subject: 'Acceptance notice & publication steps — NP-2640',
      from: 'Dr. Abel Cole (Subject Editor)',
      date: '2026-12-20',
      body: 'Congratulations! Your manuscript "Optical sensing in thin films" has been accepted. Please complete the publication fee and author undertaking/copyright forms in the Author Portal.'
    }
  ],

  reviewerApplications: [],

  activity: [
    { id: 'act-1', paperId: 'NP-2648', text: 'Two peer review reports completed for NP-2648 (Decision due)', date: '24 Dec 2026' },
    { id: 'act-2', paperId: 'NP-2621', text: 'Minor revision requested on NP-2621 — due 2 Jan 2027', date: '19 Dec 2026' },
    { id: 'act-3', paperId: 'NP-2614', text: 'NP-2614 published in Vol. 8 Issue 12 & certificates issued', date: '15 Dec 2026' }
  ]
};

module.exports = INITIAL_DATA;
