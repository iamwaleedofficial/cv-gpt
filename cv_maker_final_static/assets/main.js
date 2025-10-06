
(function(){
  const T = window.TRANSLATIONS || {};
  const LANGS = Object.keys(T);
  const langSelects = document.querySelectorAll('.lang-select');
  const builderLang = document.querySelector('.lang-select.builder') || document.querySelector('.lang-select');
  const templateSelect = document.getElementById('templateSelect');
  const downloadBtn = document.getElementById('downloadBtn');
  const clearBtn = document.getElementById('clearBtn');
  const fields = {
    name: document.getElementById('nameInput'),
    title: document.getElementById('titleInput'),
    contact: document.getElementById('contactInput'),
    profile: document.getElementById('summaryInput'),
    experience: document.getElementById('expInput'),
    education: document.getElementById('eduInput'),
    skills: document.getElementById('skillsInput')
  };
  const previewHost = document.getElementById('cvPreview');
  function createPreview(){
    if(!previewHost) return null;
    previewHost.innerHTML = '\
      <div id="cvContainer" class="cv-template template-modern">\
        <div class="cv-header">\
          <div>\
            <h2 id="cvName">Your Name</h2>\
            <div id="cvTitle">Job Title</div>\
          </div>\
          <div id="cvContact" class="cv-contact">contact info</div>\
        </div>\
        <div class="cv-body">\
          <section class="cv-section"><h4 id="hProfile">Profile</h4><div id="cvProfile">Short professional summary...</div></section>\
          <section class="cv-section"><h4 id="hExperience">Experience</h4><div id="cvExperience">Company, role, brief bullets...</div></section>\
          <section class="cv-section"><h4 id="hEducation">Education</h4><div id="cvEducation">Degree, university, year</div></section>\
          <section class="cv-section"><h4 id="hSkills">Skills</h4><div id="cvSkills">Skill 1 · Skill 2</div></section>\
        </div>\
      </div>';
    return document.getElementById('cvContainer');
  }
  const cvContainer = createPreview();
  const preview = {
    root: cvContainer,
    cvName: document.getElementById('cvName'),
    cvTitle: document.getElementById('cvTitle'),
    cvContact: document.getElementById('cvContact'),
    cvProfile: document.getElementById('cvProfile'),
    cvExperience: document.getElementById('cvExperience'),
    cvEducation: document.getElementById('cvEducation'),
    cvSkills: document.getElementById('cvSkills'),
    hProfile: document.getElementById('hProfile'),
    hExperience: document.getElementById('hExperience'),
    hEducation: document.getElementById('hEducation'),
    hSkills: document.getElementById('hSkills')
  };
  const STORAGE = 'cv_final_v1';
  const LANG_KEY = 'cv_lang_v1';
  const TMP_KEY = 'cv_tmp_v1';
  function populateLangs(){
    langSelects.forEach(sel=>{
      if(sel.options.length>0) return;
      LANGS.forEach(code=>{ const opt = document.createElement('option'); opt.value = code; opt.textContent = (T[code] && T[code].metaLang)?T[code].metaLang.toUpperCase():code; sel.appendChild(opt); });
    });
  }
  populateLangs();
  let currentLang = localStorage.getItem(LANG_KEY) || LANGS[0] || 'en';
  function applyLanguage(lang){
    const S = T[lang] || T['en'];
    document.documentElement.lang = S.metaLang || lang;
    document.querySelectorAll('[data-i18n]').forEach(el=>{ const key = el.getAttribute('data-i18n'); if(S[key]) el.textContent = S[key]; });
    if(fields.name) fields.name.placeholder = S.cv.namePlaceholder;
    if(fields.title) fields.title.placeholder = S.cv.titlePlaceholder;
    if(fields.contact) fields.contact.placeholder = S.cv.contactPlaceholder;
    if(fields.profile) fields.profile.placeholder = S.cv.profilePlaceholder;
    if(fields.experience) fields.experience.placeholder = S.cv.experiencePlaceholder;
    if(fields.education) fields.education.placeholder = S.cv.educationPlaceholder;
    if(fields.skills) fields.skills.placeholder = S.cv.skillsPlaceholder;
    if(preview.hProfile) preview.hProfile.textContent = S.cv.sectionProfile;
    if(preview.hExperience) preview.hExperience.textContent = S.cv.sectionExperience;
    if(preview.hEducation) preview.hEducation.textContent = S.cv.sectionEducation;
    if(preview.hSkills) preview.hSkills.textContent = S.cv.sectionSkills;
    localStorage.setItem(LANG_KEY, lang);
    currentLang = lang;
    render();
  }
  function loadDraft(){ try{ const raw = localStorage.getItem(STORAGE); if(!raw) return; const obj = JSON.parse(raw); Object.keys(fields).forEach(k=>{ if(fields[k]&&obj[k]!==undefined) fields[k].value = obj[k]; }); }catch(e){console.warn(e);} }
  function saveDraft(){ const out={}; Object.keys(fields).forEach(k=> out[k]=(fields[k]&&fields[k].value)?fields[k].value:''); localStorage.setItem(STORAGE, JSON.stringify(out)); }
  function render(){ const S = T[currentLang] || T['en']; if(!preview.root) return; preview.cvName.textContent = (fields.name && fields.name.value)?fields.name.value:S.cv.namePlaceholder; preview.cvTitle.textContent = (fields.title && fields.title.value)?fields.title.value:S.cv.titlePlaceholder; preview.cvContact.textContent = (fields.contact && fields.contact.value)?fields.contact.value:S.cv.contactPlaceholder; preview.cvProfile.textContent = (fields.profile && fields.profile.value)?fields.profile.value:S.cv.profilePlaceholder; preview.cvExperience.textContent = (fields.experience && fields.experience.value)?fields.experience.value:S.cv.experiencePlaceholder; preview.cvEducation.textContent = (fields.education && fields.education.value)?fields.education.value:S.cv.educationPlaceholder; const skills = (fields.skills && fields.skills.value)?fields.skills.value:S.cv.skillsPlaceholder; preview.cvSkills.textContent = skills.split(',').map(s=>s.trim()).filter(Boolean).join(' · '); }
  function applyTemplate(t){ if(preview.root){ preview.root.classList.remove('template-modern','template-classic','template-minimal'); preview.root.classList.add('template-'+t); localStorage.setItem(TMP_KEY, t); } }
  async function downloadPDF(){ if(!preview.root) return; downloadBtn.disabled=true; downloadBtn.textContent=(T[currentLang]&&T[currentLang].download)?T[currentLang].download+'...':'Exporting...'; const node = preview.root; const prevBg = node.style.backgroundColor; node.style.backgroundColor='#ffffff'; try{ await new Promise(r=>setTimeout(r,150)); const canvas = await html2canvas(node,{scale:2,useCORS:true,scrollY:-window.scrollY}); const img = canvas.toDataURL('image/png'); const { jsPDF } = window.jspdf; const pdf = new jsPDF('p','pt','a4'); const w = pdf.internal.pageSize.getWidth(); const h = pdf.internal.pageSize.getHeight(); const margin=20; const imgProps = pdf.getImageProperties(img); const imgW = w - margin*2; const imgH = (imgProps.height * imgW) / imgProps.width; if(imgH <= h - margin*2){ pdf.addImage(img,'PNG',margin,margin,imgW,imgH); } else { const canvasW = canvas.width; const canvasH = canvas.height; const pxPerPt = canvasW / imgW; const pagePx = Math.floor((h - margin*2) * pxPerPt); let y=0; while(y < canvasH){ const slice = document.createElement('canvas'); slice.width = canvasW; slice.height = Math.min(pagePx, canvasH - y); const ctx = slice.getContext('2d'); ctx.drawImage(canvas,0,y,canvasW,slice.height,0,0,canvasW,slice.height); const pageImg = slice.toDataURL('image/png'); if(y>0) pdf.addPage(); pdf.addImage(pageImg,'PNG',margin,margin,imgW,(slice.height * imgW)/canvasW); y += slice.height; } } const filename = ((fields.name && fields.name.value)?fields.name.value:'cv')+'_'+currentLang+'.pdf'; pdf.save(filename.replace(/\s+/g,'_')); }catch(e){console.error(e); alert('Export failed: '+(e && e.message)); }finally{ node.style.backgroundColor = prevBg; downloadBtn.disabled=false; downloadBtn.textContent=(T[currentLang]&&T[currentLang].download)?T[currentLang].download:'Download PDF'; } }
  function clearDraft(){ if(!confirm('Clear draft?')) return; Object.keys(fields).forEach(k=>{ if(fields[k]) fields[k].value=''; }); localStorage.removeItem(STORAGE); render(); }
  Object.values(fields).forEach(f=>{ if(!f) return; f.addEventListener('input', ()=>{ saveDraft(); render(); }); });
  if(templateSelect) templateSelect.addEventListener('change', ()=> applyTemplate(templateSelect.value));
  if(downloadBtn) downloadBtn.addEventListener('click', downloadPDF);
  if(clearBtn) clearBtn.addEventListener('click', clearDraft);
  langSelects.forEach(s=> s.addEventListener('change', (e)=>{ const v=e.target.value; const p=window.location.pathname; if(p.endsWith('/index.html')||p==='/'||p==='/index' ){ if(v==='fr') window.location='/fr/builder.html'; else if(v==='es') window.location='/es/builder.html'; else window.location='/builder.html'; } else { applyLanguage(v); } }));
  const savedLang = localStorage.getItem(LANG_KEY) || LANGS[0] || 'en'; langSelects.forEach(s=> s.value = savedLang); currentLang = savedLang; const savedTmp = localStorage.getItem(TMP_KEY) || 'modern'; if(templateSelect) templateSelect.value = savedTmp; applyLanguage(currentLang); loadDraft(); render(); applyTemplate(savedTmp); window.CVBUILDER = { applyLanguage: applyLanguage, render: render, downloadPDF: downloadPDF, applyTemplate: applyTemplate };
})();