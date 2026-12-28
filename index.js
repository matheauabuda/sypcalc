const KEY='gwa-rows';
const THEME_KEY='gwa-theme';
const rows=document.getElementById('rows');
const SUBJECTS=[
  {s:'Research',u:'2'},
  {s:'Core Science',u:'1.7'},
  {s:'Elective',u:'1.7'},
  {s:'Math',u:'1'},
  {s:'Filipino',u:'1'},
  {s:'English',u:'1'},
  {s:'Social Science',u:'1'}
];
const GRADES=['1.00','1.25','1.50','1.75','2.00','2.25','2.75','3.00','4.00','5.00'];

const darkMode=document.getElementById('dark-mode');
let savedTheme;
try{savedTheme=localStorage.getItem(THEME_KEY)}catch(e){console.error('Unable to read the saved theme preference.',e)}
if(savedTheme==='dark'||savedTheme==='light'){
  document.documentElement.dataset.theme=savedTheme;
  darkMode.checked=savedTheme==='dark';
}else{
  darkMode.checked=window.matchMedia('(prefers-color-scheme: dark)').matches;
}
darkMode.onchange=()=>{
  const theme=darkMode.checked?'dark':'light';
  document.documentElement.dataset.theme=theme;
  try{localStorage.setItem(THEME_KEY,theme)}catch(e){console.error('Unable to save the theme preference.',e)}
};

function addRow(subject,grade=''){
  const r=document.createElement('div');
  r.className='row';
  r.innerHTML='<input aria-label="Subject" readonly><input aria-label="Units" inputmode="decimal" readonly><select aria-label="Grade"><option value="" selected disabled hidden></option></select>';
  const [subjectInput,unitInput]=r.querySelectorAll('input');
  const gradeSelect=r.querySelector('select');
  subjectInput.value=subject.s;
  unitInput.value=subject.u;
  GRADES.forEach(value=>{
    const option=document.createElement('option');
    option.value=value;
    option.textContent=value;
    gradeSelect.append(option);
  });
  gradeSelect.value=grade;
  rows.append(r);
}

function update(){
  let units=0,sum=0;const data=[];
  for(const r of rows.children){
    const inputs=[...r.querySelectorAll('input')];
    const [s,u]=inputs.map(i=>i.value.trim());
    const g=r.querySelector('select').value;
    data.push({s,u,g});
    const nu=Number(u.replace(',','.')),ng=Number(g.replace(',','.'));
    if(u&&g&&nu>0&&ng>=0){units+=nu;sum+=nu*ng}
  }
  document.getElementById('units').textContent=units+(units===1?' unit':' units');
  document.getElementById('gwa').textContent=units?(sum/units).toFixed(4):'–';
  try{localStorage.setItem(KEY,JSON.stringify(data))}catch(e){}
}

function start(grades=[]){rows.textContent='';SUBJECTS.forEach((subject,index)=>addRow(subject,grades[index]||''));update()}
rows.oninput=update;
rows.onchange=update;
let armed;
document.getElementById('clear').onclick=e=>{
  const b=e.target;
  if(!armed){b.textContent='Tap again to clear';armed=setTimeout(()=>{armed=0;b.textContent='Clear all grades'},3000);return}
  clearTimeout(armed);armed=0;b.textContent='Clear all grades';start(SUBJECTS.map(()=>'' ));
};
const transmuteDialog=document.getElementById('transmute-dialog');
document.getElementById('transmute-link').onclick=e=>{
  e.preventDefault();
  transmuteDialog.showModal();
};
document.getElementById('close-transmute').onclick=()=>transmuteDialog.close();
transmuteDialog.onclick=e=>{
  if(e.target===transmuteDialog) transmuteDialog.close();
};
const previousGrade=document.getElementById('previous-grade');
const tentativeGrade=document.getElementById('tentative-grade');
const finalGrade=document.getElementById('final-grade');
const calculateFinalGrade=()=>{
  const previous=Number(previousGrade.value);
  const tentative=Number(tentativeGrade.value);
  const hasBoth=previousGrade.value!==''&&tentativeGrade.value!==''&&Number.isFinite(previous)&&Number.isFinite(tentative);
  if(!hasBoth){finalGrade.textContent='–';return}
  const result=(previous/3)+(2*tentative/3);
  const allowedGrades=[1,1.25,1.5,1.75,2,2.25,2.75,3,4,5];
  const finalGradeValue=allowedGrades.filter(grade=>grade<=result+Number.EPSILON).at(-1)||allowedGrades[0];
  finalGrade.textContent=finalGradeValue.toFixed(2);
};
previousGrade.onchange=calculateFinalGrade;
tentativeGrade.onchange=calculateFinalGrade;
let saved;try{saved=JSON.parse(localStorage.getItem(KEY))}catch(e){}
const grades=Array.isArray(saved)?saved.map(row=>row.g||''):[];
SUBJECTS.forEach((subject,index)=>addRow(subject,grades[index]));
update();
