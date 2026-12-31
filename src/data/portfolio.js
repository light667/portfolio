// Non-translatable data (links, stacks, images). Texts live in src/locales/*/translation.json.

export const PROFILE = {
  email: 'nethaniahdjossou@gmail.com',
  phone: '+228 70 70 31 11',
  whatsapp: 'https://wa.me/22870703111',
  github: 'https://github.com/light667',
  linkedin: 'https://www.linkedin.com/in/kokou-light-djossou-90216233b/',
  instagram: 'https://www.instagram.com/l_ight.ai/',
  cv: '/cv.pdf',
  cvFileName: 'CV_Light_DJOSSOU_AI_ML_Engineer.pdf',
};

// `months`: first and last month in 2026, for the timeline.
export const EXPERIENCES = [
  {
    id: 'analystlab',
    company: 'AnalystLab Africa',
    months: [8, 9],
    color: '#FF7A5C',
    url: 'https://github.com/light667/Machine-Learning-Internship-AnalystLab-Africa',
  },
  {
    id: 'mawaba',
    company: 'Mawaba Technologies',
    months: [2, 6],
    color: '#4A90F0',
    url: 'https://mawabatechnologies.com/',
  },
  {
    id: 'neuractif',
    company: 'Neuractif Initiatives',
    months: [1, 12],
    color: '#CFE1FC',
    url: 'https://neuractif.org/en/',
  },
];

export const PROJECTS = [
  {
    id: 'oren',
    stack: ['Tool calling', 'Vision', 'Speech-to-text', 'TypeScript', 'Supabase'],
    live: 'https://oren.kekeliai.com',
  },
  {
    id: 'tdev',
    stack: ['Python', 'FAISS', 'Groq', 'RAG', 'Tool calling', 'Evaluation'],
    colab: 'https://colab.research.google.com/github/light667/BuildingAI_Agent_TDEV/blob/main/rag_documentaire_hotel.ipynb',
    code: 'https://github.com/light667/BuildingAI_Agent_TDEV',
  },
  {
    id: 'health',
    stack: ['scikit-learn', 'Pandas', 'pytest', 'joblib'],
    code: 'https://github.com/light667/Machine-Learning-Internship-AnalystLab-Africa/tree/main/week%205',
  },
  {
    id: 'arcep',
    stack: ['Pinecone', 'multilingual-e5', 'bge-reranker', 'Mistral', 'RAGAS'],
    code: 'https://github.com/light667/arcep-rag',
  },
  {
    id: 'churn',
    stack: ['scikit-learn', 'XGBoost', 'SMOTE', 'Pandas'],
    code: 'https://github.com/light667/Machine-Learning-Internship-AnalystLab-Africa',
  },
  {
    id: 'credit',
    stack: ['scikit-learn', 'FastAPI', 'Docker', 'pytest'],
    code: 'https://github.com/light667/Credit-Scoring',
  },
  {
    id: 'otr',
    stack: ['Python', 'PDF parsing', 'RAG', 'pytest'],
    code: 'https://github.com/light667/otr-rag',
  },
  {
    id: 'belvedere',
    stack: ['SQL', 'LLM', 'RAG', 'Jupyter'],
    code: 'https://github.com/light667/RAG-Hotel-Belvedere',
  },
  {
    id: 'orderbot',
    stack: ['Gemini 1.5 Flash', 'Chainlit', 'Python'],
    code: 'https://github.com/light667/LIGHTFOOD-ORDERBOT',
  },
];

// Certificates with a scan. Titles are kept as printed on the document.
export const SHOW_CERTIFICATES = false; // Hidden until stronger ones are earned.
export const CERTIFICATES = [
  { id: 'datacamp-sql', title: 'Introduction to SQL', org: 'DataCamp', date: '2026-12' },
  { id: 'kaggle-python', title: 'Python', org: 'Kaggle Learn', date: '2025-10' },
  {
    id: 'hackerrank-python',
    title: 'Python (Basic)',
    org: 'HackerRank',
    date: '2025-10',
    verify: 'https://www.hackerrank.com/certificates/241765ae9825',
  },
  { id: 'simplilearn-python', title: 'Python for Beginners', org: 'Simplilearn SkillUp', date: '2025-10' },
  { id: 'smart-junior-entreprises', title: 'Challenge SMART Junior Entreprises', org: 'Le FLAMBEAU E&EJ', date: '2025-06' },
];
