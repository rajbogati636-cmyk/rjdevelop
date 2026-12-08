/* The contact form intentionally composes an email instead of pretending to submit to a server. */
(()=>{
  const form=document.getElementById('enquiry-form');
  if(!form)return;
  const q=new URLSearchParams(window.location.search);
  for(const name of ['service','suburb']){
    const value=q.get(name), input=form.elements.namedItem(name);
    if(value && input){
      if(input.tagName==='SELECT'){
        const match=[...input.options].find(o=>o.text.toLowerCase()===value.toLowerCase());
        if(match)input.value=match.value;
      }else input.value=value;
    }
  }
  form.addEventListener('submit',(event)=>{
    event.preventDefault();
    if(!form.reportValidity())return;
    const d=new FormData(form);
    const name=(d.get('name')||'').toString().trim();
    const subject=`RJ Developments website enquiry — ${(d.get('service')||'Property project').toString()}`;
    const body=[`Name: ${name}`,`Phone: ${(d.get('phone')||'').toString()}`,
      `Email: ${(d.get('email')||'').toString()}`,`Suburb: ${(d.get('suburb')||'').toString()}`,
      `Service: ${(d.get('service')||'').toString()}`,'', 'Project details:',(d.get('message')||'').toString()].join('\n');
    document.getElementById('form-notice').textContent='Your email app should open with a prepared draft. You must click Send in that app to complete your enquiry.';
    window.location.href=`mailto:info@rjdevelopments.com.au?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
})();
